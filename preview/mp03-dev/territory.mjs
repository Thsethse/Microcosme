import * as island from "../v4-i1/island-world.js";
import * as forest from "../v4-i1/forest-model.js";

const Island = island.default ?? globalThis.MicrocosmeIsland;
const Forest = forest.default ?? globalThis.ForestModel;
export const area = Forest.area;
export const id = "foret-des-sources-v4-t01";
export const { width: W, height: H } = area;
export const size = W * H;
export const inside = (i) => Number.isInteger(i) && i >= 0 && i < size;
export const position = (i) => ({ space: area.space, x: area.x + i % W, y: area.y + Math.floor(i / W) });
export function index(p) {
  if (p?.space !== area.space || !Number.isInteger(p.x) || !Number.isInteger(p.y) ||
      p.x < area.x || p.x >= area.x + W || p.y < area.y || p.y >= area.y + H) return -1;
  return (p.y - area.y) * W + p.x - area.x;
}

const at = (x, y) => index({ space: area.space, x, y });
const adjacent = (i) => [
  i % W < W - 1 ? i + 1 : -1,
  i + W < size ? i + W : -1,
  i % W > 0 ? i - 1 : -1,
  i >= W ? i - W : -1,
];

const obstacles = new Set([at(28, 23), at(61, 28), at(65, 26), at(66, 20)]);
const passage = Array.from({ length: size }, (_, i) =>
  Island.passable(position(i)) && !obstacles.has(i),
);
export const passable = (i) => inside(i) && passage[i];
export const places = [
  { id: "lisiere", name: "Lisière forestière", matter: "Terre de la lisière", cells: [at(34, 32), at(35, 33), at(36, 34)] },
  { id: "gue", name: "Rive du gué", matter: "Limon du gué", cells: [at(49, 36), at(50, 36), at(51, 36)] },
];
export const homes = new Set([at(35, 32), at(49, 35)]);
const source = (id, kind, x, y, stock) => ({ id, kind, cell: at(x, y), stock });
export const resources = [
  source("champ-village", "field", 37, 34, 40),
  source("champ-rive", "field", 51, 35, 40),
  source("champ-sol-fertile", "field", 44, 36, 24),
  source("bois-mort", "tree", 26, 28, 16),
  source("arbre-lisiere", "tree", 27, 25, 16),
];
export const witness = resources[0];
export const stockInitial = () => Object.fromEntries(resources.map((r) => [r.id, r.stock]));
const resourceAt = new Map(resources.map((r) => [r.cell, r]));

export function kind(state, i) {
  if (!passable(i)) return "blocked";
  const resource = resourceAt.get(i);
  if (resource && state.stock[resource.id] > 0) return resource.kind;
  return homes.has(i) ? "home" : "grass";
}

export function take(state, target, request) {
  const resource = resourceAt.get(target);
  const amount = Math.min(request, state.stock[resource.id]);
  state.stock[resource.id] -= amount;
  return amount;
}

// The breadth-first search uses only the actor's terrain knowledge. The engine
// checks the actual next cell before entering it and observes again after moving.
export function next(from, to, known) {
  if (!inside(from) || !inside(to) || known[to]?.kind === "blocked") return null;
  const first = new Int16Array(size).fill(-1);
  first[from] = from;
  const queue = [from];
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const current = queue[cursor];
    for (const cell of adjacent(current)) {
      if (cell < 0 || first[cell] !== -1 || known[cell]?.kind === "blocked") continue;
      first[cell] = current === from ? cell : first[current];
      if (cell === to) return first[cell];
      queue.push(cell);
    }
  }
  return null;
}

// Traverse actual connected terrain from the original MP03 starting cells.
export function birthCells(place, count, origin = null, domain = { places, passable }) {
  const { places, passable } = domain;
  if (!places.includes(place) || !place.cells.every(passable)) return [];
  const [first] = place.cells;
  const known = Array.from({ length: size }, (_, i) => passable(i) ? undefined : { kind: "blocked" });
  if (!place.cells.slice(1).every((cell) => next(first, cell, known) !== null)) return [];
  if (origin !== null && (!passable(origin) || (origin !== first && next(first, origin, known) === null))) return [];
  const cells = new Set(origin === null ? place.cells : [origin]);
  const queue = [...cells];
  for (let cursor = 0; cursor < queue.length && cells.size < count; cursor++) {
    for (const cell of adjacent(queue[cursor])) {
      if (!passable(cell) || cells.has(cell)) continue;
      cells.add(cell);
      queue.push(cell);
      if (cells.size === count) break;
    }
  }
  return [...cells].slice(0, count);
}

export function turnOrder({ people, hour, day }) {
  const ordered = [...people].sort((a, b) => a.id < b.id ? -1 : Number(a.id !== b.id));
  const offset = ((day - 1) * 24 + hour) % ordered.length;
  return ordered.slice(offset).concat(ordered.slice(0, offset));
}

export function record(state, { actor, task, target, outcome, cause, amount }) {
  const event = {
    id: state.nextEvent++, at: (state.day - 1) * 24 + state.hour,
    actor, task, target, outcome, cause, amount,
  };
  state.results.push(event);
  if (state.results.length > 120) state.results.shift();
  if (task === "remove" && outcome === "success") state.witnessEvent = event;
}
