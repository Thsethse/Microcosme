import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { performance } from "node:perf_hooks";
import { position } from "../preview/mp03-dev/territory.mjs";
import { restore, snapshot } from "../preview/mp05-dev/story.mjs";
import { P01 } from "../preview/mp05-dev/profile.mjs";
import { advance, initial } from "./mp05-fixture.mjs";

const digest = (raw) => createHash("sha256").update(raw).digest("hex");
const increment = (counts, key) => { counts[key] = (counts[key] ?? 0) + 1; };
const round = (x) => Math.round(x * 100) / 100;

export function autonomousRun({ id, days, ...conditions }) {
  const events = [];
  const session = initial(conditions, (event) => events.push(event));
  const { world } = session;
  const start = snapshot(session);
  const startedAt = world.state.time;
  const trace = [];
  const execution = performance.now();
  const minimum = Object.fromEntries(world.state.people.map((person) => [person.id, { ...P01.initial }]));
  const minStock = {};
  const spent = {};
  const decisions = {};
  const failures = new Map();
  let longestFailureRun = 0;
  let eventsSinceCheckpoint = 0;
  const times = [];
  for (let elapsed = 1; elapsed <= days * P01.minutesPerDay; elapsed++) {
    const begin = performance.now();
    world.step();
    times.push(performance.now() - begin);
    for (const person of world.state.people) {
      increment(spent[person.id] ??= {}, person.death ? "death" : person.intention?.action?.phase ?? "idle");
      for (const key of Object.keys(P01.initial)) {
        minimum[person.id][key] = Math.min(minimum[person.id][key], person.body[key]);
      }
    }
    for (const { id, stock } of Object.values(world.state.resources)) {
      if (stock !== null) minStock[id] = Math.min(stock, minStock[id] ?? Infinity);
    }
    for (const entry of events.slice(eventsSinceCheckpoint)) {
      if (entry.type === "decision") increment(decisions[entry.actor] ??= {}, entry.facts.task);
      if (entry.type !== "outcome") continue;
      if (entry.facts.status === "failed") {
        const key = `${entry.actor}/${entry.target ?? entry.facts.cell}/${entry.facts.outcome}`;
        const streak = (failures.get(key) ?? 0) + 1;
        failures.set(key, streak);
        longestFailureRun = Math.max(longestFailureRun, streak);
      } else if (entry.facts.status === "completed") {
        for (const key of failures.keys()) if (key.startsWith(entry.actor + "/")) failures.delete(key);
      }
    }
    eventsSinceCheckpoint = events.length;
    const day = elapsed / P01.minutesPerDay;
    if ([1, 3, 7].includes(day)) {
      trace.push({
        day, at: world.state.time, snapshotBytes: Buffer.byteLength(snapshot(session)),
        people: world.state.people.map((p) => ({
          name: p.name, id: p.id, position: p.position, alive: !p.death, death: p.death,
          reserves: Object.fromEntries(Object.keys(P01.initial).map((key) => [key, round(p.body[key])])),
          intention: p.intention?.task ?? null, phase: p.intention?.action?.phase ?? null,
          discovered: Object.keys(p.memory.places).length,
          learned: Object.keys(p.memory.categories),
        })),
        stock: Object.fromEntries(Object.values(world.state.resources).map((p) => [p.id, p.stock])),
      });
    }
  }

  const byID = new Map(events.map((event) => [event.id, event]));
  const returns = events.filter((event) => {
    const seen = byID.get(event.facts.evidence?.discovered);
    const learned = byID.get(event.facts.evidence?.effect);
    const initialResult = byID.get(learned?.because);
    const previousDecision = byID.get(initialResult?.because);
    return event.type === "decision" && seen?.type === "discovery" && seen.actor === event.actor &&
      seen.target === event.target && learned?.type === "learning" && learned.actor === event.actor &&
      learned.target === event.target && initialResult?.facts.status === "completed" &&
      previousDecision?.facts.cell === event.facts.cell && previousDecision.at < event.at &&
      initialResult.facts.effect?.[learned.facts.need] > 0;
  });
  const fromMemory = returns.find((event) => event.facts.evidence.knowledge === "souvenu");
  const witness = fromMemory ?? returns[0];
  const proofChain = witness ? [byID.get(witness.facts.evidence.discovered),
    byID.get(byID.get(witness.facts.evidence.effect).because), byID.get(witness.facts.evidence.effect), witness] : [];
  const outcome = {};
  for (const event of events) if (event.type === "outcome") increment(outcome, event.facts.outcome);
  const final = snapshot(session);
  const elapsedMs = performance.now() - execution;
  if (id === "R") {
    const replayEvents = [];
    const replay = restore(start, (event) => replayEvents.push(event));
    advance(replay.world, days * P01.minutesPerDay);
    assert.equal(snapshot(replay), final);
    assert.deepEqual(replayEvents, events);
    assert(fromMemory, "le rejeu doit réutiliser une expérience directe depuis un lieu hors perception");
  }
  assert.equal(snapshot(restore(final)), final);
  assert(Object.values(world.state.resources).every(({ stock, rule }) => stock === null || stock >= 0 && stock <= rule.maxStock));

  times.sort((a, b) => a - b);
  return {
    id, conditions: { ...conditions, anchor: world.state.people.length && session.base.anchor,
      anchorPosition: position(session.base.anchor), initialTime: startedAt, interventions: [] },
    days, initialSha256: digest(start), finalSha256: digest(final), replayIdentical: id === "R" ? true : undefined,
    checkpoints: trace, minimum: Object.fromEntries(Object.entries(minimum).map(([id, values]) =>
      [id, Object.fromEntries(Object.entries(values).map(([key, value]) => [key, round(value)]))])),
    minStock, outcomes: outcome, decisions, minutesPerActivity: spent, longestFailureRun,
    deaths: events.filter((entry) => entry.type === "death"), extinction: world.autonomy.extinction,
    learnedReturns: returns.length, learnedReturnsFromMemory: returns.filter((event) =>
      event.facts.evidence.knowledge === "souvenu").length, proofChain,
    perf: { n: times.length, medianMs: times[Math.ceil(times.length * .5) - 1],
      p95Ms: times[Math.ceil(times.length * .95) - 1], maxMs: times.at(-1), elapsedMs },
  };
}

const conditions = [
  { id: "R", days: 7, seed: 1984, site: "lisiere" },
  { id: "V1", days: 3, seed: 17, site: "lisiere" },
  { id: "V2", days: 3, seed: 91, site: "gue" },
  { id: "V3", days: 3, seed: 305, site: "lisiere", anchor: "edge" },
  { id: "V4", days: 3, seed: 7945, site: "gue", anchor: "edge" },
  { id: "V5", days: 3, seed: 31957, site: "gue" },
];

if (process.argv[1]?.endsWith("/mp05-replay.mjs")) {
  const revision = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const report = { revision, profile: P01.id, environment: `${process.version} · ${process.platform} ${process.arch}`,
    runs: conditions.map(autonomousRun) };
  console.log(JSON.stringify(report, null, 2));
}
