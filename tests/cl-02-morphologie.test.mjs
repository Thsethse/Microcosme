import test from "node:test";
import assert from "node:assert/strict";
import { batch, derive, generate, replay } from "../preview/cl-02-morphologie/generator.mjs";
import { profiles } from "../preview/cl-02-morphologie/profiles.mjs";
import { bindState, families, limits, primitives } from "../preview/cl-02-morphologie/contract.mjs";
import { validate } from "../preview/cl-02-morphologie/validate.mjs";
import { realize } from "../preview/cl-02-morphologie/geometry.mjs";
import { catalog, properties } from "../preview/j03/knowledge.mjs";
import { natural } from "../preview/j03/rest.mjs";
import { makeResource } from "../preview/mp05-dev/ecology.mjs";
import { W } from "../preview/j01/territory.mjs";

const topology = (model, item = realize(model)) =>
  item.graphic.shapes.map(s => [s.parent, model.components[s.component].shape]);

test("R02 P01 R-G01 · des topologies, sans dimensions, couleurs, graines ou noms", () => {
  const [a, b] = batch("tree", 310);
  assert.deepEqual([a.label, b.label], ["Conifère", "Feuillu"]);
  assert.notDeepEqual(topology(a), topology(b));
  const shapes = new Set(), repeats = new Set(), depths = new Set();
  for (const profile of Object.keys(profiles)) {
    const structures = new Set();
    for (let i = 0; i < 16; i++) {
      const model = generate(profile, i);
      const item = realize(model);
      assert.equal(item.graphic.shapes.length, item.metrics.cost);
      assert.ok(item.metrics.cost <= limits.instances);
      structures.add(JSON.stringify(topology(model, item)));
      depths.add(item.metrics.depth);
      for (const c of Object.values(model.components)) {
        shapes.add(c.shape);
        for (const l of c.links) if (l.repeat) repeats.add(l.repeat.mode);
      }
    }
    assert.ok(structures.size > 1, profile);
  }
  assert.deepEqual(shapes, new Set(primitives));
  assert.deepEqual(repeats, new Set(["tiers", "linear", "radial", "scatter"]));
  assert.ok(depths.size > 1);
});

test("R03 P02 · familles et groupes réutilisés, sous-catégorie par données seules", () => {
  const models = Object.keys(families).flatMap(family => batch(family, 4));
  assert.deepEqual(new Set(models.map(m => m.family)), new Set(["tree", "shrub", "rock", "spring", "ground"]));
  assert.deepEqual(new Set(models.map(m => m.profile)), new Set(Object.keys(profiles)));
  assert.equal(profiles.ramure.components.fork, profiles.baie.components.fork);
  assert.equal(profiles.bloc.components.stone, profiles.galets.components.stone);
  for (const key of ["galets", "prairie", "corolle"]) {
    const individual = realize(generate(key, 123));
    assert.equal(individual.objective.grouped, true);
    assert.ok(individual.graphic.shapes.length > 1);
    assert.equal(individual.objective.resource, null);
  }
});

test("P03 P04 · support transformé, filiation et liberté des règles", () => {
  const model = generate("corolle", 18);
  for (const m of [model, derive(model, "h"), derive(derive(model, "x"), "w")]) {
    const { graphic } = realize(m, 38);
    const flowers = graphic.shapes.filter(s => s.component === "bloom");
    assert.ok(flowers.length > 1);
    for (const flower of flowers) assert.deepEqual(flower.anchor, graphic.shapes[flower.parent].tip);
  }
  assert.notDeepEqual(realize(model).graphic.bounds, realize(derive(model, "x")).graphic.bounds);
  for (const rule of Object.keys(model.rules)) model.rules[rule] = 0;
  assert.ok(realize(model).metrics.cost > 0);
});

test("P05 R-G07 · refus avant expansion et après projection, aucun remplacement de profil", () => {
  const invalid = (mutate, error) => {
    const model = generate("fleche", 310);
    mutate(model, model.components.trunk, model.components.trunk.links[1].repeat);
    assert.throws(() => realize(model), error);
  };
  for (const width of [-1, 0, NaN, Infinity]) invalid((m, c) => c.width = width, /largeur/);
  invalid((m, c) => c.links.push({ to: "trunk", at: 1 }), /Cycle/);
  invalid((m, c) => c.links[0].to = "missing", /manquant/);
  invalid((m, c) => c.shape = "freehand", /Forme/);
  invalid((m, c) => c.cut = 1, /Découpe/);
  invalid(m => m.dependencies.draw = "future", /incompatibles/);
  invalid(m => m.version = "morphologie\/2", /incompatibles/);
  invalid(m => m.parameters.stature.max = 0, /Distribution/);
  for (const n of [0, -1, 1.1, Infinity, limits.repeat + 1]) invalid((m, c, r) => r.count = n, /Répétition/);
  invalid((m, c, r) => r.count = limits.repeat, /Budget/);
  invalid((m, c) => {
    for (let i = 0; i < limits.depth; i++) {
      const to = "next" + i;
      c.links = [{ to, at: 1 }];
      c = m.components[to] = { ...c, links: [] };
    }
  }, /Imbrication/);
  invalid(m => {
    m.roots[0].scale = .05;
    for (const c of Object.values(m.components)) for (const l of c.links) l.scale = .05;
  }, /Géométrie/);
  assert.throws(() => batch("unknown", 1));
  assert.throws(() => generate("fleche", -1));
  assert.throws(() => replay("1.fleche.4" + "c".repeat(limits.steps + 1)));
  assert.throws(() => realize(generate("baie", 1), 0, 1.01));
  assert.throws(() => realize(generate("baie", 1), 0, .8, { scale: 0 }));
});

test("R04 R-V01–02 R-G03 · définition autonome, distributions et groupes reproductibles", () => {
  for (const key of Object.keys(profiles)) {
    const model = generate(key, 51);
    const encoded = JSON.stringify(model);
    const a = realize(model, 5, .8, { scale: .8 });
    assert.deepEqual(a, realize(JSON.parse(encoded), 5, .8, { scale: .8 }));
    assert.deepEqual(a, realize(generate(key, 51), 5, .8, { scale: .8 }));
    const b = realize(model, 6, .8, { scale: .8 });
    assert.equal(a.modelId, b.modelId);
    assert.notEqual(a.id, b.id);
    assert.deepEqual(topology(model, a), topology(model, b));
    assert.notDeepEqual(a.graphic.bounds, b.graphic.bounds);
    assert.deepEqual(realize(model, 5, 0).graphic, realize(model, 6, 0).graphic);
    for (const [k, p] of Object.entries(model.parameters)) {
      assert.ok(a.params[k] >= p.min && a.params[k] <= p.max);
    }
    const { stature, spread } = a.params;
    assert.ok(Math.abs((stature - 1) / .12 - (spread - 1) / .1) < .00002);
    assert.equal(JSON.stringify(model), encoded);
  }
});

test("R-V03 R-I06 · déclinaisons successives, palette indépendante, référence retrouvable", () => {
  const originals = batch("tree", 310);
  const before = JSON.stringify(originals);
  for (const original of originals) {
    const wide = derive(original, "w");
    const dense = derive(wide, "d");
    const recolored = derive(dense, "c");
    assert.ok(realize(wide).objective.world.width > realize(original).objective.world.width);
    assert.ok(validate(dense).cost > validate(wide).cost);
    assert.notDeepEqual(recolored.palette, dense.palette);
    assert.equal(recolored.parent, dense.id);
    const a = realize(dense, 12), b = realize(recolored, 12);
    assert.deepEqual(a.graphic.shapes, b.graphic.shapes);
    assert.deepEqual(a.objective, b.objective);
    assert.deepEqual(replay(recolored.id), recolored);
  }
  assert.equal(JSON.stringify(originals), before);
});

test("R06 R-V04–06 · réalité compatible avec ressources, faits typés et repos, sans acquisition", () => {
  for (const family of ["spring", "shrub"]) {
    const [model] = batch(family, 7);
    const item = realize(model);
    const { objective: o, characteristics } = item;
    assert.equal(o.passable, true);
    const site = { id: item.id, type: o.type, cell: W, properties: o.properties };
    const source = makeResource(site, 0, () => o.passable);
    assert.equal(source.stock, o.resource.capacity);
    assert.equal(source.nextRenewal, 1440);
    const facts = catalog({}, site, { resources: { [item.id]: source } });
    for (const entry of characteristics) {
      assert.equal(properties[entry.property].category, entry.category);
      assert.ok(!("status" in entry));
      if (entry.access === "experience") assert.equal(facts[entry.property], entry.value);
    }
    assert.ok(!("knowledge" in item) && !("usage" in item));
    assert.ok(o.footprint.diameter < o.world.width && o.coverage.span > 0 && o.coverage.span <= o.world.width);
    assert.notEqual(item.graphic.bounds.width, o.world.width);
    model.traits.resource.edible = !o.resource.edible;
    assert.throws(() => validate(model), /Ressource/);
  }
  const tree = generate("ramure", 51);
  const tile = realize(tree).objective.tile;
  assert.equal(natural({ data: { tiles: "g" + tile } }, 0), 14);
  tree.traits.passable = true;
  assert.throws(() => validate(tree), /accès/);
  const ground = generate("humus", 21);
  ground.traits.tile = "f";
  assert.equal(natural({ data: { tiles: realize(ground).objective.tile + "g" } }, 0), 14);
  ground.traits.resource = { capacity: 1 };
  assert.throws(() => validate(ground), /Ressource/);
});

test("R-V07 · l’état courant reste fourni par la simulation, même après épuisement", () => {
  const model = generate("vasque", 42);
  const item = realize(model, 7);
  const state = { individualId: item.id, modelId: model.id, stock: 0, accessible: false };
  const attached = bindState(realize(replay(model.id), 7), state);
  assert.equal(attached.state, state);
  assert.equal(attached.state.stock, 0);
  assert.equal(attached.individual.id, item.id);
  assert.throws(() => bindState(realize(model, 8), state), /référence/);
});
