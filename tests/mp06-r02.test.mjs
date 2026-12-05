import assert from "node:assert/strict";
import test from "node:test";
import { advance, draft, founderIDs, initial } from "./mp05-fixture.mjs";
import { incarnate, restore, snapshot } from "../preview/mp06-dev/story.mjs";
import { capacity, regulate } from "../preview/mp05-dev/biology.mjs";
import { blockingCell, legMinutes, nextStep, walkingLeg } from "../preview/mp05-dev/mobility.mjs";
import { displayPosition } from "../preview/mp05-dev/world.mjs";
import * as terrain from "../preview/mp03-dev/territory.mjs";
import { minuteSchedule } from "../preview/mp06-dev/clock.mjs";
import { O01 } from "../preview/mp06-dev/profile.mjs";
import { chronicle, explain, lightAt, perception, spatialKnowledge } from "../preview/mp06-dev/projection.mjs";
import { recordExperience, chronicleLimit } from "../preview/mp05-dev/experience.mjs";

const newWorld = (options, list) => incarnate(draft(options), founderIDs(), (event) => list?.push(event));
const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`);

test("MP06-R02 T · phases cognitives et provenance, confirmation habituelle sans nouvel acquis", () => {
  const events = [];
  const { world } = newWorld({}, events);
  const actor = world.state.people[0];
  const spring = Object.values(world.state.resources).find(({ type }) => type === "spring");
  actor.pos = spring.cell;
  actor.body.water = 5;
  advance(world, 1);
  const projection = () => explain(actor, world, world.autonomy.events);
  assert.deepEqual(projection().progress, { elapsed: 0, duration: 5 });
  advance(world, 4);
  assert.deepEqual(projection().progress, { elapsed: 4, duration: 5 });
  assert.equal(projection().result, null);
  advance(world, 1);
  const reports = () => events.filter((event) => event.actor === actor.id && event.target === spring.id);
  assert.deepEqual(reports().map(({ type }) => type), ["discovery", "decision", "outcome", "experiment", "learning"]);
  assert.match(projection().result.text, /étanché sa soif \(\+40\)/);
  const learned = actor.memory.effects[spring.id].event;
  assert.equal(reports().at(-1).because, reports().find(({ type }) => type === "outcome").id);
  actor.body.water = 5;
  advance(world, 6);
  assert.equal(reports().findLast(({ type }) => type === "confirmation").facts.observed, 40);
  assert.equal(reports().findLast(({ type }) => type === "decision").facts.evidence.effect, learned);
  assert.equal(actor.memory.effects[spring.id].event, learned);
  assert.equal(actor.memory.effects[spring.id].count, 2);
  assert.equal(reports().filter(({ type }) => type === "learning").length, 1);
  assert(chronicle(actor, world.autonomy.events).some(({ title }) => title.includes("guide sa décision")));
});

test("MP06-R02 T · petites récupérations et clamp, aucun sommeil ou réveil ajouté", () => {
  const events = [];
  const { world } = newWorld({}, events);
  const actor = world.state.people[0];
  actor.body.energy = 22;
  advance(world, 1);
  assert.equal(actor.intention.action.phase, "rest");
  assert.equal(explain(actor, world, world.autonomy.events).progress, null);
  actor.body.water = 10.02;
  advance(world, 1);
  const rest = events.find(({ actor: id, type, facts }) => id === actor.id && type === "outcome" && facts.task === "rest");
  assert.equal(rest.facts.duration, 1);
  assert.equal(rest.facts.outcome, "Priorité vitale");
  close(rest.facts.effect.energy, .2);
  assert.match(explain(actor, world, world.autonomy.events).result.text, /repris des forces \(\+0,2\)/i);
  const confirmations = [];
  const delivered = (event) => { confirmations.push(event); return { id: 400 + confirmations.length }; };
  const spring = Object.values(world.state.resources).find(({ type }) => type === "spring");
  actor.memory.effects[spring.id] = { estimate: 40, count: 3, event: 3 };
  recordExperience(actor, spring, { water: 5 }, { id: 399, at: 480 }, delivered, true);
  assert.equal(confirmations[0].type, "confirmation");
  assert.equal(actor.memory.effects[spring.id].estimate, 40);
  assert.equal(actor.memory.effects[spring.id].event, 3);
});

test("MP06-R02 T · distance diagonale, coût P01, collision et reprise en cours de trajet", () => {
  const session = newWorld();
  const world = session.world;
  const known = Object.fromEntries(Array.from({ length: terrain.size }, (_, i) => [i,
    { kind: terrain.passable(i) ? "land" : "blocked" }]));
  const from = Array.from({ length: terrain.size }, (_, i) => i).find((cell) => {
    const leg = walkingLeg(cell, cell + terrain.W + 1);
    return terrain.passable(cell) && leg && blockingCell(leg) === undefined;
  });
  const to = from + terrain.W + 1;
  const leg = walkingLeg(from, to);
  assert.equal(nextStep(from, to, known), to);
  assert.equal(legMinutes(from, to), 5 * Math.SQRT2);
  const blocked = { ...known, [leg.flanks[0]]: { kind: "blocked" } };
  assert.notEqual(nextStep(from, to, blocked), to);
  assert(Array.from({ length: terrain.size }, (_, cell) => walkingLeg(cell, cell + terrain.W + 1))
    .some((option, cell) => terrain.passable(cell) && option && terrain.passable(option.to) && blockingCell(option) !== undefined));

  const actor = world.state.people[0];
  advance(world, 1);
  actor.pos = from;
  actor.memory.terrain = {};
  actor.body.energy = 100;
  actor.intention = { task: "explore", need: "curiosity", target: null, cell: to, score: 60,
    evidence: { knowledge: "frontière connue" }, cause: "exploration", status: "active",
    at: world.state.time, event: actor.intention.event, from, travelled: 0, distance: 0,
    action: { phase: "move", next: to, elapsed: 0 } };
  actor.nextDecision = world.state.time + 5;
  const expected = structuredClone(actor.body);
  let effort = 0;
  for (let i = 0; i < 7; i++) {
    effort += capacity(expected);
    regulate(expected, "travel");
    // Leave the actual movement and regulation active and hold only the fixture's target.
    actor.nextDecision = world.state.time + 5;
    advance(world, 1);
  }
  assert.equal(actor.pos, from);
  close(actor.intention.action.elapsed, effort);
  close(actor.body.energy, expected.energy);
  const pose = displayPosition(actor);
  close(pose.x - terrain.position(from).x, effort / legMinutes(from, to));
  close(pose.y - terrain.position(from).y, effort / legMinutes(from, to));
  const resumed = restore(snapshot(session));
  assert.equal(snapshot(resumed), snapshot(session));
  advance(world, 1);
  advance(resumed.world, 1);
  assert.equal(actor.pos, to);
  close(actor.lastIntention.distance, Math.SQRT2);
  assert.equal(snapshot(resumed), snapshot(session));
});

test("MP06-R02 T · pénombre graduelle et cycle commun, avec maintien du jour et de la nuit", () => {
  assert.equal(lightAt(0), lightAt(1440));
  assert.equal(lightAt(0), 0);
  assert.equal(lightAt(720), 1);
  for (let minute = 360; minute < 480; minute++) assert(lightAt(minute) < lightAt(minute + 1));
  for (let minute = 1080; minute < 1260; minute++) assert(lightAt(minute) > lightAt(minute + 1));
});

test("MP06-R02 R/V · observation en lecture seule et parité des quatre vitesses à durée simulée égale", (t) => {
  const legacy = initial();
  advance(legacy.world, 45);
  assert.equal(snapshot(restore(snapshot(legacy))), snapshot(legacy));
  const runs = [{ seed: 1984, site: "lisiere" }, { seed: 710, site: "gue" }, { seed: 19, anchor: "edge" }];
  for (const options of runs) {
    const baseline = [];
    const initial = newWorld(options, baseline);
    const raw = snapshot(initial);
    const length = 1440;
    advance(initial.world, length);
    for (const speed of [...O01.speeds, O01.candidateSpeed]) {
      const events = [];
      const candidate = restore(raw, (event) => events.push(event));
      const { world } = candidate;
      world.observe();
      const interval = O01.stepMs / speed;
      const schedule = minuteSchedule(interval, 0);
      let tick = 0;
      for (let due = 8; due <= length; due += 8) {
        // Force a late callback on each eighth interval and drain its remaining debt.
        for (let count; (count = schedule.due(due * interval));) {
          advance(world, count);
          tick += count;
          const person = world.state.people[tick % 6];
          for (const inspect of [() => explain(person, world, world.autonomy.events),
            () => perception(world, person), () => spatialKnowledge(world.state.people, person.id),
            () => chronicle(person, world.autonomy.events)]) inspect();
        }
      }
      assert.equal(tick, length);
      assert.deepEqual(events, baseline);
      assert.equal(snapshot(candidate), snapshot(initial));
      assert.equal(snapshot(restore(snapshot(candidate))), snapshot(candidate));
      for (const person of world.state.people) assert((person.chronicle?.length ?? 0) <= chronicleLimit);
    }
    assert(baseline.some(({ type }) => type === "confirmation"));
    t.diagnostic(`graine ${options.seed} · ${length} pas · ${baseline.length} événements identiques à ×1/2/4/10`);
  }
});
