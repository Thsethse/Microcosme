import assert from "node:assert/strict";
import { test } from "node:test";
import * as r01 from "../preview/cl-01/story.mjs";
import * as r02 from "../preview/cl-01-r02/story.mjs";
import * as j01 from "../preview/j01/story.mjs";
import { generateGuidedTerritory, maxAttempts } from "../preview/j01/territory.mjs";
import { mechanics } from "../preview/j02/mechanics.mjs";
import { J03 } from "../preview/j03/profile.mjs";
import { receiptChance } from "../preview/j03/interventions.mjs";
import { distance } from "../preview/mp05-dev/ecology.mjs";
import { followingElapsed } from "../preview/cl-01/register.mjs";
import { knownSolutions } from "../preview/cl-01/autonomy.mjs";
import { correctivePrayers } from "../preview/cl-01/prayers.mjs";
import { gameFor } from "./j03-viability.mjs";

const behaviorOnly = { ...r02,
  prepare: (options) => j01.prepare(options, (seed) =>
    generateGuidedTerritory(seed, mechanics, { ...r02.guidance, territory: null }, J03)),
};

function advance(world, count, until = () => false) {
  for (let n = 0; n < count && !until() && !world.autonomy.extinction; n++) world.step();
}

test("C04 · avec le territoire R01, la faim de l’habitant 85 conduit à un fruit avant l’exploration d’eau", () => {
  const traces = [];
  for (const edition of [r01, behaviorOnly]) {
    const { world } = gameFor(2, edition);
    const person = world.state.people[4];
    const events = [];
    let last = 0;
    for (let i = 0; i < 1650; i++) {
      world.step();
      for (const event of world.autonomy.events) {
        if (event.id > last && event.actor === person.id) events.push(event);
      }
      last = world.autonomy.nextEvent - 1;
    }
    const fruit = events.find((e) => e.type === "outcome" && e.facts.outcome === "Fruit consommé");
    const start = events.find((e) => e.at === 1941 && e.type === "decision");
    if (edition === r01) {
      assert.equal(start.facts.need, "water");
      assert.equal(start.facts.task, "explore");
    } else {
      assert.ok(fruit && fruit.at < 2110);
      assert.ok(fruit.facts.effect.food > 0);
      const decision = events.find((e) => e.id === fruit.because);
      const harvest = events.find((e) => e.id === fruit.facts.harvest);
      const reservation = events.find((e) => e.id === harvest.because);
      assert.equal(decision.facts.task, "eat");
      assert.equal(reservation.because, decision.id);
      assert.equal(decision.target, reservation.target);
      assert.equal(fruit.target, harvest.target);
      assert.ok(decision.at < reservation.at && reservation.at < harvest.at && harvest.at < fruit.at);
      assert.equal(events.find((e) => e.id === decision.facts.evidence.observed)?.target, fruit.target);
    }
    traces.push(fruit?.at ?? null);
  }
  assert.ok(traces[0] === null || traces[1] < traces[0]);
});

test("C04/C07 · une mémoire épuisée ou un obstacle retire une option, la ration détenue reste utilisable", () => {
  const { world, territory } = gameFor(6, r02);
  world.step();
  const person = world.state.people[0];
  const [shrub, alternative] = territory.sites.filter(({ type }) => type === "shrub");
  person.body.water = 80;
  person.body.food = 34;
  const before = person.pos;
  const describe = (site, status) => ({ cell: site.cell, type: "shrub", task: "eat", status, at: world.state.time });
  person.memory.places[shrub.id] = describe(shrub, "unavailable");
  person.memory.places[alternative.id] = describe(alternative, "available");
  assert.deepEqual(knownSolutions(person, "food", world.state.time, new Map([[before, 0], [shrub.cell, 3]])), []);
  assert.ok(knownSolutions(person, "food", world.state.time, new Map([[alternative.cell, 2]])).includes(alternative.id));
  person.memory.failures[alternative.id] = { at: world.state.time, event: 1 };
  assert.deepEqual(knownSolutions(person, "food", world.state.time, new Map([[alternative.cell, 2]])), []);
  person.portion = { source: shrub.id, harvest: 1, at: world.state.time };
  assert.deepEqual(knownSolutions(person, "food", world.state.time), [shrub.id]);
});

test("C06 · 120 graines, 8 + 8 + 2, connectivité, profils et sauvegardes distinctes", () => {
  let spread = 0;
  for (let seed = 1; seed <= 120; seed++) {
    const game = gameFor(seed, r02);
    const { world, territory } = game;
    const { data: { locations, sanctuary, tiles }, passable, sites, trees } = territory;
    assert.equal(new Set(locations).size, 18);
    assert.equal(sites.filter(({ type }) => type === "spring").length, 8);
    assert.equal(sites.filter(({ type }) => type === "shrub").length, 8);
    assert.equal(world.state.people.length, 6);
    assert.ok(sites.every(({ id, cell }) => passable(cell) &&
      world.state.resources[id].rule.renewalAmount === 1 && world.state.resources[id].rule.renewalMinutes === 1440));
    assert.ok(trees.length === 2 && trees.every(({ cell }) => tiles[cell] === "t"));
    assert.deepEqual(r02.prepare({ seed }).territory.data, territory.data);
    spread += sites.filter(({ cell }) => distance(cell, sanctuary) > J03.openingRadius).length;
  }
  assert.ok(spread > 0);
  assert.equal(maxAttempts, 24);
  const old = r01.snapshot(gameFor(1, r01));
  const game = gameFor(1, r02);
  const raw = r02.snapshot(game);
  assert.throws(() => r02.restore(old));
  assert.throws(() => r01.restore(raw));
  assert.equal(r01.snapshot(r01.restore(old)), old);
  assert.equal(r02.snapshot(r02.restore(raw)), raw);
});

test("C07 · seuil seul, repos et prières urgentes sans plafond ni sanction", () => {
  const { world } = gameFor(2, r02);
  const workshop = world.guidance.prayerWorkshop;
  for (const person of world.state.people) Object.assign(person.body, { water: 42, food: 42, energy: 43 });
  world.step();
  assert.equal(workshop.prayers().length, 0);
  for (const person of world.state.people) Object.assign(person.body, { water: 20, food: 20, energy: 8 });
  world.step();
  const prayers = workshop.prayers();
  assert.equal(prayers.length, 18);
  assert.ok(prayers.every(({ open }) => open.facts.urgency && open.facts.until - open.at === 480));
  assert.equal(new Set(prayers.map(({ open }) => open.actor + "/" + open.facts.need)).size, 18);
  assert.ok(world.state.people.every(({ id }) => world.divine.faith(id) === 80));
});

test("C07 · une alternative connue l’emporte sur l’échec ponctuel, puis la mémoire reflète son épuisement", () => {
  const { world, territory } = gameFor(6, r02);
  world.step();
  const person = world.state.people[0];
  const [shrub] = territory.sites.filter(({ type }) => type === "shrub");
  person.body.water = 80;
  person.body.food = 34;
  person.memory.terrain[person.pos] = { kind: "land" };
  person.memory.places = {
    [shrub.id]: { type: "shrub", task: "eat", cell: person.pos, status: "available", at: world.state.time },
  };
  const failed = { id: 1, target: "arbuste-8" };
  assert.equal(correctivePrayers.describe(world.autonomy, person, "food", 34, failed), null);
  person.memory.places[shrub.id].status = "unavailable";
  assert.equal(correctivePrayers.describe(world.autonomy, person, "food", 34, failed).situation, "failure");
  assert.equal(correctivePrayers.describe(world.autonomy, person, "food", 34), null);
});

test("C05 · un signe accepté sert la soif urgente quand aucune route autonome connue ne répond au besoin", () => {
  for (const seed of [1, 2]) {
    const { world, territory } = gameFor(seed, r02);
    const api = world.guidance.prayerWorkshop;
    for (const person of world.state.people) person.body.water = 22;
    world.step();
    const { open } = api.prayers().find(({ open }) => {
      const person = world.state.people.find((member) => member.id === open.actor);
      return open.facts.urgency && open.facts.need === "water" &&
        !knownSolutions(person, "water", world.state.time).length &&
        receiptChance(seed, world.autonomy.nextEvent, person.id) < world.guidance.profile(person).spirituality.receptivity;
    });
    const person = world.state.people.find((member) => member.id === open.actor);
    const target = territory.sites.filter(({ id, type, cell }) =>
      type === "spring" && cell !== person.pos && !person.memory.places[id])
      .toSorted((a, b) => distance(a.cell, person.pos) - distance(b.cell, person.pos))[0];
    const id = api.create(person.id, "sign", { destination: target.cell }, open.id, "besoin");
    const selected = () => world.autonomy.events.find((event) => event.type === "decision" &&
      event.facts.evidence.cl === id && event.actor === person.id);
    advance(world, 40, selected);
    assert.equal(selected().facts.need, "water");
    assert.equal(selected().facts.cause, "privation-critique");
    assert.equal(selected().target, null);
    assert.ok(world.divine.recognitions().every((proof) => proof.discovery || proof.intervention !== id));
  }
});

function readyVision(game) {
  const { world, territory } = game;
  const workshop = world.guidance.prayerWorkshop;
  const willing = () => world.state.people.find((person) => workshop.landmarks(person.id).length > 0 &&
    receiptChance(territory.data.seed, world.autonomy.nextEvent, person.id) <
      world.guidance.profile(person).spirituality.receptivity);
  advance(world, 300, willing);
  const person = willing();
  assert.ok(person);
  return [person, workshop.landmarks(person.id)[0].id];
}

test("C05 · privation concurrente exclue de l’inactivité, reprise, échéance et restitution dans R02", () => {
  const game = gameFor(3, r02);
  const { world } = game;
  const api = world.guidance.prayerWorkshop;
  const [person, landmark] = readyVision(game);
  const id = api.create(person.id, "vision", { landmark, direction: "S", hours: 2 }, null, "interruption");
  const order = api.orders().find((item) => item.id === id);
  const track = order.tracks[person.id];
  person.body.water = 1;
  person.body.health = 90;
  world.step();
  assert.equal(track.suspended.reason, "priority");
  const saved = r02.snapshot(game);
  assert.equal(r02.snapshot(r02.restore(saved)), saved);
  const previous = track.walked;
  const idle = followingElapsed(track, world.state.time);
  advance(world, 32, () => !track.suspended);
  assert.equal(track.walked, previous);
  if (track.suspended) assert.equal(followingElapsed(track, world.state.time), idle);
  person.body.water = 90;
  person.body.food = 90;
  if (track.suspended) {
    advance(world, 8, () => !track.suspended);
    assert.ok(track.resumed);
    assert.equal(track.suspended, null);
  }
  assert.equal(order.until, order.at + 1440);
  assert.ok(api.cancel(id));
  assert.equal(world.divine.power().held, 0);
});

test("C08 · R02 reprend avec don et exaltation actifs et un registre inchangé", () => {
  const game = gameFor(5, r02);
  const { world } = game;
  const api = world.guidance.prayerWorkshop;
  const actor = world.state.people[0].id;
  api.create(actor, "gift", { need: "food", amount: 10 }, null, "r02-gift");
  api.create(actor, "exaltation", { capacity: "speed", intensity: 30, hours: 2 }, null, "r02-speed");
  assert.equal(world.divine.power().held, 22);
  advance(world, 5);
  const before = r02.snapshot(game);
  assert.equal(r02.snapshot(r02.restore(before)), before);
});
