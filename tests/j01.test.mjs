import test from "node:test";
import assert from "node:assert/strict";
import { birthCells } from "../preview/mp03-dev/territory.mjs";
import { bodySummary } from "../preview/mp06-dev/projection.mjs";
import { birth, prepare, regenerate, restore, snapshot } from "../preview/j01/story.mjs";
import { generateTerritory, maxAttempts, openTerritory, viability } from "../preview/j01/territory.mjs";

function founders(seed) {
  let index = 0;
  return { seed, rngState: 1 + seed, id: seed.toString(16).padStart(32, "0"),
    allocate: () => (seed * 64 + ++index).toString(16).padStart(32, "0") };
}

test("J01 · territoire variable, viable et connecté sur 120 graines", () => {
  const layouts = new Set();
  for (let index = 1; index <= 120; index++) {
    const seed = Math.imul(index, 0x9e3779b1) >>> 0;
    const domain = generateTerritory(seed);
    assert.ok(viability(domain));
    const cells = birthCells(domain.places[0], 6, domain.data.sanctuary, domain);
    assert.equal(new Set(cells).size, 6);
    assert.ok(cells.every(domain.passable));
    assert.deepEqual(openTerritory(JSON.parse(JSON.stringify(domain.data))).data, domain.data);
    layouts.add(domain.data.tiles);
  }
  assert.equal(layouts.size, 120);
  assert.deepEqual(generateTerritory(98261).data, generateTerritory(98261).data);
});

test("J01 · les candidats invalides sont rejetés dans la borne prévue", () => {
  const { data } = generateTerritory(981);
  const impassable = data.tiles.indexOf("w");
  const invalid = { ...data, locations: [impassable, ...data.locations.slice(1)] };
  assert.throws(() => openTerritory(invalid), /ne permet pas le départ/);
  let attempts = 0;
  assert.throws(() => generateTerritory(981, () => { attempts++; return invalid; }), /Aucun territoire viable/);
  assert.equal(attempts, maxAttempts);
});

test("J01 · la régénération conserve les autres fondateurs et l’apparition conserve les identités", () => {
  const options = founders(9171);
  const group = prepare(options);
  const one = regenerate(group, 2, options.allocate);
  const all = regenerate(one, null, options.allocate);
  assert.equal(new Set(group.founders.map(({ name }) => name)).size, 6);
  group.founders.forEach((former, slot) => {
    assert.equal(one.founders[slot] === former, slot !== 2);
    assert.notEqual(all.founders[slot].id, one.founders[slot].id);
  });
  const session = birth(one);
  const restored = restore(snapshot(session));
  for (const [slot, person] of restored.world.state.people.entries()) {
    assert.equal(person.id, one.founders[slot].id);
    assert.equal(person.name, one.founders[slot].name);
    assert.deepEqual(person.social.traits, one.founders[slot].traits);
    assert.deepEqual(bodySummary(person), bodySummary(restored.world.state.people[0]));
    assert.deepEqual({ ...person.resident, identity: undefined }, { ...one.founders[slot].appearance, identity: undefined });
  }
});

test("J01 · autonomie et causalité, stocks finis, relations et apprentissages", () => {
  for (const seed of [794, 44818, 778464]) {
    const session = birth(prepare(founders(seed)));
    const { world, history } = session;
    const consumed = new Set();
    const before = new Map(Object.values(world.state.resources).map(({ id, stock }) => [id, stock]));
    let waterConsumed = false;
    let waterRenewed = false;
    let foodRenewed = false;
    let last = 0;
    let restingGain = false;
    for (let tick = 0; tick < 1440; tick++) {
      const energy = world.state.people.map(({ body }) => body.energy);
      world.step();
      restingGain ||= world.state.people.some((person, slot) => person.body.energy > energy[slot]);
      for (const { id, stock, rule, type } of Object.values(world.state.resources)) {
        if (stock > before.get(id) && type === "spring") waterRenewed = true;
        if (stock > before.get(id) && type === "shrub") foodRenewed = true;
        assert.ok(stock >= 0 && stock <= rule.maxStock);
        before.set(id, stock);
      }
      for (const event of world.autonomy.events) {
        if (event.id <= last || event.type !== "outcome" || event.facts.status !== "completed") continue;
        const { effect } = event.facts;
        if (effect?.water > 0) waterConsumed = true;
        for (const [need, gain] of Object.entries(effect ?? {})) {
          if (gain > 0 && ["water", "food"].includes(need)) consumed.add(need);
        }
      }
      last = world.autonomy.nextEvent - 1;
    }
    assert.deepEqual(consumed, new Set(["water", "food"]));
    assert.ok(restingGain);
    assert.ok(waterConsumed && waterRenewed && foodRenewed);
    assert.ok(world.state.people.some((person) => Object.keys(person.memory.categories).length > 1));
    assert.ok(world.state.people.some((person) => Object.keys(person.social.relations).length > 1));
    assert.ok(history.journal().some(({ type }) => type === "social-result"));
    for (const person of world.state.people.filter(({ death }) => death)) {
      const fact = history.get(person.death.event);
      assert.equal(fact.actor, person.id);
      assert.deepEqual(fact.facts.causes, person.death.causes);
      assert.ok(Object.values(fact.facts.causes).some((loss) => loss > 0));
    }
  }
});

test("J01 · reprise à l’identique en mouvement et pendant la consommation", () => {
  const session = birth(prepare(founders(6195)));
  const tempo = { speed: 4, paused: true, remaining: 78 };
  for (let tick = 0; tick < 900; tick++) {
    session.world.step();
    const phases = session.world.state.people.map(({ intention }) => intention?.action?.phase);
    if (!phases.includes("consume") || !phases.includes("move")) continue;
    const raw = snapshot(session, tempo);
    const copy = restore(raw);
    assert.deepEqual(copy.tempo, tempo);
    assert.equal(snapshot(copy), raw);
    for (let step = 0; step < 130; step++) {
      session.world.step();
      copy.world.step();
    }
    assert.equal(snapshot(copy), snapshot(session, tempo));
    return;
  }
  assert.fail("La graine de test doit couvrir mouvement et consommation simultanés.");
});

test("J01 · sauvegardes incompatibles, terrain ou réservations altérés", () => {
  const session = birth(prepare(founders(679)));
  const raw = snapshot(session);
  const altered = (change) => {
    const data = JSON.parse(raw);
    change(data);
    return JSON.stringify(data);
  };
  assert.throws(() => restore("{"));
  assert.throws(() => restore(altered((data) => { data.schema = "microcosme.j02"; })), /ne correspond pas/);
  assert.throws(() => restore(altered((data) => { data.tempo.speed = 3; })), /Horloge/);
  assert.throws(() => restore(altered((data) => { data.territory.locations[2] = data.territory.locations[0]; })), /Territoire/);
  assert.throws(() => restore(altered((data) => { data.game.simulation.autonomy.resources["source-1"].rule.effects.water = 100; })), /ressources/);
  assert.throws(() => restore(altered((data) => { data.game.simulation.autonomy.resources["source-1"].stock = -1; })), /ressources/);
  assert.throws(() => restore(altered((data) => { data.game.simulation.autonomy.actors[0].pos = data.territory.tiles.indexOf("w"); })), /habitants/);
  assert.equal(snapshot(restore(raw)), raw);
});
