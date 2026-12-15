import { bindState, requireValid, round } from "../cl-02-morphologie/contract.mjs";
import { makeResource, neighbors } from "../mp05-dev/ecology.mjs";
import { catalog } from "../j03/knowledge.mjs";
import { natural } from "../j03/rest.mjs";
import { distance, validateSpatial } from "./spatial.mjs";

// Cette initialisation explicite n'est jamais appelée par la lecture ou le dessin.
export function initialize({ plan, space }) {
  const state = { ref: plan.definition.ref, instances: {}, resources: {} };
  for (const { id, cell, individual } of plan.items) {
    const { type, resource, properties } = individual.objective;
    state.instances[id] = { individualId: individual.id, modelId: individual.modelId, present: true };
    if (resource) state.resources[id] = makeResource({ id, type, cell, properties }, 0, c => space.reached.has(c));
  }
  return state;
}

export function remaining(plan, state) {
  requireValid(state.ref === plan.definition.ref, "État d’un autre lieu.");
  return plan.items.filter(({ individual, id }) => {
    const binding = bindState(individual, state.instances[id]);
    requireValid(typeof binding.state.present === "boolean", "Présence indéterminée.");
    return binding.state.present;
  });
}

// Estimation en plan par disques de diamètre span L01. Union échantillonnée
// aux centres des sous-cases, bornée à la fenêtre et indépendante du Canvas.
const resolution = 8;
export function cover(site, items) {
  const width = site.width * resolution, height = site.height * resolution;
  const mask = new Uint8Array(width * height);
  for (const { x, y, dx = 0, dy = 0, individual } of items) {
    const r = individual.objective.coverage.span / 2 * resolution;
    const cx = (x + dx + .5) * resolution, cy = (y + dy + .5) * resolution;
    for (let j = Math.max(0, Math.floor(cy - r)); j < Math.min(cy + r, height); j++)
      for (let i = Math.max(0, Math.floor(cx - r)); i < Math.min(cx + r, width); i++)
        if ((i + .5 - cx) ** 2 + (j + .5 - cy) ** 2 <= r ** 2) mask[j * width + i] = 1;
  }
  const columns = Array(site.width).fill(0);
  mask.forEach((value, i) => { columns[Math.floor(i % width / resolution)] += value / resolution ** 2; });
  return columns;
}

export function properties(plan, state, items, space) {
  const { site, bands, requested, relaxed } = plan;
  const domain = { data: { tiles: space.tiles } };
  const trees = items.filter(i => i.individual.objective.type === "tree");
  const area = site.width * site.height;
  const extent = axis => {
    if (!items.length) return 0;
    const values = items.map(i => i[axis]);
    return Math.max(...values) - Math.min(...values) + 1;
  };
  const counts = {}, stocks = { water: 0, food: 0 }, features = [];
  let protection = 0;
  for (const { id, cell, profile, feature, individual: { objective: o } } of items) {
    counts[profile] = (counts[profile] ?? 0) + 1;
    protection += Number(o.protection > 0);
    if (o.resource) {
      const current = state.resources[id];
      requireValid(current?.cell === cell && current.type === o.type && Number.isInteger(current.stock) &&
        current.stock >= 0, "Ressource réelle manquante ou incompatible.");
      stocks[o.resource.kind] += current.stock;
    }
    if (feature) features.push({ id, feature, cell, facts: catalog(domain, { id, type: o.type, cell }, state),
      accessible: o.passable ? space.reached.has(cell) : neighbors(cell).some(c => space.reached.has(c)) });
  }
  const sum = columns => columns.reduce((a, b) => a + b, 0);
  const canopy = cover(site, trees);
  const local = bands.map(b => {
    const within = v => v.x >= b.left && v.x < b.right;
    const woody = trees.filter(within), count = items.filter(within).length;
    return { ...b, count, actualTrees: woody.length, density: round(count / b.area),
      conifers: woody.length ? round(woody.filter(i => i.profile === "fleche").length / woody.length) : null,
      canopy: round(sum(canopy.slice(b.left, b.right)) / b.area) };
  });
  const gaps = trees.flatMap((t, i) => trees.slice(i + 1).map(u => distance(t, u)));
  return { area, extent: [extent("x"), extent("y")], count: items.length, density: round(items.length / area),
    trees: trees.length, counts, stocks, features, protection, passable: space.reached.size,
    opening: space.route.length, canopy: round(sum(canopy) / area), coverage: round(sum(cover(site, items)) / area),
    restRange: [...new Set([...space.reached].map(c => natural(domain, c)))].sort((a, b) => a - b),
    spacing: gaps.length ? round(Math.min(...gaps)) : null, requested, relaxed, local };
}

export function inspect(plan, state) {
  const items = remaining(plan, state);
  const space = validateSpatial(plan, items);
  return { plan, items, space, facts: properties(plan, state, items, space) };
}
