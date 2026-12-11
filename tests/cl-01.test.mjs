import assert from "node:assert/strict";
import { test } from "node:test";
import { W, inside } from "../preview/mp03-dev/territory.mjs";
import { distance } from "../preview/mp05-dev/ecology.mjs";
import { receiptChance } from "../preview/j03/interventions.mjs";
import * as old from "../preview/j03/story.mjs";
import * as story from "../preview/cl-01/story.mjs";
import { markerPath, markerSight } from "../preview/cl-01/navigation.mjs";
import { levelOf, prayerMinutes } from "../preview/cl-01/parameters.mjs";
import { emptyRegister, limits, receiptScore, terms } from "../preview/cl-01/register.mjs";

function setup(seed = 2, edition = story) {
  let index = 0;
  const game = edition.birth(edition.prepare({ seed, rngState: seed + 1, id: seed.toString(16).padStart(32, "0"),
    allocate: () => (seed * 64 + ++index).toString(16).padStart(32, "0") }));
  const { world, territory } = game;
  return { game, world, territory, cl: world.guidance.prayerWorkshop, person: world.state.people[0] };
}

function advance(world, count, until = () => false) {
  for (let n = 0; n < count && !until() && !world.autonomy.extinction; n++) world.step();
}

function prepareVision(game, accepted) {
  const { world, cl } = game;
  advance(world, 500, () => world.state.people.some((person) => {
    const { receptivity } = world.guidance.profile(person).spirituality;
    return cl.landmarks(person.id).length > 0 &&
      (receiptChance(game.territory.data.seed, world.autonomy.nextEvent, person.id) < receptivity) === accepted;
  }));
  const person = world.state.people.find((person) => cl.landmarks(person.id).length &&
    (receiptChance(game.territory.data.seed, world.autonomy.nextEvent, person.id) <
      world.guidance.profile(person).spirituality.receptivity) === accepted);
  assert.ok(person);
  return { person, landmark: cl.landmarks(person.id)[0] };
}

const assertRoundtrip = (game) => {
  const raw = story.snapshot(game);
  assert.equal(story.snapshot(story.restore(raw)), raw);
  return raw;
};

test("CL-01 T01 · seuil réel, urgence, durée figée, silence et réapparition", () => {
  const { world, cl, person } = setup();
  assert.equal(cl.prayers().length, 0);
  assert.equal(world.divine.faith(person.id), 80);
  person.body.water = 24;
  world.step();
  const episode = cl.prayers().find(({ open }) => open.actor === person.id && open.facts.need === "water");
  assert.ok(episode.open.facts.urgency);
  assert.equal(episode.open.facts.until - episode.open.at, 480);
  assert.equal(prayerMinutes(0), 120);
  assert.equal(prayerMinutes(83), 498);
  person.body.water = 60;
  advance(world, 480, () => Boolean(episode.close));
  assert.ok(episode.close);
  assert.equal(cl.response(episode.open.id), null);
  assert.equal(world.divine.faith(person.id), 80);
  assert.ok(!cl.prayers().includes(episode));
  person.body.water = 24;
  advance(world, 359);
  assert.ok(world.divine.prayers().filter(({ open }) => open.actor === person.id && open.facts.need === "water")
    .every(({ open }) => open.id === episode.open.id || open.at - episode.close.at >= 360));
});

test("CL-01 T02 · l’arbitrage immédiat n’avance pas le temps et la non-réception reste réelle", () => {
  const fixture = setup();
  const { world, cl } = fixture;
  const { person, landmark } = prepareVision(fixture, false);
  const time = world.state.time;
  const available = world.divine.power().available;
  const id = cl.create(person.id, "vision", { landmark: landmark.id, direction: "S", hours: 2 }, null, "refus-vision");
  const order = cl.orders().find((order) => order.id === id);
  assert.equal(order.tracks[person.id].accepted, false);
  assert.equal(order.end.reason, "unreceived");
  assert.equal(world.divine.power().available, available);
  assert.equal(world.state.time, time);
  assert.equal(world.divine.recognitions().length, 0);
});

test("CL-01 T03 · lueurs physiques, rayon, espacement, obstacles, témoins, chevauchement et retrait", () => {
  const from = 10 + W * 9;
  const to = from + 18;
  const clear = (cell) => inside(cell);
  const dry = (cell) => inside(cell) && cell !== from + 5;
  const built = markerPath(from, to, clear, 0);
  assert.equal(distance(from, built.markers[0].cell), 3);
  assert.equal(built.spacing, 6);
  assert.equal(distance(built.markers[0].cell, built.markers[1].cell), 6);
  assert.deepEqual(built.markers[0], { cell: from + 3, heading: "E" });
  assert.equal(built.markers.at(-1).heading, null);
  assert.ok(markerPath(from, to, dry, 0).markers.every(({ cell }) => dry(cell)));
  assert.ok(markerSight(from, clear, 3).has(from + 4));
  assert.ok(!markerSight(from, clear, 0).has(from + 4));

  const { world, territory, cl, person } = setup();
  const destination = territory.sites.toSorted((a, b) => distance(person.pos, b.cell) - distance(person.pos, a.cell))[0].cell;
  const id = cl.create(person.id, "sign", { destination }, null, "premier-signe");
  const order = cl.orders()[0];
  const serialized = JSON.stringify(order.markers);
  assert.ok(Object.keys(order.tracks).length > 1);
  assert.ok(Object.values(order.tracks).every((track) => track.seen.length < order.markers.length));
  const other = cl.create(person.id, "sign", { destination }, null, "signe-croise");
  assert.ok(cl.orders().find((order) => order.id === other).markers.some(({ cell }) =>
    order.markers.some((marker) => marker.cell === cell)));
  advance(world, 180);
  assert.equal(JSON.stringify(order.markers), serialized);
  assert.ok(world.state.people.some((person) => person.memory.visited[person.pos]));
  assert.equal(cl.cancel(id), order.end.reason === "withdrawn");
  assert.equal(cl.cancel(id), false);
  const pending = cl.orders().find((order) => order.id === other);
  advance(world, 360, () => Boolean(pending.end));
  assert.ok(["expired", "arrived"].includes(pending.end.reason));
  assert.equal(world.divine.power().held, 0);
});

test("CL-01 T04 · vision connue, départ au repère, minutes réelles, interruption puis résolution", () => {
  const fixture = setup(3);
  const { world, cl } = fixture;
  const { person, landmark } = prepareVision(fixture, true);
  assert.throws(() => cl.create(person.id, "vision", { landmark: "inconnu", direction: "E", hours: 2 }, null, "invalide"));
  const id = cl.create(person.id, "vision", { landmark: landmark.id, direction: "E", hours: 1 }, null, "marche-vision");
  const order = cl.orders().find((order) => order.id === id);
  const track = order.tracks[person.id];
  assert.ok(track.accepted);
  assert.equal(track.walked, 0);
  assert.equal(track.phase, "approach");
  const log = world.autonomy.divine.audit;
  advance(world, 300, () => track.walked > 2 || Boolean(order.end));
  assert.ok(track.steps > 0);
  assert.ok(track.walked > 0);
  const start = log.find(({ action, id: intervention }) => action === "arrive" && intervention === id);
  assert.equal(start.cell, landmark.cell);
  assertRoundtrip(fixture.game);
  const before = track.walked;
  person.body.water = 22;
  advance(world, 8);
  assert.equal(track.walked, before);
  advance(world, 1440, () => Boolean(order.end));
  assert.ok(["completed", "expired", "abandoned", "death"].includes(order.end.reason));
  if (order.end.reason === "completed") assert.equal(track.walked, 60);
  assert.equal(world.divine.power().held, 0);
});

test("CL-01 T05 · dons de 1 et de plus de 25, budget, FIFO, repas, retrait et décès", () => {
  const { world, cl, person } = setup();
  person.body.food = 34;
  const first = cl.create(person.id, "gift", { need: "food", amount: 1 }, null, "premier-don");
  const second = cl.create(person.id, "gift", { need: "food", amount: 38 }, null, "second-don");
  const firstOrder = cl.orders().find((order) => order.id === first);
  const secondOrder = cl.orders().find((order) => order.id === second);
  assert.equal(person.body.food, 73);
  assert.equal(world.divine.power().held, 39);
  assert.throws(() => cl.create(person.id, "gift", { need: "food", amount: 28 }, null, "depassement"));
  assert.throws(() => cl.create(person.id, "gift", { need: "food", amount: .5 }, null, "fraction"));
  advance(world, 4);
  assert.ok(firstOrder.remainder > 0 && firstOrder.remainder < 1);
  assert.equal(secondOrder.remainder, 38);
  // An increase such as a natural meal changes stay-full time, not the balances of the gifts.
  person.body.food += 20;
  advance(world, 30, () => Boolean(firstOrder.end));
  assert.equal(firstOrder.end.reason, "spent");
  assert.ok(secondOrder.remainder > 37);
  assert.equal(world.divine.power().held, 38);
  const remaining = secondOrder.remainder;
  const food = person.body.food;
  assert.ok(cl.cancel(second));
  assert.ok(Math.abs(person.body.food - (food - remaining)) < 1e-8);
  assert.equal(world.divine.power().held, 0);
  const energy = cl.create(person.id, "gift", { need: "energy", amount: 1 }, null, "don-energie");
  person.body.water = 0;
  person.body.health = 0.001;
  world.step();
  assert.ok(person.death);
  assert.equal(cl.orders().find(({ id }) => id === energy).end.reason, "death");
  assert.equal(world.divine.power().held, 0);
});

test("CL-01 T05 · un repas prélevé et mangé laisse le don en file", () => {
  const { world, cl } = setup(2);
  const eater = () => world.state.people.find((person) => person.intention?.task === "eat" &&
    person.intention.action?.phase === "consume" && person.intention.action.elapsed === 9 && person.body.food <= 95);
  advance(world, 2400, () => Boolean(eater()));
  const person = eater();
  assert.ok(person);
  const id = cl.create(person.id, "gift", { need: "food", amount: 2 }, null, "repas-reel");
  const order = cl.orders().find((item) => item.id === id);
  const before = person.body.food;
  world.step();
  assert.ok(person.body.food > before);
  assert.ok(world.autonomy.divine.audit.some(({ kind, actor, at, harvest }) =>
    kind === "consume" && actor === person.id && at === world.state.time && harvest !== null));
  assert.ok(order.remainder > 1 && order.remainder < 2);
  assert.equal(order.end, null);
  assert.equal(world.divine.power().held, 2);
});

test("CL-01 T06 · trois capacités, bonus moteur, non-cumul, retrait et expiration", () => {
  const fixture = setup();
  const { world, cl, person, territory } = fixture;
  const speed = cl.create(person.id, "exaltation", { capacity: "speed", intensity: 30, hours: 1 }, null, "vitesse");
  const reception = cl.create(person.id, "exaltation", { capacity: "receptivity", intensity: 30, hours: 1 }, null, "reception");
  const persistence = cl.create(person.id, "exaltation", { capacity: "perseverance", intensity: 30, hours: 1 }, null, "perseverance");
  assert.throws(() => cl.create(person.id, "exaltation", { capacity: "speed", intensity: 10, hours: 1 }, null, "doublon"));
  const score = receiptScore(world.autonomy.guidance.cl, territory, { mode: "vision", level: 0 }, person.id, 0);
  assert.ok(score.effective > score.base);
  assert.equal(cl.capacity(person, "perseverance").id, persistence);
  advance(world, 59);
  assert.ok(cl.orders().find(({ id }) => id === speed).award);
  assert.equal(cl.powerLevel("exaltation").count, 1);
  assert.ok(cl.cancel(reception));
  world.step();
  assert.equal(cl.orders().find(({ id }) => id === persistence).end.reason, "expired");
  assert.equal(world.divine.power().held, 0);
  assertRoundtrip(fixture.game);
});

test("CL-01 T06 · une exaltation de réceptivité change une tentative réelle de vision", () => {
  const experiment = setup(2);
  const { world, cl, territory } = experiment;
  const candidate = () => world.state.people.find((person) => {
    const { receptivity } = world.guidance.profile(person).spirituality;
    const roll = receiptChance(territory.data.seed, world.autonomy.nextEvent + 1, person.id);
    return cl.landmarks(person.id).length && roll >= receptivity && roll < Math.min(100, receptivity * 1.3);
  });
  advance(world, 240, () => Boolean(candidate()));
  const person = candidate();
  assert.ok(person);
  const actor = person.id;
  const landmark = cl.landmarks(actor)[0].id;
  const control = story.restore(story.snapshot(experiment.game)).world;
  const api = control.guidance.prayerWorkshop;
  api.create(actor, "exaltation", { capacity: "speed", intensity: 30, hours: 2 }, null, "temoin");
  const boost = cl.create(actor, "exaltation", { capacity: "receptivity", intensity: 30, hours: 2 }, null, "reception");
  assert.equal(world.autonomy.nextEvent, control.autonomy.nextEvent);
  const settings = { landmark, direction: "S", hours: 1 };
  api.create(actor, "vision", settings, null, "vision");
  cl.create(actor, "vision", settings, null, "vision");
  assert.equal(api.orders().at(-1).tracks[actor].accepted, false);
  assert.equal(cl.orders().at(-1).tracks[actor].accepted, true);
  assert.equal(cl.orders().at(-1).tracks[actor].enabledBy, boost);
  assert.equal(world.divine.recognitions().length, 0);
});

test("CL-01 T06 · une exaltation de persévérance prolonge réellement une intention", () => {
  const experiment = setup(3);
  const { world, cl, territory } = experiment;
  const candidate = () => world.state.people.find((person) => {
    const { receptivity } = world.guidance.profile(person).spirituality;
    return cl.landmarks(person.id).length && person.social.traits.perseverance < 77 &&
      receiptChance(territory.data.seed, world.autonomy.nextEvent + 1, person.id) < receptivity;
  });
  advance(world, 500, () => Boolean(candidate()));
  const person = candidate();
  assert.ok(person);
  const actor = person.id;
  const settings = { landmark: cl.landmarks(actor).at(-1).id, direction: "E", hours: 6 };
  const control = story.restore(story.snapshot(experiment.game)).world;
  const api = control.guidance.prayerWorkshop;
  api.create(actor, "exaltation", { capacity: "receptivity", intensity: 30, hours: 6 }, null, "temoin");
  const boost = cl.create(actor, "exaltation", { capacity: "perseverance", intensity: 30, hours: 6 }, null, "persistance");
  api.create(actor, "vision", settings, null, "vision");
  cl.create(actor, "vision", settings, null, "vision");
  const order = cl.orders().at(-1);
  const other = api.orders().at(-1);
  const track = order.tracks[actor];
  let ticks = 0;
  while (!track.persistedBy && ticks++ < 360) {
    world.step();
    control.step();
  }
  assert.equal(track.persistedBy, boost);
  assert.equal(order.end, null);
  assert.equal(other.end.reason, "abandoned");
  assertRoundtrip(experiment.game);
});

test("CL-01 T07 · atomicité du pool et répétition de commande sans second gain", () => {
  const { world, cl, person, territory } = setup();
  const key = territory.sites[0].id + "/renewal";
  world.divine.command(key, "allocate", 100);
  person.body.water = 35;
  const snapshot = JSON.stringify(world.autonomy);
  const give = () => cl.create(person.id, "gift", { need: "water", amount: 2 }, null, "transaction");
  assert.throws(give);
  assert.equal(JSON.stringify(world.autonomy), snapshot);
  world.divine.command(key, "allocate", 98);
  const id = give();
  assert.equal(give(), id);
  assert.equal(world.divine.power().total, 100);
  advance(world, 30, () => world.divine.power().total > 100);
  assert.equal(world.divine.power().total, 101);
  assert.equal(world.divine.power().available, 1);
  assert.equal(world.divine.recognitions().length, 1);
  assert.equal(cl.cancel(id), true);
  assert.equal(cl.cancel(id), false);
  assert.equal(world.divine.power().available, 3);
});

test("CL-01 T08 · foi, pratique significative, coûts et maîtrise propre à chaque pouvoir", () => {
  const { world, cl, person, territory } = setup();
  for (let index = 0; index < 15; index++) {
    person.body.water = 30;
    cl.create(person.id, "gift", { need: "water", amount: 1 }, null, "pratique-" + index);
    advance(world, 30, () => cl.orders().at(-1).end !== null);
  }
  assert.equal(world.divine.faith(person.id), 100);
  assert.deepEqual(cl.powerLevel("gift"), { level: 3, count: 15 });
  assert.deepEqual(cl.powerLevel("vision"), { level: 0, count: 0 });
  assert.deepEqual([0, 2, 3, 7, 8, 14, 15].map(levelOf), [0, 0, 1, 1, 2, 2, 3]);
  const data = emptyRegister();
  for (const [count, cost] of [[0, 10], [3, 9], [8, 8], [15, 7]]) {
    data.mastery.gift = count;
    assert.equal(terms(data, territory, person.id, "gift", { need: "food", amount: 10 }, person.pos).cost, cost);
    assert.ok(limits(data, person.id, "gift", cost, 0).max >= 10);
  }
});

test("CL-01 T09 · quatre pouvoirs persistants, preuves préservées, corruption rejetée et schémas isolés", () => {
  const fixture = setup();
  const { cl, world, territory } = fixture;
  const { person, landmark } = prepareVision(fixture, true);
  cl.create(person.id, "vision", { landmark: landmark.id, direction: "NE", hours: 3 }, null, "sauve-vision");
  const target = territory.sites.find(({ cell }) => cell !== person.pos);
  cl.create(person.id, "sign", { destination: target.cell }, null, "sauve-signe");
  cl.create(person.id, "gift", { need: "food", amount: 3 }, null, "sauve-don");
  cl.create(person.id, "exaltation", { capacity: "speed", intensity: 20, hours: 2 }, null, "sauve-exalt");
  assert.equal(cl.orders().filter(({ end }) => end === null).length, 4);
  const raw = assertRoundtrip(fixture.game);
  const restored = story.restore(raw);
  assert.deepEqual(restored.world.divine.power(), world.divine.power());
  assert.equal(restored.world.guidance.prayerWorkshop.create(person.id, "gift", { need: "food", amount: 3 }, null, "sauve-don"),
    cl.orders().find(({ mode }) => mode === "gift").id);
  const corrupt = JSON.parse(raw);
  corrupt.game.simulation = JSON.parse(JSON.stringify(corrupt.game.simulation));
  const mutate = (obj) => {
    if (!obj || typeof obj !== "object") return false;
    if (obj.guidance?.cl) {
      obj.guidance.cl.mastery.gift = 99;
      return true;
    }
    return Object.values(obj).some(mutate);
  };
  assert.ok(mutate(corrupt));
  assert.throws(() => story.restore(JSON.stringify(corrupt)));
  assert.throws(() => old.restore(raw));
  const historical = old.snapshot(setup(2, old).game);
  assert.throws(() => story.restore(historical));
  assert.equal(old.snapshot(old.restore(historical)), historical);
});

test("CL-01 T10 · balise, rêve, ressources, sommeil et identité J03 conservés", () => {
  const { game, world, territory, person } = setup();
  const target = territory.trees[0].id;
  const beacon = world.guidance.create("beacon", target, "material");
  const dream = world.guidance.create("dream", target, "material", person.id);
  assert.equal(world.divine.power().held, 10);
  assert.ok(world.divine.command(beacon, "allocate", 20));
  advance(world, 1440);
  assert.ok(world.divine.command(beacon, "activate"));
  assert.ok(world.autonomy.divine.audit.some(({ id, action }) => id === dream && action === "release"));
  assert.ok(Object.keys(world.autonomy.guidance.places).length);
  assert.equal(territory.trees.length, 2);
  assert.equal(territory.sites.length, 4);
  assert.equal(world.state.people.length, 6);
  assertRoundtrip(game);
});
