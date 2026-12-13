import test from "node:test";
import assert from "node:assert/strict";
import * as edition from "../preview/cl-01-exaltation/story.mjs";
import * as don from "../preview/cl-01-don/story.mjs";
import { capacities } from "../preview/cl-01/parameters.mjs";
import { emptyRegister, limits, terms } from "../preview/cl-01/register.mjs";

const api = (game) => game.world.guidance.prayerWorkshop;
function setup(seed = 1, story = edition) {
  let slot = 0;
  return story.birth(story.prepare({ seed, rngState: seed + 1, id: seed.toString(16).padStart(32, "0"),
    allocate: () => (seed * 64 + ++slot).toString(16).padStart(32, "0") }));
}
function cast(game, capacity, hours, key = capacity) {
  return api(game).create(game.world.state.people[0].id, "exaltation", { capacity, intensity: 30, hours }, null, key);
}
function advance(game, count) {
  for (let i = 0; i < count; i++) game.world.step();
}
function resume(game) {
  const raw = edition.snapshot(game);
  const loaded = edition.restore(raw);
  assert.equal(edition.snapshot(loaded), raw);
  return loaded;
}

test("Exaltation T03/T07 · capacités, durées et coûts aux quatre paliers", () => {
  assert.deepEqual(capacities, ["speed", "receptivity", "perseverance"]);
  const data = emptyRegister();
  for (const [level, count] of [0, 3, 8, 15].entries()) {
    data.mastery.exaltation = count;
    const max = level >= 2 ? 8 : 6;
    const intensity = level >= 1 ? 40 : 30;
    assert.deepEqual(limits(data, "a", "exaltation"), { min: 1, max, step: 10, intensity });
    for (const capacity of capacities) {
      const quote = (hours, strength) => terms(data, {}, "a", "exaltation", { capacity, intensity: strength, hours });
      for (let h = 1; h <= max; h++) {
        for (let i = 10; i <= intensity; i += 10) {
          assert.deepEqual(quote(h, i), { level, duration: 60 * h, cost: Math.ceil(2 * i / 10 * h * (level === 3 ? .9 : 1)) });
        }
      }
      assert.throws(() => quote(max + 1, 10));
      assert.throws(() => quote(1, intensity + 10));
    }
  }
});

test("Exaltation T05/T06/T08 · trois gels, idempotence, expiration, retrait et décès", () => {
  const start = setup();
  const ids = capacities.map((key, index) => cast(start, key, index + 1));
  assert.equal(start.world.divine.power().held, 36);
  const before = edition.snapshot(start);
  assert.throws(() => cast(start, "speed", 2, "doublon"));
  assert.equal(edition.snapshot(start), before);
  advance(start, 59);
  const game = resume(start);
  const { world } = game;
  const workshop = api(game);
  const [speed, ear, flame] = workshop.orders();
  assert.equal(cast(game, "speed", 1), ids[0]);
  assert.equal(speed.until - world.state.time, 1);
  assert.equal(speed.end, null);
  world.step();
  assert.equal(speed.end.reason, "expired");
  assert.equal(workshop.cancel(speed.id), false);
  assert.equal(world.divine.power().held, 30);
  assert.ok(workshop.cancel(ear.id));
  assert.equal(ear.end.reason, "withdrawn");
  assert.equal(workshop.cancel(ear.id), false);
  assert.equal(world.divine.power().held, 18);
  assert.equal(flame.end, null);
  Object.assign(world.state.people[0].body, { water: 0, health: .001 });
  world.step();
  assert.ok(world.state.people[0].death);
  assert.equal(flame.end.reason, "death");
  assert.equal(workshop.cancel(flame.id), false);
  assert.equal(world.divine.power().held, 0);
  const loaded = resume(game);
  for (const id of ids) {
    assert.equal(api(loaded).cancel(id), false);
    assert.equal(loaded.world.autonomy.divine.audit.filter((e) => e.action === "release" && e.id === id).length, 1);
  }
  assert.equal(loaded.world.divine.power().available, 100);
});

test("Exaltation T07/T08 · bénéfice de marche attesté puis gratitude et maîtrise uniques", () => {
  const game = setup();
  const id = cast(game, "speed", 2);
  advance(game, 4);
  assert.equal(api(game).encounter(), undefined);
  assert.equal(api(game).powerLevel("exaltation").count, 0);
  advance(game, 1);
  const proof = api(game).encounter();
  assert.equal(proof.intervention, id);
  assert.ok(proof.before + proof.base < proof.distance && proof.before + proof.effective >= proof.distance);
  const loaded = resume(game);
  assert.deepEqual(api(loaded).encounter(), proof);
  assert.equal(loaded.world.divine.power().total, 100);
  assert.ok(api(loaded).collect(proof.id));
  assert.equal(api(loaded).collect(proof.id), false);
  advance(loaded, 115);
  const final = resume(loaded);
  assert.equal(api(final).collect(proof.id), false);
  assert.equal(api(final).powerLevel("exaltation").count, 1);
  assert.equal(final.world.divine.power().total, 101);
  assert.equal(final.world.divine.power().held, 0);
});

test("Exaltation T08 · rejeter altérations et échanges implicites avec le Don", () => {
  const game = setup();
  const id = cast(game, "receptivity", 2);
  const raw = edition.snapshot(game);
  for (const damage of [
    (s) => s.guidance.cl.orders[id].duration++,
    (s) => s.guidance.cl.orders[id].until++,
    (s) => s.divine.audit[0].terms.cost++,
    (s) => s.divine.audit.push(s.divine.audit[0]),
  ]) {
    const data = JSON.parse(raw);
    damage(data.game.simulation.autonomy);
    assert.throws(() => edition.restore(JSON.stringify(data)));
  }
  assert.throws(() => don.restore(raw));
  assert.throws(() => edition.restore(don.snapshot(setup(1, don))));
});

test("Exaltation T07/T09 · même simulation que le Don avec les trois effets et une Vision", () => {
  const runs = [edition, don].map((story) => {
    const game = setup(2, story);
    advance(game, 80);
    const actor = game.world.state.people[1].id;
    for (const capacity of capacities) api(game).create(actor, "exaltation", { capacity, intensity: 30, hours: 2 }, null, capacity);
    const landmark = api(game).landmarks(actor)[0].id;
    api(game).create(actor, "vision", { landmark, direction: "E", hours: 2 }, null, "vision");
    advance(game, 121);
    return JSON.parse(story.snapshot(story.restore(story.snapshot(game)))).game;
  });
  assert.deepEqual(...runs);
});
