import * as territory from "../mp03-dev/territory.mjs";
import { cellWalkingMinutes, P01 } from "./profile.mjs";

const { area, index, inside, passable, position, size, W } = territory;
const cell = (x, y) => index({ space: area.space, x, y });
const feature = (id, type, x, y) => Object.freeze({ id, type, cell: cell(x, y) });

export const resources = Object.freeze([
  feature("source-lisiere", "spring", 36, 32),
  feature("source-gue", "spring", 50, 36),
  feature("arbuste-lisiere-1", "shrub", 34, 33),
  feature("arbuste-lisiere-2", "shrub", 38, 35),
  feature("arbuste-sentier-1", "shrub", 43, 35),
  feature("arbuste-sentier-2", "shrub", 47, 36),
  feature("arbuste-gue-1", "shrub", 51, 36),
  feature("arbuste-gue-2", "shrub", 53, 34),
]);

export const neighbors = (i) => [
  i % W < W - 1 ? i + 1 : -1,
  i + W < size ? i + W : -1,
  i % W > 0 ? i - 1 : -1,
  i >= W ? i - W : -1,
].filter(inside);
export const distance = (a, b) => Math.abs(a % W - b % W) + Math.abs(Math.floor(a / W) - Math.floor(b / W));

export function makeResource({ id, type, cell: at, properties = {} }, now, passage = passable) {
  const rule = { ...P01.resources[type], ...properties };
  if (!passage(at) || !P01.resources[type]) throw new Error("Ressource initiale incompatible avec le terrain.");
  return { id, type, cell: at, rule, stock: rule.initialStock ?? null, reservations: {},
    nextRenewal: rule.renewalMinutes ? now + rule.renewalMinutes : null };
}

export const initialResources = (now, sites = resources, passage = passable) =>
  Object.fromEntries(sites.map((source) => [source.id, makeResource(source, now, passage)]));

export function renew(resources, at, observe, replenish) {
  for (const source of Object.values(resources)) {
    if (source.nextRenewal === null || source.nextRenewal > at) continue;
    const { renewalMinutes, renewalAmount, maxStock } = source.rule;
    const cycles = 1 + Math.floor((at - source.nextRenewal) / renewalMinutes);
    const previous = source.stock;
    if (replenish) replenish(source, cycles);
    else source.stock = Math.min(maxStock, source.stock + cycles * renewalAmount);
    if (previous === 0 && source.stock > 0) observe?.(source, at);
    source.nextRenewal += cycles * renewalMinutes;
  }
}

export const available = (source) => source.stock === null || source.stock > Object.keys(source.reservations).length;
export const canReach = (source, at, passage = passable) => source && source.cell === at && passage(at);
export const groundAt = (at, passage = passable) => passage(at) ? { id: "sol:" + at, type: "ground", cell: at,
  rule: P01.resources.ground } : null;

const radius = P01.sightWalkingMinutes / cellWalkingMinutes;
const raySets = new Map();

function sightRays(range) {
  if (raySets.has(range)) return raySets.get(range);
  const rays = [];
  for (let dy = -range; dy <= range; dy++) {
    for (let dx = -range; dx <= range; dx++) {
      if (Math.abs(dx) + Math.abs(dy) > range) continue;
      // Conservative supercover: both sides of a crossed corner can occlude it.
      const cells = [];
      let x = 0, y = 0;
      while (x !== dx || y !== dy) {
        const across = (1 + 2 * Math.abs(x)) * Math.abs(dy);
        const down = (1 + 2 * Math.abs(y)) * Math.abs(dx);
        if (across === down) {
          cells.push([x + Math.sign(dx), y], [x, y + Math.sign(dy)]);
        }
        if (across <= down) x += Math.sign(dx);
        if (across >= down) y += Math.sign(dy);
        if (x !== dx || y !== dy) cells.push([x, y]);
      }
      rays.push({ dx, dy, cells });
    }
  }
  raySets.set(range, rays);
  return rays;
}

const views = new WeakMap();

// The underlying territory is immutable. Cache line of sight by grid cell,
// without giving any actor access to terrain outside their own observations.
export function visibleCells(from, passage = passable, range = radius) {
  let cache = views.get(passage);
  if (!cache) {
    cache = new Map();
    views.set(passage, cache);
  }
  const key = range * size + from;
  if (cache.has(key)) return cache.get(key);
  const { x, y } = position(from);
  const visible = new Set();
  for (const ray of sightRays(range)) {
    const at = cell(x + ray.dx, y + ray.dy);
    if (inside(at) && ray.cells.every(([dx, dy]) => passage(cell(x + dx, y + dy)))) visible.add(at);
  }
  cache.set(key, visible);
  return visible;
}
