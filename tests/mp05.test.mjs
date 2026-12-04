import test from "node:test";
import assert from "node:assert/strict";
import * as territory from "../preview/mp03-dev/territory.mjs";
import { capacity, degree, regulate, satisfy } from "../preview/mp05-dev/biology.mjs";
import { choose, emptyMemory, perceive } from "../preview/mp05-dev/cognition.mjs";
import { distance, initialResources, makeResource, renew, visibleCells } from "../preview/mp05-dev/ecology.mjs";
import { P01, minuteMs } from "../preview/mp05-dev/profile.mjs";
import { importStory, incarnate, restore, snapshot } from "../preview/mp05-dev/story.mjs";
import { incarnate as legacyIncarnate } from "../preview/mp04-r02-dev/genesis.mjs";
import { advance, draft, founderIDs, initial } from "./mp05-fixture.mjs";

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} ≠ ${b}`);
const body = (values = {}) => ({ ...P01.initial, ...values, deprivation: { water: 0, food: 0 } });
const initialWorld = (events) => initial(undefined, (event) => events?.push(event));
const simulateHour = (body, activity, options) => {
  for (let minute = 0; minute < 60; minute++) regulate(body, activity, options);
};
const find = (world, type) => Object.values(world.state.resources).find((s) => s.type === type);
const setActors = (world, source, count, reserves) => {
  for (const [i, person] of world.state.people.entries()) {
    person.pos = i < count ? source.cell : territory.places[1].cells[2];
    person.body = body(i < count ? reserves : {});
    person.intention = null;
  }
};

test("C01 · six identités canoniques, événement unique et reprise de copies MP04", () => {
  const valid = draft();
  const born = incarnate(valid, founderIDs());
  const { base, world } = born;
  assert.equal(base.event.id, "premier-souffle");
  assert.equal(new Set(world.state.people.map(({ id }) => id)).size, 6);
  assert.equal(new Set(world.state.people.map(({ pos }) => pos)).size, 6);
  assert.equal(world.state.time, 480);
  assert.deepEqual(world.state.people.map(({ body, memory, intention, resident, id }) =>
    [body, memory, intention, resident.schema, base.traces[id]]),
  Array.from({ length: 6 }, () => [body(), emptyMemory(), null, "microcosme.adult-resident", base.event.id]));
  assert.throws(() => incarnate(born.story, founderIDs()));
  assert.throws(() => incarnate(valid, () => "0".repeat(32)));
  const old = legacyIncarnate(valid, founderIDs());
  old.world.step();
  const raw = JSON.stringify(old.story);
  const migrated = importStory(raw);
  assert.equal(JSON.stringify(migrated.base), raw);
  assert.deepEqual(migrated.world.state.people.map(({ id, resident, name, origin }) => ({ id, resident, name, origin })),
    old.world.state.people.map(({ id, resident, name, origin }) => ({ id, resident, name, origin })));
  assert.equal(snapshot(restore(snapshot(migrated))), snapshot(migrated));
});

test("C02 · taux P01, degrés, capacités, effets bornés et récupération", () => {
  for (const [activity, expected] of Object.entries({
    idle: [81, 83, 55], travel: [80, 82.7, 53], gather: [78, 82, 50], rest: [82.4, 83.7, 72],
  })) {
    const current = body({ energy: 60, health: 50 });
    simulateHour(current, activity, activity === "rest" ? P01.resources.ground.effectsPerHour : undefined);
    P01.needs.forEach((need, index) => near(current[need], expected[index]));
    near(current.health, 52);
  }
  assert.deepEqual([70, 45, 25, 10, 9.99].map(degree), P01.levels);
  assert.deepEqual([70, 45, 25, 10, 9.99].map((energy) => capacity(body({ energy }))), P01.capacity);
  assert.equal(capacity(body({ energy: 79, health: 26 })), .75);
  const dry = body({ water: 93, energy: 0, health: 50 });
  simulateHour(dry, "idle");
  near(dry.health, 50);
  assert.equal(dry.energy, 0);
  near(satisfy(dry, { water: 40 }).water, 11);
  assert.equal(dry.water, 100);
});

test("C03 · privation fractionnée et cumulée, extinction persistante sans remplacement", () => {
  const deprived = body({ water: 2, food: 1 });
  simulateHour(deprived, "idle");
  near(deprived.health, 97.25);
  near(deprived.deprivation.water, 2);
  near(deprived.deprivation.food, .75);
  const events = [];
  const session = initialWorld(events);
  const { world } = session;
  for (const person of world.state.people) Object.assign(person.body, { water: 0, food: 0, health: .3 });
  advance(world, 8);
  assert(world.state.people.every(({ death, body }) => death?.causes.water > 0 &&
    death.causes.food > 0 && body.health === 0));
  assert.equal(events.filter(({ type }) => type === "death").length, 6);
  assert.equal(events.filter(({ type }) => type === "extinction").length, 1);
  const replay = restore(snapshot(session));
  const history = replay.world.autonomy.extinction;
  advance(replay.world, 1440);
  assert.deepEqual(replay.world.autonomy.extinction, history);
  assert.equal(replay.world.state.people.length, 6);
  assert(replay.world.state.people.every(({ death, intention }) => death && intention === null));
});

test("C04/C14 · 5 minutes de cueillette, 10 de consommation, accès réel et une seule part", () => {
  const events = [];
  const session = initialWorld(events);
  const { world } = session;
  const shrub = find(world, "shrub");
  shrub.stock = 1;
  setActors(world, shrub, 2, { food: 30 });
  advance(world, 1);
  const reservations = Object.entries(shrub.reservations);
  assert.equal(shrub.stock, 1);
  assert.equal(reservations.length, 1);
  const [winner, reservation] = reservations[0];
  const gathering = restore(snapshot(session));
  const person = world.state.people.find(({ id }) => id === winner);
  assert(events.some(({ type, facts, actor }) => type === "outcome" &&
    actor !== winner && facts.outcome === "Portion indisponible"));
  advance(world, 4);
  assert.equal(shrub.stock, 1);
  assert.equal(person.portion, null);
  advance(world, 1);
  assert.equal(shrub.stock, 0);
  assert(person.portion);
  const taken = events.find(({ type }) => type === "harvest");
  assert.equal(taken.at - events.find(({ id }) => id === reservation).at, 5);
  const stateAtHarvest = snapshot(session);
  advance(gathering.world, 5);
  assert.equal(snapshot(gathering), stateAtHarvest);
  const resumed = restore(stateAtHarvest);
  advance(world, 9);
  assert.equal(person.portion.harvest, taken.id);
  assert(person.body.food < 30);
  advance(world, 1);
  advance(resumed.world, 10);
  assert.equal(snapshot(resumed), snapshot(session));
  const servings = events.filter(({ facts }) => facts.harvest === taken.id && facts.effect);
  assert.equal(servings.length, 1);
  assert.equal(servings[0].at - taken.at, 10);
  near(servings[0].facts.effect.food, 20);
  assert.equal(person.portion, null);
  assert.equal(shrub.stock, 0);
  assert.equal(Object.keys(shrub.reservations).length, 0);

  const distant = initialWorld();
  const spring = find(distant.world, "spring");
  const walker = distant.world.state.people[0];
  walker.body.water = 5;
  assert.notEqual(walker.pos, spring.cell);
  advance(distant.world, 5);
  assert(walker.body.water < 5);
});

test("C04/C14 · flux et régénération, plafond, propriétés indépendantes et cycle commun", () => {
  const resources = initialResources(480);
  const source = Object.values(resources).find(({ type }) => type === "spring");
  const shrub = Object.values(resources).find(({ type }) => type === "shrub");
  shrub.stock = 0;
  renew(resources, 839);
  assert.equal(shrub.stock, 0);
  renew(resources, 840);
  assert.equal(shrub.stock, 1);
  renew(resources, 840 + 50 * 360);
  assert.equal(shrub.stock, 8);
  assert.equal(source.stock, null);
  assert.equal(shrub.nextRenewal, 840 + 51 * 360);
  shrub.stock--;
  renew(resources, 840 + 50 * 360 + 1);
  assert.equal(shrub.stock, 7);
  const custom = makeResource({ ...source, id: "essai", properties: { duration: 7, effects: { water: 31 } } }, 480);
  assert.equal(custom.rule.duration, 7);
  assert.deepEqual(custom.rule.effects, { water: 31 });
  assert.equal(source.rule.duration, 5);

  const events = [];
  const { world } = initialWorld(events);
  const actual = find(world, "spring");
  Object.assign(actual.rule, { duration: custom.rule.duration, effects: custom.rule.effects });
  setActors(world, actual, 1, { water: 5 });
  advance(world, 7);
  assert(world.state.people[0].body.water < 5);
  advance(world, 1);
  const [, outcome] = events.filter(({ actor, type }) => actor === world.state.people[0].id &&
    (type === "decision" || type === "outcome"));
  near(outcome.facts.effect.water, 31);
  assert.equal(outcome.at - 481, 7);
  assert.equal(P01.speeds[2] * P01.dayMs / (minuteMs * 4), 1440);
  assert.deepEqual(P01.speeds.map((speed) => P01.minutesPerDay * minuteMs / speed), [720000, 360000, 180000]);
});

test("C06 · présence, occlusion et souvenir sans accès aux mises à jour distantes", () => {
  const session = initial();
  const { world } = session;
  const person = world.state.people[0];
  const berry = find(world, "shrub");
  person.pos = berry.cell;
  const emit = ({ facts }) => ({ id: facts.status === "available" ? 1 : 2 });
  const local = perceive(person, world.state, emit);
  assert(local.has(berry.id));
  const old = { ...person.memory.places[berry.id] };
  berry.stock = 0;
  person.pos = territory.places[1].cells[2];
  const away = perceive(person, world.state, emit);
  assert(!away.has(berry.id));
  assert.deepEqual(person.memory.places[berry.id], old);
  person.pos = berry.cell;
  perceive(person, world.state, emit);
  assert.equal(person.memory.places[berry.id].status, "unavailable");
  assert.equal(person.memory.places[berry.id].discovered, old.discovered);
  const wall = Array.from({ length: territory.size }, (_, i) => i).find((i) =>
    territory.passable(i) && territory.inside(i + 2) && distance(i, i + 2) === 2 &&
    !territory.passable(i + 1) && territory.passable(i + 2));
  assert(wall !== undefined);
  assert(visibleCells(wall).has(wall + 1));
  assert(!visibleCells(wall).has(wall + 2));
  assert([...visibleCells(wall)].every((cell) => distance(cell, wall) <= 3));
});

test("C07/C09/C14 · priorité critique et interruption avec portion persistante", () => {
  const events = [];
  const session = initialWorld(events);
  const { world } = session;
  const shrub = find(world, "shrub");
  setActors(world, shrub, 1, { food: 15 });
  advance(world, 6);
  const [person] = world.state.people;
  const portion = structuredClone(person.portion);
  assert(portion);
  person.body.water = 2;
  advance(world, 1);
  assert.equal(person.intention.need, "water");
  assert.deepEqual(person.portion, portion);
  assert(events.some(({ facts }) => facts.outcome === "Priorité vitale"));
  const duplicate = JSON.parse(snapshot(session));
  const [first, second] = duplicate.autonomy.actors;
  second.portion = first.portion;
  assert.throws(() => restore(JSON.stringify(duplicate)), /habitants/);
  const raw = snapshot(session);
  const resumed = restore(raw);
  assert.equal(snapshot(resumed), raw);
  advance(world, 200);
  advance(resumed.world, 200);
  assert.equal(snapshot(resumed), snapshot(session));
  assert.equal(events.filter(({ facts }) => facts.harvest === portion.harvest && facts.effect).length, 1);
});

test("C03/C14 · décès porteur et retour d’une part identifiable au sol", () => {
  const events = [];
  const session = initialWorld(events);
  const { world } = session;
  const shrub = find(world, "shrub");
  setActors(world, shrub, 1, { food: 15 });
  advance(world, 6);
  const [person] = world.state.people;
  const portion = person.portion;
  assert(portion);
  shrub.stock = shrub.rule.maxStock; // renewed before return, no room at the source
  Object.assign(person.body, { health: .05, water: 0 });
  advance(world, 1);
  assert(person.death);
  assert.equal(person.portion, null);
  const returned = world.state.resources["fruit-depose:" + portion.harvest];
  assert.equal(returned.stock, 1);
  assert.equal(returned.cell, person.pos);
  assert.equal(returned.nextRenewal, null);
  assert.equal(shrub.stock, shrub.rule.maxStock);
  assert.equal(snapshot(restore(snapshot(session))), snapshot(session));
});

test("C08 · à état égal, seule l’efficacité apprise après une boisson change la destination", () => {
  const events = [];
  const session = initialWorld(events);
  const { world } = session;
  const [sourceA, sourceB] = Object.values(world.state.resources).filter(({ type }) => type === "spring");
  setActors(world, sourceB, 1, { water: 5 });
  const [person] = world.state.people;
  advance(world, 5);
  assert(person.body.water < 5);
  assert.equal(person.memory.effects[sourceB.id], undefined);
  advance(world, 1);
  assert(person.body.water > 40);
  assert(person.memory.effects[sourceB.id].estimate === 40);
  const attempt = structuredClone(person);
  attempt.intention = null;
  attempt.body.water = 5;
  attempt.pos = Array.from({ length: territory.size }, (_, cell) => cell)
    .find((cell) => territory.passable(cell) && distance(cell, sourceA.cell) === distance(cell, sourceB.cell));
  attempt.memory.places[sourceA.id] = { ...attempt.memory.places[sourceB.id], cell: sourceA.cell };
  attempt.memory.places = {
    [sourceA.id]: attempt.memory.places[sourceA.id], [sourceB.id]: attempt.memory.places[sourceB.id],
  };
  const category = attempt.memory.categories;
  attempt.memory.categories = {};
  const without = structuredClone(attempt);
  without.memory.effects = {};
  const local = new Set([sourceA.id, sourceB.id]);
  const untrained = choose(without, local, world.state.time, () => 0);
  const trained = choose(attempt, local, world.state.time, () => 0);
  assert.equal(untrained.target, sourceA.id);
  assert.equal(trained.target, sourceB.id);
  assert.equal(trained.evidence.effect, person.memory.effects[sourceB.id].event);
  const result = events.find(({ id }) => id === person.memory.effects[sourceB.id].result);
  assert.equal(result.facts.outcome, "Eau bue");
  near(result.facts.effect.water, 40);
  delete attempt.memory.effects[sourceB.id];
  attempt.memory.categories = category;
  assert.equal(choose(attempt, local, world.state.time, () => 0).evidence.effectKind, "catégorie supposée");
});

test("C09 · refus des références dégradées et de la sauvegarde incompatible", () => {
  const saved = snapshot(initial());
  for (const invalidate of [
    (s) => { s.schema = "inconnue"; },
    (s) => { s.autonomy.rngState = 0; },
    (s) => { s.autonomy.actors[1].id = s.autonomy.actors[0].id; },
    (s) => { s.autonomy.resources["arbuste-lisiere-1"].stock = -1; },
    (s) => { s.autonomy.resources["arbuste-lisiere-1"].nextRenewal = 481; },
  ]) {
    const object = JSON.parse(saved);
    invalidate(object);
    assert.throws(() => restore(JSON.stringify(object)), /Sauvegarde MP05 invalide/);
  }
});

test("C06/C07 · une mutation MP04 produit une observation locale reliée à sa cause", () => {
  const events = [];
  const { world } = initialWorld(events);
  const witness = world.state.people[0];
  const distant = world.state.people[1];
  witness.pos = territory.witness.cell;
  distant.pos = territory.places[1].cells[2];
  advance(world, 1);
  assert.equal(witness.memory.terrain[territory.witness.cell].feature, "field");
  assert.equal(distant.memory.terrain[territory.witness.cell], undefined);
  const stable = witness.intention.event;
  assert.equal(world.removeField(), territory.witness.stock);
  assert.equal(world.removeField(), 0);
  advance(world, 2);
  assert.equal(witness.intention.event, stable);
  const seen = events.find(({ type, actor }) => type === "terrain-revision" && actor === witness.id);
  assert.equal(seen.facts.observed, "grass");
  assert.equal(seen.because, world.state.witnessEvent.id);
  assert.equal(distant.memory.terrain[territory.witness.cell], undefined);
});
