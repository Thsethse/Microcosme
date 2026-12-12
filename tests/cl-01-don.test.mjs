import test from "node:test";
import assert from "node:assert/strict";
import * as don from "../preview/cl-01-don/story.mjs";
import * as vision from "../preview/cl-01-vision/story.mjs";
import { giftResult, giftTerms, reaction, stateOf } from "../preview/cl-01/gift.mjs";
import { levelOf } from "../preview/cl-01/parameters.mjs";

const gains = (food = 0, water = 0, energy = 0) => ({ food, water, energy });
const api = (game) => game.world.guidance.prayerWorkshop;
function setup(seed = 2, edition = don) {
  let slot = 0;
  const game = edition.birth(edition.prepare({ seed, rngState: seed + 1, id: seed.toString(16).padStart(32, "0"),
    allocate: () => (seed * 64 + ++slot).toString(16).padStart(32, "0") }));
  const { world } = game;
  const person = world.state.people[0];
  const send = (values, key = "don") => api(game).create(person.id, "gift", values, null, key);
  return { game, world, person, send, workshop: api(game) };
}
function resume(game) {
  const raw = don.snapshot(game);
  const loaded = don.restore(raw);
  assert.equal(don.snapshot(loaded), raw);
  return loaded;
}

test("Don T01 · bornes décimales sans arrondi", () => {
  for (const [value, expected] of [[0, 0], [10, 0], [10.00001, 1], [25, 1], [25.00001, 2],
    [44.99999, 2], [45, 3], [64.99999, 3], [65, 4], [84.99999, 4], [85, 5], [100, 5]]) {
    assert.equal(stateOf(value), expected);
  }
  assert.equal(giftResult(gains(5.99999), gains(39)).amount, 0);
  assert.equal(giftResult(gains(6), gains(39)).amount, 1);
});

test("Don T02 · 21 transitions possibles de chaque besoin", () => {
  const values = [5, 20, 40, 45, 65, 85];
  const matrix = [[0, 0, 0, 1, 2, 3], [0, 0, 1, 2, 3], [0, 0, 1, 2], [0, 0, 0], [0, 0], [0]];
  for (const key of Object.keys(gains())) {
    for (const [i, start] of values.entries()) {
      const row = values.slice(i).map((end) => giftResult({ ...gains(), [key]: start },
        { ...gains(), [key]: Math.max(1, end - start) }).amount);
      assert.deepEqual(row, matrix[i]);
    }
  }
});

test("Don T03 · coûts arrondis par besoin aux quatre paliers", () => {
  for (const [count, level, tenth] of [[0, 0, 10], [2, 0, 10], [3, 1, 9], [7, 1, 9], [8, 2, 8], [14, 2, 8], [15, 3, 7]]) {
    assert.equal(levelOf(count), level);
    for (let n = 1; n <= 100; n++) {
      const quote = giftTerms(gains(n, 1, 1), level);
      assert.equal(quote.cost, Math.ceil(n * tenth / 10) + 2);
    }
    const { world, workshop, person, send } = setup();
    world.autonomy.guidance.cl.mastery.gift = count;
    Object.assign(person.body, gains(5, 5, 5));
    const max = workshop.limits(person.id, "gift", "food").max;
    assert.equal(max, 95);
    send(gains(10, 1, 1));
    assert.equal(world.divine.power().held, tenth + 2);
  }
});

test("Don T04/T05 · devis sans effet, capacité, budget partagé, rejet intégral et idempotence", () => {
  const { game, world, workshop, person, send } = setup();
  Object.assign(person.body, gains(5.25, 10, 99.1));
  const before = don.snapshot(game);
  assert.equal(workshop.quote(person.id, "gift", gains(60, 35)).cost, 95);
  for (const values of [gains(), gains(.1), gains(-1), gains(95), gains(20, 1, 1), gains(51, 50),
    gains(NaN), gains(Infinity), { ...gains(1), health: 1 }, { need: "food", amount: 1 }]) {
    assert.throws(() => send(values));
    assert.equal(don.snapshot(game), before);
  }
  const id = send(gains(50, 50));
  assert.equal(send(gains(50, 50)), id);
  assert.throws(() => send(gains(2)));
  assert.throws(() => send(gains(1), "autre"));
  assert.equal(world.divine.power().available, 0);
  assert.equal(workshop.orders().length, 1);
  assert.equal(person.body.food, 55.25);
  assert.equal(person.body.water, 60);
  resume(game);
});

test("Don T06/T08 · onze scénarios du contrat et toutes les sommes de 0 à 9", () => {
  const cases = [[5, 6, 1, 0], [5, 30, 25, 0], [5, 45, 40, 1], [5, 65, 60, 2], [5, 85, 80, 3],
    [40, 45, 5, 0], [40, 80, 40, 1], [0, 100, 100, 3], [70, 100, 30, 0]]
    .map(([start, end, gel, r]) => [gains(start), gains(end - start), gel, r]);
  cases.push([gains(5, 10), gains(60, 35), 95, 3], [gains(5, 5, 5), gains(80, 80, 80), 240, 9]);
  for (let r = 4; r <= 8; r++) {
    const points = [0, 3, 6].map((offset) => [0, 40, 60, 80][Math.min(3, Math.max(r - offset, 0))]);
    cases.push([gains(5, 5, 5), gains(...points), points.reduce((a, b) => a + b), r]);
  }
  for (const [start, values, held, amount] of cases) {
    const { world, workshop, person, send } = setup();
    Object.assign(person.body, start);
    // Only these oversized unit fixtures receive synthetic, already earned project credits.
    if (held > 100) for (let i = 0; i < 140; i++) world.divine.recognitions().push({ source: "test", amount: 1 });
    const total = world.divine.power().total;
    const id = send(values);
    assert.equal(world.divine.power().held, held);
    assert.equal(workshop.encounter().intervention, id);
    assert.equal(workshop.encounter().amount, amount);
    assert.equal(workshop.powerLevel("gift").count, amount ? 1 : 0);
    assert.equal(world.divine.power().total, total);
    assert.equal(world.divine.recognitions().filter((proof) => proof.intervention).length, amount ? 1 : 0);
    const proof = workshop.gratitude();
    if (amount) {
      assert.ok(workshop.collect(proof.id));
      assert.ok(!workshop.collect(proof.id));
    } else {
      assert.equal(proof, undefined);
      assert.ok(workshop.acknowledge(id));
    }
    assert.equal(world.divine.power().total, total + amount);
    assert.equal(workshop.encounter(), undefined);
  }
});

test("Don T07 · réaction unique nuancée, réception, foi et collecte dans l’ordre", () => {
  const { game, world, person, workshop, send } = setup();
  Object.assign(person.body, gains(5, 10, 60));
  const first = send(gains(1), "un");
  const second = send(gains(59, 35, 5), "deux");
  assert.notEqual(first, second);
  const [small, large] = workshop.orders();
  const text = reaction(large, person);
  assert.match(text, /ventre.*boire.*forces/);
  assert.doesNotMatch(text, /[0-9]/);
  assert.notEqual(reaction(small, person), text);
  const other = structuredClone(large);
  other.tracks[person.id].appreciation = large.tracks[person.id].appreciation === "neutral" ? "favorable" : "neutral";
  assert.notEqual(reaction(other, person), text);
  assert.equal(world.divine.faith(person.id), 82 + (large.tracks[person.id].appreciation === "neutral" ? 0 : 2));
  assert.equal(workshop.collect(large.award), false);
  assert.equal(workshop.collect(first), false);
  const loaded = api(resume(game));
  assert.equal(loaded.encounter().id, first);
  assert.ok(loaded.acknowledge(first));
  assert.ok(!loaded.acknowledge(first));
  assert.equal(loaded.encounter().amount, 3);
  assert.ok(loaded.collect(large.award));
  assert.ok(!loaded.collect(large.award));
});

test("Don T08 · deux aides successives ne cumulent pas les états initiaux", () => {
  const { game, person, send, workshop } = setup();
  person.body.water = 5;
  workshop.acknowledge(send(gains(0, 35), "un"));
  send(gains(0, 45), "deux");
  assert.equal(workshop.gratitude().amount, 2);
  assert.equal(api(resume(game)).powerLevel("gift").count, 1);
});

test("Don T09 · FIFO et libération indépendante, intégrale puis décès", () => {
  const { game, world, person, send, workshop } = setup();
  Object.assign(person.body, gains(34, 50, 60));
  send(gains(1, 8), "un");
  send(gains(38, 0, 10), "deux");
  const [first, second] = workshop.orders();
  for (let n = 0; n < 4; n++) world.step();
  assert.ok(first.remainder.food > 0 && first.remainder.food < 1);
  assert.equal(second.remainder.food, 38);
  assert.equal(world.divine.power().held, 57);
  person.body.food += 20;
  for (let n = 0; n < 40 && first.remainder.food; n++) world.step();
  assert.equal(first.remainder.food, undefined);
  assert.ok(first.remainder.water > 0 && second.remainder.food > 37);
  assert.equal(world.divine.power().held, 56);
  assert.equal(resume(game).world.divine.power().held, 56);
  person.body.water = 0;
  person.body.health = 0.001;
  world.step();
  assert.ok(person.death);
  assert.equal(first.end.reason, "death");
  assert.equal(second.end.reason, "death");
  assert.equal(world.divine.power().held, 0);
  resume(game);
});

test("Don T10/T11 · retrait interdit, reprise avant/après collecte, falsifications et schémas isolés", () => {
  const { game, world, person, send, workshop } = setup();
  person.body.food = 5;
  const id = send(gains(80, 1));
  const raw = don.snapshot(game);
  assert.equal(workshop.cancel(id), false);
  assert.equal(world.guidance.cancel(id), false);
  assert.equal(don.snapshot(game), raw);
  const loaded = resume(game);
  const proof = api(loaded).gratitude();
  assert.equal(proof.amount, 3);
  assert.ok(api(loaded).collect(proof.id));
  const final = resume(loaded);
  assert.ok(!api(final).collect(proof.id));
  assert.equal(final.world.divine.power().total, 103);
  assert.equal(final.world.divine.power().held, 81);
  for (const damage of [
    (s) => s.guidance.cl.orders[id].remainder.food--,
    (s) => s.divine.audit[0].terms.costs.water++,
    (s) => s.divine.audit[0].before.food++,
    (s) => s.actors[0].body.food--,
    (s) => s.divine.recognitions[0].amount++,
    (s) => s.divine.audit.find((row) => row.action === "benefit").proof.amount++,
    (s) => s.divine.audit.push(s.divine.audit.at(-1)),
    (s) => s.divine.audit.splice(1, 1),
    (s) => s.divine.audit.push({ kind: "cl-prayer", action: "release", actor: person.id, at: s.time,
      event: s.nextEvent++, reason: "withdrawn", need: "food", id, cell: person.pos }),
  ]) {
    const broken = JSON.parse(don.snapshot(final));
    damage(broken.game.simulation.autonomy);
    assert.throws(() => don.restore(JSON.stringify(broken)));
  }
  assert.throws(() => vision.restore(raw));
  const earlier = vision.snapshot(setup(2, vision).game);
  assert.throws(() => don.restore(earlier));
  assert.equal(vision.snapshot(vision.restore(earlier)), earlier);
});

test("Don T12 · trajectoires sans Don identiques à Vision, prières et trois autres pouvoirs", () => {
  for (const [seed, minutes, mode, index, settings] of [[2, 0], [1, 0, "sign", 0, { destination: 179 }],
    [2, 80, "vision", 1, { landmark: "arbuste-3", direction: "E", hours: 2 }],
    [1, 0, "exaltation", 0, { capacity: "speed", intensity: 30, hours: 2 }]]) {
    const runs = [don, vision].map((edition) => {
      const { world, game, workshop } = setup(seed, edition);
      for (let i = 0; i < minutes; i++) world.step();
      if (mode) workshop.create(world.state.people[index].id, mode, settings, null, "pouvoir");
      else world.state.people[0].body.water = 10;
      for (let i = 0; i < 110; i++) world.step();
      if (mode) assert.ok(workshop.collect(workshop.gratitude().id));
      else assert.ok(world.divine.prayers().length);
      return JSON.parse(edition.snapshot(edition.restore(edition.snapshot(game)))).game;
    });
    assert.deepEqual(...runs);
  }
});

test("Don T09/T11 · repas réel, restitution naturelle de tous les gels puis reprise", () => {
  const { world, workshop, game } = setup();
  const eating = () => world.state.people.find((p) => p.intention?.task === "eat" &&
    p.intention.action?.phase === "consume" && p.intention.action.elapsed === 9 && p.body.food <= 95);
  for (let i = 0; i < 2400 && !eating(); i++) world.step();
  const eater = eating();
  assert.ok(eater);
  workshop.create(eater.id, "gift", gains(2), null, "repas");
  const [order] = workshop.orders();
  const before = eater.body.food;
  world.step();
  assert.ok(eater.body.food > before);
  assert.ok(world.autonomy.divine.audit.some((e) => e.kind === "consume" && e.actor === eater.id &&
    e.at === world.state.time && e.harvest !== null));
  assert.ok(order.remainder.food > 1 && order.remainder.food < 2);
  assert.equal(world.divine.power().held, 2);
  for (let i = 0; i < 160 && !order.end; i++) world.step();
  assert.equal(order.end.reason, "spent");
  assert.equal(world.divine.power().held, 0);
  assert.equal(resume(game).world.divine.power().held, 0);
});

test("Don T11 · reprise de deux gratitudes au même instant, sans inversion ni duplication", () => {
  const { game, world, workshop } = setup();
  for (const [i, p] of world.state.people.slice(0, 2).entries()) {
    p.body.food = 5;
    workshop.create(p.id, "gift", gains(40 + i * 20), null, "don" + i);
  }
  const [first, second] = world.divine.recognitions();
  assert.equal(first.at, second.at);
  assert.ok(!workshop.collect(second.id));
  assert.ok(workshop.collect(first.id));
  const next = resume(game);
  assert.equal(api(next).encounter().id, second.id);
  assert.ok(!api(next).collect(first.id));
  assert.ok(api(next).collect(second.id));
  assert.equal(resume(next).world.divine.power().total, 103);
});
