const assert = require("node:assert/strict");
const test = require("node:test");
const village = require("../cognition.js");

const game = import("../preview/mp03-dev/game.mjs");
const territory = import("../preview/mp03-dev/territory.mjs");
const canon = import("../bio-yeux-01/resident.mjs");

function allocator() {
  let index = 0;
  return () => (++index).toString(16).padStart(32, "0");
}

test("MP03 V01/V02/V05 · opaque IDs, equal names/seeds, canon and provenance survive restore", async () => {
  const { establish, restore, snapshot } = await game;
  const { generateAdult } = await import("../bio-yeux-01/adult-generator.mjs");
  const duplicate = establish({
    names: Array(6).fill("Alix"), seeds: Array(6).fill("Graine commune"),
    allocate: allocator(), makeResident: generateAdult,
  });
  assert.equal(new Set(duplicate.state.people.map((p) => p.id)).size, 6);
  assert.equal(new Set(duplicate.state.people.map((p) => p.resident.generation.seed)).size, 1);
  assert.equal(new Set(duplicate.state.people.map((p) => p.name)).size, 1);
  for (const p of duplicate.state.people) assert.equal(p.id, p.resident.identity.id);
  assert.equal(snapshot(restore(snapshot(duplicate))), snapshot(duplicate));

  const experiment = establish({ allocate: allocator() });
  const raw = snapshot(experiment);
  const reopened = restore(raw);
  assert.equal(snapshot(reopened), raw);
  const [manual, scars, generated, , mixed] = reopened.state.people.map((p) => p.resident);
  assert.equal(manual.generation, null);
  assert.ok(manual.voluntary.makeup.lips.enabled);
  assert.ok(scars.acquired.scars.length);
  assert.ok(generated.generation.generatorVersion);
  assert.ok(mixed.generation.generatorVersion);
  assert.equal(mixed.history.at(-1).target, "voluntary.hairstyle");
  const { renderResident } = await canon;
  const drawing = renderResident(scars, { representation: "portrait", instance: "test" });
  assert.match(drawing, /data-bio-scar/);
});

test("MP03 V03/V04 · two start sites, ford, terrain/decor separation and local learning", async () => {
  const { establish, snapshot, restore } = await game;
  const t = await territory;
  const g = establish({ allocate: allocator() });
  const cell = (x, y) => t.index({ space: "surface", x, y });
  assert.equal(new Set(g.state.people.map((p) => p.origin.place)).size, 2);
  assert.ok(g.state.people.every((p) => t.passable(p.pos)));
  assert.equal(t.kind(g.state, cell(28, 23)), "blocked"); // Named landmark.
  assert.equal(t.kind(g.state, cell(39, 32)), "grass"); // Decorative bush.
  assert.equal(t.kind(g.state, cell(48, 34)), "blocked"); // River north of the ford.
  assert.equal(t.kind(g.state, cell(49, 36)), "grass");

  // Technique only: tell the pathfinder every obstacle to verify its only usable crossing.
  const known = Object.fromEntries(Array.from({ length: t.size }, (_, i) =>
    [i, { kind: t.kind(g.state, i) }]));
  let current = cell(47, 34);
  assert.equal(t.next(current, cell(48, 34), known), null);
  const goal = cell(49, 34);
  const path = [];
  while (current !== goal && path.length < 15) {
    current = t.next(current, goal, known);
    assert.ok(t.passable(current));
    path.push(t.position(current));
  }
  assert.equal(current, goal);
  assert.ok(path.some((p) => p.y === 36));

  // Actors run freely. The only intervention is withdrawing the field after four hours.
  for (let i = 0; i < 4; i++) g.step();
  const prior = g.state.people.map((p) => p.memory.terrain[t.witness.cell]?.kind);
  assert.ok(prior.includes("field") && prior.includes(undefined));
  const amount = g.state.stock[t.witness.id];
  assert.ok(amount > 0);
  assert.equal(g.removeField(), amount);
  assert.equal(g.removeField(), 0);
  assert.equal(t.kind(g.state, t.witness.cell), "grass");
  assert.deepEqual(g.state.people.map((p) => p.memory.terrain[t.witness.cell]?.kind), prior);
  const before = snapshot(g);
  const sibling = restore(before);
  const distance = village.grid(t.W, t.H).distance;
  let moved = 0;
  let learned = 0;
  for (let i = 0; i < 24; i++) {
    const positions = g.state.people.map((p) => p.pos);
    g.step();
    sibling.step();
    for (const [j, p] of g.state.people.entries()) {
      const travel = distance(p.pos, positions[j]);
      assert.ok(t.passable(p.pos) && travel <= 1);
      moved += travel;
      learned += Number(p.memory.terrain[t.witness.cell]?.kind === "grass");
    }
  }
  assert.ok(moved && learned);
  assert.equal(snapshot(sibling), snapshot(g));
  assert.equal(g.state.witnessEvent.amount, amount);
});

test("MP03 P02/P03 · concurrent intents consume the last unit once, at commit", async () => {
  const { establish, restore, snapshot } = await game;
  const t = await territory;
  const g = establish({ allocate: allocator() });
  g.state.stock[t.witness.id] = 1;
  for (const p of g.state.people.slice(0, 2)) {
    p.pos = t.witness.cell;
    p.food = 0;
    p.hunger = 60;
  }
  g.step();
  const applicants = new Set(g.state.people.slice(0, 2).map((p) => p.id));
  const outcomes = g.state.results.filter((e) => applicants.has(e.actor) &&
    e.target === t.witness.cell && e.task === "farm");
  assert.equal(outcomes.length, 2);
  assert.deepEqual(outcomes.map((e) => [e.outcome, e.amount]), [["success", 1], ["failure", 0]]);
  assert.equal(g.state.stock[t.witness.id], 0);
  assert.equal(g.state.people.slice(0, 2).reduce((sum, p) => sum + p.food, 0), 1);
  assert.equal(snapshot(restore(snapshot(g))), snapshot(g));
});

test("MP03 V06 · rejects incomplete snapshots, unknown versions and incoherent references", async () => {
  const { establish, parseSave, snapshot } = await game;
  const g = establish({ allocate: allocator() });
  const raw = snapshot(g);
  assert.throws(() => parseSave(raw.slice(0, 300)));
  for (const corrupt of [
    (s) => { s.version++; },
    (s) => { s.people[0].resident.identity.id = s.people[1].resident.identity.id; },
    (s) => { s.people[0].position.x = 999; },
    (s) => { s.people[0].memory.people.missing = { name: "Fantôme", trust: 0, meetings: 0 }; },
    (s) => { s.stock["champ-village"] = -1; },
    (s) => { s.rngState = 0; },
  ]) {
    const s = JSON.parse(raw);
    corrupt(s);
    assert.throws(() => parseSave(JSON.stringify(s)), /Sauvegarde invalide/);
  }
  assert.equal(snapshot(g), raw);
});
