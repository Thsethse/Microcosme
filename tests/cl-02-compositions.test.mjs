import test from "node:test";
import assert from "node:assert/strict";
import { replay } from "../preview/cl-02-morphologie/generator.mjs";
import { realize } from "../preview/cl-02-morphologie/geometry.mjs";
import { profiles } from "../preview/cl-02-morphologie/profiles.mjs";
import { validate } from "../preview/cl-02-morphologie/validate.mjs";
import { W, generateTerritory, viability } from "../preview/j01/territory.mjs";
import { renew, neighbors } from "../preview/mp05-dev/ecology.mjs";
import { define, decode, expand, groups, limits, modes } from "../preview/cl-02-compositions/contract.mjs";
import { compose } from "../preview/cl-02-compositions/generator.mjs";
import { at, distance, radius, validateInitial, validateSpatial } from "../preview/cl-02-compositions/spatial.mjs";
import { initialize, inspect, cover } from "../preview/cl-02-compositions/properties.mjs";

function example(kind, seed = 310, params) {
  const built = compose(define(kind, seed, params));
  const state = initialize(built);
  return { ...inspect(built.plan, state), state };
}
const positions = v => v.items.map(i => [i.cell, i.profile]);
const trees = v => v.items.filter(i => i.individual.objective.type === "tree");

test("L02 T01–03 · grammaire L01, groupes, références, contexte et état indépendants", () => {
  const before = JSON.stringify({ profiles, groups });
  const a = example("forest"), b = example("clearing");
  const grouped = v => v.items.filter(i => i.group);
  assert.deepEqual(grouped(a).map(i => i.profile), ["baie", "corolle", "prairie"]);
  assert.deepEqual(a.plan.definition.members, b.plan.definition.members);
  const x = grouped(a)[0], y = grouped(b)[0];
  assert.notEqual(x, y);
  a.state.resources[x.id].stock = 0;
  assert.equal(b.state.resources[y.id].stock, 12);
  for (const { individual: item, model } of [x, trees(a)[0], b.items[0]]) {
    assert.equal(validate(model).cost, item.graphic.shapes.length);
    assert.deepEqual(model, replay(model.id));
    assert.deepEqual(item, realize(model, item.seed, item.amplitude, item.context));
  }
  assert.equal(JSON.stringify({ profiles, groups }), before);
  const def = b.plan.definition;
  const replayed = compose(decode(def.ref));
  assert.deepEqual(b.plan, replayed.plan);
  assert.deepEqual(b.facts, inspect(replayed.plan, initialize(replayed)).facts);
  for (const key of ["context", "dependencies", "version", "members", "params", "seed"])
    assert.throws(() => compose({ ...def, [key]: null }), /incompatibles/);
  assert.throws(() => decode("C2" + def.ref.slice(2)), /incompatible/);
  assert.throws(() => inspect(b.plan, a.state), /autre lieu/);
});

test("L02 T04–07, T09 · deux identités et variantes, tirages et accès réels J01", () => {
  const signatures = new Set();
  for (const seed of [0, 1, 2, 310, 311, 312, 0xffffffff]) {
    const forest = example("forest", seed), clearing = example("clearing", seed);
    assert.ok(forest.facts.trees > clearing.facts.trees && forest.facts.canopy > clearing.facts.canopy);
    assert.equal(forest.facts.features.length, 0);
    assert.equal(clearing.facts.features[0].feature, "source");
    for (const v of [forest, clearing]) {
      const { site, definition: def } = v.plan;
      signatures.add(JSON.stringify(positions(v)));
      const treeList = trees(v);
      assert.ok(Math.abs((v.facts.counts.fleche ?? 0) - treeList.length * def.params.conifers / 100) < 1);
      const blocked = new Set(treeList.map(i => i.cell));
      const seen = new Set([v.space.route[0]]);
      for (const cell of seen) for (const n of neighbors(cell))
        if (n % W < site.width && n < site.height * W && !blocked.has(n)) seen.add(n);
      assert.deepEqual(seen, v.space.reached);
      assert.ok(v.space.route.every(c => seen.has(c)));
      assert.ok(v.facts.features.every(i => seen.has(i.cell)));
      assert.ok(site.cells.filter(p => p.radial < def.rules.opening).every(p => seen.has(p.cell)));
      assert.equal(seen.size + treeList.length, v.facts.area);
      assert.equal(v.facts.requested, v.facts.count);
      assert.ok(v.facts.canopy <= v.facts.coverage && v.facts.coverage <= 1);
      for (const [i, a] of v.items.entries()) for (const b of v.items.slice(i + 1))
        assert.ok(Math.hypot(a.x + a.dx - b.x - b.dx, a.y + a.dy - b.y - b.dy) >= radius(a) + radius(b) - 1e-8);
    }
  }
  assert.equal(signatures.size, 14);
  assert.equal(viability(generateTerritory(7)), true);
});

test("L02 T05–06 · réglages, superpositions, singularité et distance de groupe", () => {
  const signatures = modes.map(mode => JSON.stringify(positions(example("forest", 17, { mode }))));
  assert.equal(new Set(signatures).size, modes.length);
  const thin = example("forest", 17, { density: 75, conifers: 0 });
  const dense = example("forest", 17, { density: 140, spacing: 30, conifers: 100, rock: true, group: "stones" });
  assert.ok(dense.facts.trees > thin.facts.trees && dense.facts.relaxed > 0);
  assert.equal(dense.facts.counts.fleche, dense.facts.trees);
  assert.equal(thin.facts.counts.ramure, thin.facts.trees);
  assert.equal(dense.facts.features[0].feature, "monolithe");
  const g = dense.items.filter(i => i.group);
  assert.ok(distance(g[0], g[2]) >= 1.5 && distance(g[0], g[2]) <= 3);
  assert.ok(trees(dense).some(a => trees(dense).some(b => a !== b &&
    distance(a,b) < (a.individual.objective.coverage.span + b.individual.objective.coverage.span) / 2)));
  assert.throws(() => validateInitial({ ...dense.plan, items: dense.items.filter(i => i !== g[1]) }), /Groupe/);
  assert.throws(() => validateSpatial(dense.plan, [{ ...g[0], x: -1 }]), /Emprise/);
  assert.throws(() => validateSpatial(dense.plan, [g[0], { ...g[0], id: "autre" }]), /Emprise/);
});

test("L02 T07–08 · rejet borné et motivé, aucun faux passage ni accès diagonal", () => {
  assert.throws(() => define("forest", 1, { width: 3 }), /Surface/);
  assert.throws(() => define("forest", 1, { passage: 12 }), /Passage/);
  assert.throws(() => example("forest", 1, { width: 24, height: 14, density: 160 }), /Densité excessive/);
  assert.throws(() => example("forest", 3, { width: 10, height: 14, density: 160, passage: 10, rock: true, group: "stones" }),
    new RegExp("Après " + limits.attempts + " essais"));
  const group = (...members) => ({ a: { version: 1, members } });
  assert.throws(() => expand("a", group({ group: "a" })), /Cycle/);
  assert.throws(() => expand("a", group({ profile: "baie" }, { profile: "bloc", min: 5, max: 1 })), /contradictoires/);
  assert.throws(() => expand("a", group({ group: "absent" })), /incompatible/);
  const v = example("forest", 1, { passage: 1 });
  const obstacle = (x, y) => ({ ...trees(v)[0], id: x + "-" + y, x, y, cell: at(x, y) });
  assert.throws(() => validateSpatial(v.plan, [obstacle(0, v.space.route[0] / W)]), /passage/);
  assert.throws(() => validateSpatial(v.plan, [obstacle(0, 1), obstacle(1, 0)]), /Poche/);
  const without = example("clearing").plan;
  without.items = without.items.filter(i => !i.feature);
  assert.throws(() => validateInitial(without), /Source/);
});

test("L02 T10 · progression mesurée sur les cinq bandes, contraintes continues", () => {
  const rows = Array.from({ length: 16 }, (_, seed) => example("edge", seed).facts.local);
  for (const name of ["density", "conifers", "canopy"]) {
    const means = rows[0].map((_, i) => rows.reduce((sum, r) => sum + r[i][name], 0) / rows.length);
    assert.ok(means[0] > means[2] && means[2] > means[4], name + " " + means);
  }
  for (const row of rows) assert.ok(row.every(b => b.actualTrees === b.trees));
});

test("L02 T11–13 · union, état réel, disparition durable et régénération historique seule", () => {
  const disc = { x: 0, y: 0, individual: { objective: { coverage: { span: 1 } } } };
  // Cordes de 4, 6, 8, 8, 8, 8, 6 et 4 points. Deux disques confondus.
  assert.deepEqual(cover({ width: 2, height: 1 }, [disc, disc]), [52 / 64, 0]);
  const v = example("clearing"), { plan, state } = v;
  const original = JSON.stringify(plan.definition);
  const spring = v.items.find(i => i.feature === "source");
  const first = trees(v)[0];
  state.instances[first.id].present = false;
  const changed = inspect(plan, state);
  assert.equal(changed.facts.trees, v.facts.trees - 1);
  assert.equal(changed.facts.passable, v.facts.passable + 1);
  assert.ok(changed.facts.canopy < v.facts.canopy);
  assert.deepEqual(inspect(plan, state).facts, changed.facts);
  for (const i of v.items) state.instances[i.id].present = i === spring;
  const water = state.resources[spring.id];
  water.stock = 0;
  const check = () => inspect(plan, state).facts;
  assert.deepEqual(check().stocks, { water: 0, food: 0 });
  assert.deepEqual(check().extent, [1, 1]);
  assert.equal(check().passable, 198);
  assert.equal(check().density, .005051);
  assert.equal(check().trees, 0);
  assert.equal(water.nextRenewal, 1440);
  renew(state.resources, 1439);
  assert.equal(check().stocks.water, 0);
  renew(state.resources, 1440);
  assert.equal(check().stocks.water, 1);
  assert.equal(check().trees, 0);
  state.instances[spring.id].present = false;
  assert.deepEqual(check().features, []);
  assert.equal(check().coverage, 0);
  assert.equal(JSON.stringify(plan.definition), original);
  assert.deepEqual(Object.keys(state), ["ref", "instances", "resources"]);
});
