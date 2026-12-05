import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, lstatSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const referenceSHA = "5c1f12c6ce7ab2647e0f536cea832ac7d474eacc";
assert(process.argv[2], "Indiquer le chemin du checkout MP06-R02.");
const reference = resolve(process.argv[2]);
const git = (...args) => execFileSync("git", args, { cwd: reference, encoding: "utf8" }).trim();
assert.equal(git("rev-parse", "HEAD"), referenceSHA);
assert.equal(git("status", "--porcelain", "--untracked-files=no"), "");
const seeds = [{ seed: 1984, site: "lisiere" }, { seed: 710, site: "gue" },
  { seed: 19, site: "lisiere", anchor: "edge" }];
const profiles = [5, 2.5, 1];
const durations = [60, 1440];
const reserves = ["water", "food", "energy", "health"];
const hash = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const initialStates = new Map();
const tmp = mkdtempSync(join(tmpdir(), "mp06-r03-mobility-"));
const round = (n) => Math.round(n * 1e4) / 1e4;

function setup(walking) {
  const root = join(tmp, String(walking));
  const sources = (path) => lstatSync(path).isDirectory() || /\.[cm]?js$/.test(path);
  for (const dir of ["preview", "bio-yeux-01", "bio-col-01"]) {
    cpSync(join(reference, dir), join(root, dir), { filter: sources, recursive: true });
  }
  for (const file of [...readdirSync(reference).filter((name) => name.endsWith(".js")), "tests/mp05-fixture.mjs"]) {
    cpSync(join(reference, file), join(root, file));
  }
  function substitute(file, before, after) {
    const path = join(root, "preview/mp05-dev", file);
    const text = readFileSync(path, "utf8");
    assert.equal(text.split(before).length, 2, file);
    writeFileSync(path, text.replace(before, after));
  }
  // The cognition and physiology still run on the original one-minute tick.
  substitute("profile.mjs", "export const cellWalkingMinutes = 5;", `export const cellWalkingMinutes = ${walking};`);
  substitute("ecology.mjs", "const radius = P01.sightWalkingMinutes / cellWalkingMinutes;", "const radius = 3;");
  return (path) => import(pathToFileURL(join(root, path)));
}

function summarize(person, log, stats, time) {
  const { memory, body, name, id, death } = person;
  const count = (type, match = () => true) => log.filter((e) => e.type === type && match(e.facts)).length;
  const rests = log.filter(({ type, facts }) => type === "outcome" && facts.task === "rest" && Number.isFinite(facts.duration));
  const decisions = log.filter(({ type }) => type === "decision");
  const goalOf = ({ facts }) => facts.need === "curiosity" ? "exploration" : facts.need;
  const completed = (task) => count("outcome", (fact) => fact.task === task && fact.status === "completed");
  return { id, name, distance: round(stats.distance), steps: stats.steps, minutes: stats.minutes,
    interactions: { gather: count("harvest"), drink: completed("drink"), eat: completed("eat"), rest: completed("rest") },
    failures: count("outcome", ({ status }) => status === "failed"),
    blockedRoutes: count("outcome", ({ outcome }) => outcome === "Passage impraticable"),
    discoveries: count("discovery"), cellsKnown: Object.keys(memory.terrain).length,
    decisions: decisions.length,
    intentionChanges: decisions.slice(1).filter((entry, i) => goalOf(entry) !== goalOf(decisions[i])).length,
    interruptions: count("outcome", ({ status }) => status === "interrupted"),
    rests: rests.length, shortRests: rests.filter(({ facts }) => facts.duration <= 5).length,
    restReasons: Object.fromEntries(Object.entries(Object.groupBy(rests, ({ facts }) =>
      facts.status + " · " + facts.outcome)).map(([key, entries]) => [key, entries.length])),
    reserves: Object.fromEntries(reserves.map((key) => [key, { final: round(body[key]), min: round(stats.min[key]),
      criticalMinutes: stats.critical[key] }])),
    survived: !death, death: death ? { at: death.at, causes: death.causes } : null,
    activeRestElapsed: person.intention?.action?.phase === "rest" ? person.intention.action.elapsed : null,
    time };
}

async function run(load, options, walking) {
  const { draft, founderIDs } = await load("tests/mp05-fixture.mjs");
  const { incarnate, snapshot } = await load("preview/mp06-dev/story.mjs");
  const territory = await load("preview/mp03-dev/territory.mjs");
  const { visibleCells } = await load("preview/mp05-dev/ecology.mjs");
  const { P01 } = await load("preview/mp05-dev/profile.mjs");
  const { walkingLeg } = await load("preview/mp05-dev/mobility.mjs");
  const percepts = hash(Array.from({ length: territory.size }, (_, cell) => [...visibleCells(cell)]));
  const log = [];
  const session = incarnate(draft(options), founderIDs(), (event) => log.push(event));
  const { world } = session;
  const signature = hash({ snapshot: snapshot(session), profile: P01, percepts });
  if (walking === profiles[0]) initialStates.set(options, signature);
  else assert.equal(signature, initialStates.get(options), "État initial, profil P01 et perception identiques");
  const people = world.state.people;
  const samples = people.map(({ body }) => ({
    distance: 0, steps: 0, minutes: { move: 0, gather: 0, consume: 0, rest: 0, idle: 0, dead: 0 },
    min: Object.fromEntries(reserves.map((key) => [key, body[key]])),
    critical: Object.fromEntries(reserves.map((key) => [key, 0])),
  }));
  const runs = [];
  for (let minute = 1; minute <= durations.at(-1); minute++) {
    const before = people.map(({ pos, death, intention }) => ({
      pos, phase: death ? "dead" : intention?.action?.phase ?? "idle",
    }));
    world.step();
    for (const [i, person] of people.entries()) {
      const stats = samples[i];
      const { phase, pos } = before[i];
      stats.minutes[phase]++;
      if (pos !== person.pos) {
        stats.steps++;
        stats.distance += walkingLeg(pos, person.pos).length;
      }
      for (const key of reserves) {
        stats.min[key] = Math.min(stats.min[key], person.body[key]);
        if (phase !== "dead" && person.body[key] < P01.thresholds.at(-1)) stats.critical[key]++;
      }
    }
    if (durations.includes(minute)) {
      runs.push({ minutes: minute, people: people.map((p, i) =>
        summarize(p, log.filter((event) => event.actor === p.id), structuredClone(samples[i]), world.state.time)) });
    }
  }
  return { walking, options, signature, runs };
}

try {
  const results = [];
  for (const profile of profiles) {
    const load = setup(profile);
    for (const options of seeds) results.push(await run(load, options, profile));
  }
  const json = JSON.stringify({ reference: referenceSHA, results }, null, 2);
console.log(json.replace(/^ {12}\{\n[\s\S]*?^ {12}\}/gm, (person) =>
  "            " + JSON.stringify(JSON.parse(person))));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
