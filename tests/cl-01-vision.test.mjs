import test from "node:test";
import assert from "node:assert/strict";
import * as vision from "../preview/cl-01-vision/story.mjs";
import * as reference from "../preview/cl-01-r02/story.mjs";
import { power } from "../preview/j02/economy.mjs";
import { limits, terms } from "../preview/cl-01/register.mjs";

function game(seed, minutes = 0, edition = vision) {
  let slot = 0;
  const session = edition.birth(edition.prepare({ seed, rngState: seed + 1, id: seed.toString(16).padStart(32, "0"),
    allocate: () => (seed * 64 + ++slot).toString(16).padStart(32, "0") }));
  advance(session.world, minutes);
  return session;
}

function advance(world, minutes) {
  for (let i = 0; i < minutes; i++) world.step();
}

const workshop = (session) => session.world.guidance.prayerWorkshop;
const ledger = (raw) => raw.game.simulation.autonomy.divine;
const walk = { landmark: "arbuste-3", direction: "E", hours: 2 };
const drink = { need: "water", amount: 3 };

test("Vision T02/T04 · repère personnel, limites réelles, devis sans engagement, commande unique", () => {
  const session = game(2, 80);
  const api = workshop(session);
  const [other, actor] = session.world.state.people;
  const before = vision.snapshot(session);
  assert.deepEqual(api.landmarks(other.id), []);
  assert.deepEqual(api.landmarks(actor.id).map((mark) => mark.id), [walk.landmark]);
  assert.throws(() => api.quote(other.id, "vision", walk), /connaît pas/);
  assert.throws(() => api.quote(actor.id, "vision", { ...walk, direction: "X" }));
  assert.throws(() => api.quote(actor.id, "vision", { ...walk, hours: 7 }));
  assert.equal(api.quote(actor.id, "vision", walk).cost, 10);
  const experienced = { mastery: { vision: 15 } };
  assert.deepEqual(limits(experienced, actor.id, "vision"), { min: 1, max: 8, hourly: 4 });
  assert.equal(terms(experienced, session.territory, actor.id, "vision", walk).cost, 8);
  assert.equal(vision.snapshot(session), before);
  const send = (settings) => api.create(actor.id, "vision", settings, null, "commande");
  const id = send(walk);
  assert.equal(send(walk), id);
  assert.throws(() => send({ ...walk, hours: 1 }));
  assert.equal(api.orders().length, 1);
  assert.equal(session.world.divine.power().held, 10);
});

test("Vision T05/T06 · approche, marche et découverte identiques au socle R02, collecte sans effet autonome", () => {
  const now = game(2, 80);
  const old = game(2, 80, reference);
  for (const session of [now, old]) {
    const { world } = session;
    const actor = world.state.people[1];
    const api = workshop(session);
    api.create(actor.id, "vision", walk, null, "walk");
    const track = api.orders()[0].tracks[actor.id];
    advance(world, 20);
    assert.equal(track.phase, "approach");
    assert.equal(track.walked, 0);
    advance(world, 30);
    assert.equal(track.phase, "direction");
    assert.equal(track.walked, 17);
    advance(world, 50);
    assert.equal(track.walked, 58);
  }
  assert.equal(now.world.divine.power().total, 100);
  assert.equal(old.world.divine.power().total, 101);
  const api = workshop(now);
  assert.ok(api.collect(api.gratitude().id));
  for (const session of [now, old]) advance(session.world, 60);
  const current = JSON.parse(vision.snapshot(now));
  const historical = JSON.parse(reference.snapshot(old));
  for (const proof of ledger(current).recognitions) delete proof.collectedAt;
  ledger(current).audit = ledger(current).audit.filter((entry) => entry.action !== "collect");
  assert.deepEqual(current.game, historical.game);
});

test("Vision T06 · refus et abandon sans bénéfice ni gel résiduel", () => {
  for (const [index, time, reason] of [[0, 0, "unreceived"], [5, 74, "abandoned"]]) {
    const session = game(1, 80);
    const api = workshop(session);
    api.create(session.world.state.people[index].id, "vision", { ...walk, landmark: "source-6" }, null, "essai");
    advance(session.world, time);
    assert.equal(api.orders()[0].end.reason, reason);
    assert.equal(api.gratitude(), undefined);
    assert.equal(session.world.divine.power().held, 0);
    assert.equal(session.world.divine.recognitions().length, 0);
  }
});

test("Vision T05/T06 · interruption maintenue par une urgence jusqu’à échéance absolue", () => {
  const session = game(2, 80);
  const { world } = session;
  const api = workshop(session);
  const actor = world.state.people[1];
  api.create(actor.id, "vision", walk, null, "urgence");
  const order = api.orders()[0];
  const track = order.tracks[actor.id];
  for (let i = 0; i < 1440; i++) {
    actor.body.water = 10;
    actor.body.health = 95;
    world.step();
    assert.equal(track.walked, 0);
    if (i === 0) assert.equal(track.suspended.reason, "priority");
  }
  assert.equal(order.end.reason, "expired");
  assert.equal(order.end.at, order.at + 1440);
  assert.equal(api.gratitude(), undefined);
  assert.equal(world.divine.power().held, 0);
  vision.restore(vision.snapshot(session));
});

for (const [mode, seed, index, minutes, settings, delay] of [
  ["gift", 2, 0, 0, drink, 13],
  ["sign", 1, 0, 0, { destination: 179 }, 25],
  ["vision", 2, 1, 80, walk, 100],
  ["exaltation", 1, 0, 0, { capacity: "speed", intensity: 30, hours: 2 }, 5],
]) {
  test("Gratitude T07/T08/T10 · " + mode + " · preuve causale puis collecte unique, y compris après reprise", () => {
    const session = game(seed, minutes);
    const { world } = session;
    const api = workshop(session);
    const person = world.state.people[index];
    if (mode === "gift") person.body.water = 30;
    const id = api.create(person.id, mode, settings, null, mode);
    assert.equal(api.gratitude(), undefined);
    assert.equal(api.collect(id), false);
    advance(world, delay - 1);
    assert.equal(api.gratitude(), undefined);
    world.step();
    const proof = api.gratitude();
    assert.equal(proof.intervention, id);
    assert.equal(proof.collectedAt, null);
    assert.equal(proof.amount, 1);
    if (mode === "sign") assert.notEqual(proof.actor, person.id);
    if (mode === "sign" || mode === "vision") assert.ok(proof.discovery && proof.decision);
    if (mode === "gift") assert.ok(proof.used > 0);
    if (mode === "exaltation") assert.ok(proof.before + proof.base < proof.distance);
    assert.equal(world.divine.power().total, 100);
    const resumed = vision.restore(vision.snapshot(session));
    const actions = workshop(resumed);
    assert.deepEqual(actions.gratitude(), proof);
    const state = structuredClone(resumed.world.autonomy.guidance.cl);
    const before = resumed.world.divine.power();
    assert.ok(actions.collect(proof.id));
    assert.equal(actions.collect(proof.id), false);
    assert.deepEqual(resumed.world.autonomy.guidance.cl, state);
    assert.deepEqual(resumed.world.divine.power(), { ...before, total: 101, available: before.available + 1 });
    const final = vision.restore(vision.snapshot(resumed));
    assert.equal(workshop(final).collect(proof.id), false);
    assert.equal(workshop(final).gratitude(), undefined);
    assert.equal(final.world.divine.power().total, 101);
  });
}

test("Gratitude T08–T10 · six bénéfices simultanés, ordre strict et rejet des journaux incohérents", () => {
  const session = game(2);
  const api = workshop(session);
  for (const person of session.world.state.people) {
    person.body.water = 30;
    api.create(person.id, "gift", drink, null, "gift" + person.id);
  }
  advance(session.world, 13);
  const proofs = session.world.divine.recognitions();
  assert.equal(proofs.length, 6);
  assert.equal(new Set(proofs.map((p) => p.at)).size, 1);
  assert.equal(api.collect(proofs[1].id), false);
  const pending = JSON.parse(vision.snapshot(session));
  ledger(pending).recognitions[0].collectedAt = proofs[0].at;
  assert.throws(() => vision.restore(JSON.stringify(pending)));
  for (const proof of proofs) {
    assert.equal(api.gratitude().id, proof.id);
    assert.ok(api.collect(proof.id));
    assert.equal(api.collect(proof.id), false);
  }
  assert.equal(vision.restore(vision.snapshot(session)).world.divine.power().total, 106);
  const invalid = JSON.parse(vision.snapshot(session));
  const { audit } = ledger(invalid);
  audit.push(audit.at(-1));
  assert.throws(() => vision.restore(JSON.stringify(invalid)));
});

test("Gratitude T09/T10 · deux preuves simultanées du même habitant, reprise entre les deux", () => {
  const session = game(2);
  const person = session.world.state.people[0];
  person.body.water = person.body.food = 30;
  const api = workshop(session);
  api.create(person.id, "gift", { need: "food", amount: 3 }, null, "food");
  advance(session.world, 14);
  api.create(person.id, "gift", drink, null, "water");
  advance(session.world, 13);
  const [first, second] = session.world.divine.recognitions();
  assert.equal(first.actor, second.actor);
  assert.equal(first.at, second.at);
  assert.notEqual(first.id, second.id);
  assert.ok(api.collect(first.id));
  const restored = vision.restore(vision.snapshot(session));
  assert.equal(workshop(restored).gratitude().id, second.id);
  assert.ok(workshop(restored).collect(second.id));
  assert.equal(restored.world.divine.power().total, 102);
});

test("Continuité T10/T11 · éditions séparées et récompenses de projets inchangées", () => {
  const previous = reference.snapshot(game(2, 0, reference));
  const current = vision.snapshot(game(2));
  assert.throws(() => vision.restore(previous));
  assert.throws(() => reference.restore(current));
  assert.equal(reference.snapshot(reference.restore(previous)), previous);
  assert.equal(power({ projects: {}, recognitions: [{ source: "source-1" }, { collectedAt: null }] }).total, 101);
});
