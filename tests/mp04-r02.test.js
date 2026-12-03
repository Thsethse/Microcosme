const assert = require("node:assert/strict");
const test = require("node:test");
const r02 = import("../preview/mp04-r02-dev/genesis.mjs");
const r01 = import("../preview/mp04-dev/genesis.mjs");
const modelage = import("../preview/mp04-r02-dev/modelage.mjs");
const territory = import("../preview/mp03-dev/territory.mjs");
const resident = import("../bio-yeux-01/resident.mjs");

const identity = (n) => n.toString(16).padStart(32, "0");
const allocator = () => { let n = 0; return () => identity(++n); };
async function ready(id = 100) {
  const g = await r02;
  const story = g.newStory({ id: identity(id), rngState: 126 });
  story.founders = story.founders.map((_, i) => ({
    ...g.emptyFounder, name: "Aube", matter: ["terre", "bois", "roche"][i % 3],
    appearance: g.manualAppearance(i % 2 ? "adult-f" : "adult-h"), ready: true,
  }));
  return story;
}

test("C10–C12/C14 · états, contrainte H/F, recomposition et annulation persistante", async () => {
  const g = await r02;
  const gen = await modelage;
  const original = { ...g.emptyFounder, name: "Aube", matter: "bois" };
  assert.equal(g.platformState(null), "empty");
  assert.equal(g.platformState(original), "matter");
  const random = new Set();
  for (let i = 0; i < 16; i++) {
    for (const body of ["adult-h", "adult-f"]) {
      const current = gen.drawAdult(body, "r02-" + i);
      assert.equal(current.biology.body, body);
      const replay = (await r01).generatedAppearance(current.generation.seed);
      assert.deepEqual(replay, current);
    }
    random.add(gen.drawAdult("random", "r02-" + i).biology.body);
  }
  assert.equal(random.size, 2);
  const initial = gen.generatedFounder({ ...original, mode: "adult-f" }, null, "selection");
  const made = { ...initial, ready: true, edited: true };
  for (const family of Object.keys(gen.families)) {
    const changed = gen.generatedFounder(made, family, "other");
    assert.equal(changed.appearance.biology.body, "adult-f");
    assert.equal(changed.name, made.name);
    assert.equal(changed.matter, made.matter);
    assert.deepEqual(changed.appearance.generation, made.appearance.generation);
    assert.match(changed.appearance.history.at(-1).source, /graine/);
    if (family !== "hair") assert.deepEqual(changed.appearance.voluntary.hairstyle, made.appearance.voluntary.hairstyle);
    if (family !== "body") assert.deepEqual(changed.appearance.biology.structure, made.appearance.biology.structure);
    if (family !== "pigment") assert.deepEqual(changed.appearance.biology.skin, made.appearance.biology.skin);
    const story = g.newStory();
    story.founders[0] = changed;
    const loaded = g.restore(JSON.stringify(story));
    assert.deepEqual(loaded.story, story);
    const undone = gen.undoGeneration(loaded.story.founders[0]);
    assert.deepEqual(undone, { ...made, undo: null });
    assert.equal(g.platformState(changed), "modelage");
    assert.equal(g.platformState(undone), "ready");
  }
});

test("C01/C05/C06/C16/C17/C18 · rituel sans naissance, placement effectif sur les deux lieux", async () => {
  const g = await r02;
  const t = await territory;
  const { renderResident } = await resident;
  const draft = await ready();
  assert.throws(() => g.finishRitual(g.newStory()), /six fondateurs/);
  assert.throws(() => g.incarnate(draft), /rituel/);
  const transition = g.finishRitual(draft);
  assert.equal(transition.story.stage, "terrestrial");
  assert.equal(g.worldView(transition.story).people.length, 0);
  assert.throws(() => g.incarnate(transition.story), /point/);
  for (const place of ["lisiere", "gue"]) {
    const available = g.candidatePoints(place);
    assert(available.length > 1);
    const anchor = available.at(-1);
    const story = { ...transition.story, place, anchor };
    const cells = g.incarnationCells(place, anchor);
    assert.equal(cells[0], anchor);
    assert.equal(new Set(cells).size, 6);
    assert(cells.every(t.passable));
    assert.throws(() => g.incarnate({ ...story, anchor: -1 }), /genèse/);
    assert.throws(() => g.incarnate(story, () => identity(1)), /double/);
    const born = g.incarnate(story, allocator());
    assert.throws(() => g.incarnate(born.story));
    assert.deepEqual(born.world.state.people.map(({ position }) => t.index(position)), cells);
    for (const [i, person] of born.world.state.people.entries()) {
      const representation = { representation: "pawn", instance: "fidele" };
      assert.equal(renderResident(person.resident, representation),
        renderResident(g.asResident(draft.founders[i].appearance, "draft"), representation));
      assert.equal(born.story.traces[person.id], born.story.event.id);
      assert.equal(person.intention, null);
    }
    born.world.step();
    assert(born.world.state.people.every(({ intention }) => intention));
    const replay = g.restore(g.snapshot(born));
    replay.world.step();
    born.world.step();
    assert.equal(g.snapshot(replay), g.snapshot(born));
  }
});

test("C07/C18 · adaptation explicite d’une genèse R01 et reprise exacte d’un monde R01", async () => {
  const g = await r02;
  const old = await r01;
  const draft = old.newStory();
  draft.place = "gue";
  draft.founders = old.completeEmpty(draft, () => old.manualAppearance("adult-h"), () => "Aube");
  const raw = JSON.stringify(draft);
  const imported = g.importStory(raw);
  assert.equal(imported.story.id, draft.id);
  assert.equal(imported.story.stage, "sanctuary");
  assert(imported.story.founders.every((f) => !f.ready));
  assert.deepEqual(imported.story.founders.map(({ name, matter, appearance, alternate }) =>
    ({ name, matter, appearance, alternate })), draft.founders);
  const living = old.firstBreath(draft, allocator());
  living.world.step();
  const before = old.snapshot(living);
  const loaded = g.importStory(before);
  assert.equal(g.snapshot(loaded), before);
  assert.throws(() => g.incarnate(loaded.story));
  assert.equal(JSON.stringify(draft), raw);
  const malicious = await ready();
  malicious.founders[0].undo = { ...malicious.founders[0], edited: true };
  assert.throws(() => g.restore(JSON.stringify(malicious)), /Annulation/);
});
