const assert = require("node:assert/strict");
const test = require("node:test");
const genesis = import("../preview/mp04-dev/genesis.mjs");
const territory = import("../preview/mp03-dev/territory.mjs");
const canon = import("../bio-yeux-01/resident.mjs");

const id = (n) => n.toString(16).padStart(32, "0");
const allocator = () => {
  let index = 0;
  return () => id(++index);
};

async function prepare(place = "lisiere", seed = 126) {
  const g = await genesis;
  const story = g.newStory({ id: id(90), rngState: seed });
  const a = g.manualAppearance("adult-h");
  const b = g.generatedAppearance("mp04-rejeu");
  const c = structuredClone(b);
  c.biology.face.iris.heterochromia = "none";
  c.biology.face.iris.secondary = "vert";
  c.voluntary.shaved = true;
  c.history.push({ target: "biology.face.iris", source: "Retouche de preuve" });
  story.place = place;
  story.founders[4] = { name: " Aube ", matter: "terre", appearance: a, alternate: g.manualAppearance("adult-f") };
  story.founders[3] = { name: " Aube ", matter: "bois", appearance: b, alternate: null };
  story.founders[2] = { name: " Aube ", matter: "roche", appearance: c, alternate: null };
  story.founders = g.completeEmpty(story, () => b, () => "Aube");
  return story;
}

test("C01/C03/C04 · genèse vide, trois parcours, six emplacements et canon v2 sans identité", async () => {
  const g = await genesis;
  const world = await territory;
  const { renderResident } = await canon;
  const blank = g.newStory();
  assert.equal(g.worldView(blank).people.length, 0);
  assert.deepEqual(g.worldView(blank).stock, world.stockInitial());
  assert.equal(blank.founders.length, 6);
  assert.ok(blank.founders.every((slot) => slot === null));
  for (const { id } of world.places) {
    const facts = g.placeFacts(id, g.worldView(blank));
    assert(g.usablePlace(id));
    for (const source of facts.resources) {
      assert.equal(source.stock, world.stockInitial()[source.id]);
      assert.equal(world.kind(g.worldView(blank), source.cell), source.kind);
    }
  }

  const story = await prepare();
  const saved = g.restore(JSON.stringify(story));
  assert.deepEqual(saved.story, story);
  assert.equal(saved.world, null);
  assert.equal(story.founders[4].appearance.generation, null);
  assert(story.founders[4].alternate);
  assert.equal(story.founders[2].appearance.generation.seed, story.founders[3].appearance.generation.seed);
  assert.equal(story.founders[2].appearance.biology.face.iris.secondary, "vert");
  assert.notDeepEqual(story.founders[2].appearance, story.founders[3].appearance);
  for (const { appearance } of story.founders) {
    assert(!Object.hasOwn(appearance, "identity"));
    for (const representation of ["portrait", "pawn", "thumbnail"]) {
      assert.match(renderResident(g.asResident(appearance, "draft"), { representation }), /^<svg/);
    }
  }
});

test("C04/C05 · complément protégé, refus incomplet et échec d’allocation atomique", async () => {
  const g = await genesis;
  const story = await prepare();
  const kept = story.founders[4];
  story.founders[5] = null;
  const before = JSON.stringify(story);
  assert.throws(() => g.firstBreath(story), /six fiches/);
  assert.throws(() => g.completeEmpty(story, () => { throw new Error("Génération interrompue"); }));
  assert.equal(JSON.stringify(story), before);
  story.founders = g.completeEmpty(story, () => g.manualAppearance("adult-f"));
  assert.equal(story.founders[4], kept);
  const completed = JSON.stringify(story);
  assert.throws(() => g.firstBreath({ ...story, place: "ailleurs" }), /Genèse invalide/);
  assert.throws(() => g.firstBreath(story, () => id(1)), /identité en double/i);
  let allocations = 0;
  assert.throws(() => g.firstBreath(story, () => {
    if (++allocations === 4) throw new Error("Interruption");
    return id(allocations);
  }), /Interruption/);
  assert.equal(JSON.stringify(story), completed);
  assert.equal(g.worldView(story).people.length, 0);
});

test("C02/C05/C06 · deux placements réels, viabilité, identités et événement référencé", async () => {
  const g = await genesis;
  const t = await territory;
  const { renderResident } = await canon;
  for (const place of ["lisiere", "gue"]) {
    const story = await prepare(place);
    const born = g.firstBreath(story, allocator());
    assert.equal(born.story.phase, "living");
    assert.throws(() => g.firstBreath(born.story), /déjà eu lieu/);
    const { people, stock, results } = born.world.state;
    const event = born.story.event;
    assert.deepEqual(event, { id: "premier-souffle", day: 1, hour: 8, place });
    assert.equal(new Set(people.map(({ id }) => id)).size, 6);
    assert.deepEqual(stock, t.stockInitial());
    assert.deepEqual(results, []);
    const cells = people.map(({ position }) => t.index(position));
    assert.equal(new Set(cells).size, 6);
    const walkable = Array.from({ length: t.size }, (_, i) => t.passable(i) ? undefined : { kind: "blocked" });
    assert(cells.slice(1).every((cell) => t.next(cells[0], cell, walkable) !== null));
    assert(people.every((p) => p.name === "Aube" && p.hunger === 15 && p.energy === 75 && p.food === 1 &&
      p.intention === null && Object.keys(p.memory.people).length === 0 && p.memory.journal.length === 0));
    for (const [i, p] of people.entries()) {
      assert.equal(born.story.traces[p.id], event.id);
      assert.equal(p.origin.matter, story.founders[i].matter);
      assert.deepEqual(g.asAppearance(p.resident), story.founders[i].appearance);
      for (const representation of ["portrait", "pawn", "thumbnail"]) {
        const options = { representation, instance: "comparaison" };
        const before = renderResident(g.asResident(story.founders[i].appearance, "draft"), options);
        assert.equal(renderResident(p.resident, options), before);
      }
    }
  }
});

test("E01 R/V · initiatives libres, amorces variées et reprise exacte du hasard et des traces", async (testCase) => {
  const g = await genesis;
  const observations = [];
  for (const [place, seed] of [["lisiere", 126], ["lisiere", 203], ["gue", 126], ["gue", 203]]) {
    const original = g.firstBreath(await prepare(place, seed), allocator());
    const initial = g.snapshot(original);
    const replay = g.restore(initial);
    const alteredOrigins = g.restore(initial);
    for (const person of alteredOrigins.world.state.people) person.origin.matter = "roche";
    for (let hour = 1; hour <= 72; hour++) {
      original.world.step();
      replay.world.step();
      alteredOrigins.world.step();
      assert.equal(g.snapshot(original), g.snapshot(replay));
    }
    const { people, rngState, results, stock } = original.world.state;
    assert(results.length > 0 && people.every(({ memory }) => memory.journal.length > 0));
    assert.equal(rngState, alteredOrigins.world.state.rngState);
    assert.deepEqual(results, alteredOrigins.world.state.results);
    assert.deepEqual(stock, alteredOrigins.world.state.stock);
    assert.deepEqual(people.map(({ origin, ...p }) => p), alteredOrigins.world.state.people.map(({ origin, ...p }) => p));
    const saved = g.restore(g.snapshot(original));
    assert.deepEqual(saved.story.traces, original.story.traces);
    saved.world.step();
    original.world.step();
    assert.equal(g.snapshot(saved), g.snapshot(original));
    observations.push({ place, seed, actions: [...new Set(results.map(({ task }) => task))], results: results.length });
  }
  testCase.diagnostic(JSON.stringify(observations));
});

test("C07 · états fermés, versions, références, canon et RNG invalides refusés", async () => {
  const g = await genesis;
  const story = await prepare();
  for (const mutate of [
    (s) => { s.rngState = 0; },
    (s) => { s.version = 2; },
    (s) => { s.people = []; },
    (s) => { s.founders[0].appearance.identity = { id: id(1) }; },
    (s) => { s.founders[0].matter = "fer"; },
  ]) {
    const copy = structuredClone(story);
    mutate(copy);
    assert.throws(() => g.restore(JSON.stringify(copy)));
  }
  const born = g.firstBreath(story, allocator());
  for (const mutate of [
    (s) => { s.traces[id(1)] = "absent"; },
    (s) => { s.world.people.pop(); },
    (s) => { s.world.people[0].origin.place = "gue"; },
    (s) => { s.world.people[0].position = s.world.people[1].position; },
    (s) => { s.event.hour = 7; },
    (s) => { s.world.rngState = 0; },
    (s) => { s.world.version = 2; },
  ]) {
    const copy = structuredClone(born.story);
    mutate(copy);
    assert.throws(() => g.restore(JSON.stringify(copy)));
  }
  assert.throws(() => g.restore("{inc"));
});
