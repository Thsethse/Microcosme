import test from "node:test";
import assert from "node:assert/strict";
import { initial, advance } from "./mp05-fixture.mjs";
import { restore, snapshot } from "../preview/mp05-dev/story.mjs";
import { visibleCells } from "../preview/mp05-dev/ecology.mjs";
import { minuteSchedule } from "../preview/mp06-dev/clock.mjs";
import { O01 } from "../preview/mp06-dev/profile.mjs";
import {
  bodySummary, explain, individualResource, objectiveResource, perception, spatialKnowledge, worldElements,
} from "../preview/mp06-dev/projection.mjs";

test("MP06 T causalité et progressions · provenance de la décision, effets et transitions", () => {
  const session = initial();
  const { world } = session;
  const person = world.state.people[0];
  const fruit = Object.values(world.state.resources).find((r) => r.type === "shrub");
  person.pos = fruit.cell;
  person.body.food = 8;
  world.observe();
  advance(world, 1);
  const event = world.autonomy.events.find((event) => event.id === person.intention.event);
  const projection = explain(person, world, world.autonomy.events);
  assert.equal(event.facts.need, "food");
  assert.match(projection.motive, /Alimentation · critique/);
  assert.equal(projection.intention, "Se nourrir");
  assert.equal(projection.action, "Cueillir");
  assert.deepEqual(projection.progress, { elapsed: 0, duration: 5 });
  advance(world, 5);
  assert.deepEqual(explain(person, world, world.autonomy.events).progress, { elapsed: 0, duration: 10 });
  advance(world, 10);
  const report = explain(person, world, world.autonomy.events);
  assert(report.recent.some(({ title }) => title === "Fruit consommé"));
  assert(report.recent.some(({ title }) => title === "Effet appris · alimentation"));
  const facts = Object.fromEntries(individualResource(fruit, person, perception(world, person), world.autonomy.events));
  assert.match(facts["Effet effectivement obtenu"], /20 alimentation/);
  assert.equal(bodySummary(person).reach, 3);
});

test("MP06 T perception, mémoire et réalité · stock/échéance, vision attestée et union sans partage", () => {
  const { world } = initial();
  const [a, b] = world.state.people;
  const fruit = Object.values(world.state.resources).find((r) => r.type === "shrub");
  a.pos = fruit.cell;
  world.observe();
  assert.equal(perception(world, a), null);
  const start = world.state.time;
  advance(world, 1);
  const seen = perception(world, a);
  assert.equal(seen.at, start + 1);
  assert.equal(seen.cell, fruit.cell);
  assert.deepEqual(seen.cells, [...visibleCells(seen.cell)]);
  assert(seen.resources.includes(fruit.id));
  const memory = a.memory.places[fruit.id];
  const before = JSON.stringify(a.memory);
  const stock = fruit.stock;
  fruit.stock--;
  const reality = Object.fromEntries(objectiveResource(worldElements(world.state, fruit.cell)[0]));
  assert.equal(reality["Stock actuel"], `${stock - 1} / 8`);
  assert.match(reality["Prochaine échéance"], /J1 · 14 h 00/);
  const remembered = Object.fromEntries(individualResource(fruit, a, null, world.autonomy.events));
  assert.match(remembered["Dernière observation"], /disponibilité actuelle incertaine/);
  assert.equal(a.memory.places[fruit.id], memory);
  const individual = spatialKnowledge(world.state.people, a.id);
  const common = spatialKnowledge(world.state.people);
  assert([...individual].every((cell) => common.has(cell)));
  assert([...spatialKnowledge(world.state.people, b.id)].every((cell) => common.has(cell)));
  assert.equal(JSON.stringify(a.memory), before);
  const alive = perception(world, a);
  alive.resources.length = 0;
  assert(perception(world, a).resources.includes(fruit.id));
});

test("MP06 T horloge · dettes de pas et reprise exactes, vitesses exposées et candidat ×10", () => {
  assert.deepEqual(O01.speeds, [1, 2, 4]);
  for (const speed of [...O01.speeds, O01.candidateSpeed]) {
    const interval = O01.stepMs / speed;
    const schedule = minuteSchedule(interval, 0);
    assert.equal(schedule.due(interval * 7), 4);
    assert.equal(schedule.remaining(interval * 7), -2 * interval);
    const resumed = minuteSchedule(interval, 50_000, schedule.remaining(interval * 7));
    assert.equal(resumed.due(50_000), 3);
    assert.equal(resumed.due(50_000 + .5 * interval), 0);
    assert.equal(resumed.due(50_000 + interval), 1);
  }
});

test("MP06 R/V · décisions libres, chronologie et instantanés identiques avec lecture O01 aux quatre cadences", (t) => {
  const settings = [
    { seed: 1984, site: "lisiere", length: 1440, speed: 1 },
    { seed: 91, site: "gue", length: 480, speed: 2 },
    { seed: 305, site: "lisiere", anchor: "edge", length: 480, speed: 4 },
    { seed: 7945, site: "gue", anchor: "edge", length: 480, speed: 10 },
  ];
  for (const { length, speed, ...options } of settings) {
    const baselineEvents = [];
    const otherEvents = [];
    const baseline = initial(options, (event) => baselineEvents.push(event));
    const watched = restore(snapshot(baseline), (event) => otherEvents.push(event));
    const { world } = watched;
    world.observe();
    const interval = O01.stepMs / speed;
    const schedule = minuteSchedule(interval, 0);
    for (let i = 1; i <= length; i++) {
      advance(baseline.world, 1);
      const count = schedule.due(i * interval);
      assert.equal(count, 1);
      advance(world, count);
      const person = world.state.people[i % world.state.people.length];
      explain(person, world, world.autonomy.events);
      spatialKnowledge(world.state.people, i % 2 ? person.id : null);
      const resource = Object.values(world.state.resources)[i % 8];
      individualResource(resource, person, perception(world, person), world.autonomy.events);
    }
    assert.equal(snapshot(watched), snapshot(baseline));
    assert.deepEqual(otherEvents, baselineEvents);
    const restored = restore(snapshot(watched));
    assert.equal(snapshot(restored), snapshot(watched));
    assert.equal(perception(restored.world, restored.world.state.people[0]), null);
    t.diagnostic(`graine ${options.seed} · ${length} pas · ×${speed} · ${otherEvents.length} événements identiques`);
    if (speed === 1) assert(otherEvents.some((event) => event.type === "decision" && event.facts.evidence?.effect));
  }
});
