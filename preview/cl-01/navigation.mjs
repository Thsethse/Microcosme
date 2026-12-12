import { inside, W, H } from "../mp03-dev/territory.mjs";
import { neighbors, distance, visibleCells } from "../mp05-dev/ecology.mjs";
import { blockingCell, walkingLeg } from "../mp05-dev/mobility.mjs";
import { knownStep } from "../j03/routes.mjs";
import { parameters } from "./parameters.mjs";

export const directions = Object.freeze([
  ["N", 0, -1, "Nord"], ["NE", 1, -1, "Nord-est"], ["E", 1, 0, "Est"], ["SE", 1, 1, "Sud-est"],
  ["S", 0, 1, "Sud"], ["SO", -1, 1, "Sud-ouest"], ["O", -1, 0, "Ouest"], ["NO", -1, -1, "Nord-ouest"],
]);

const offset = (cell, dx, dy) => {
  const x = cell % W;
  const y = Math.floor(cell / W);
  return x + dx < 0 || x + dx >= W || y + dy < 0 || y + dy >= H ? null : cell + dx + dy * W;
};

function heading(from, to) {
  return directions.find(([, dx, dy]) => offset(from, dx, dy) === to)?.[0] ?? null;
}

export function route(from, to, passable) {
  const parents = new Map([[from, null]]);
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    if (cell === to) {
      const result = [];
      for (let step = to; step !== null; step = parents.get(step)) result.push(step);
      return result.reverse();
    }
    for (const next of neighbors(cell)) {
      if (!passable(next) || parents.has(next)) continue;
      parents.set(next, cell);
      queue.push(next);
    }
  }
  return [];
}

export function markerPath(from, destination, passable, level) {
  const { radius, gap, rangeBonus } = parameters.sign;
  const path = route(from, destination, passable);
  if (path.length < 2) return null;
  const visible = visibleCells(from, passable);
  let first = 1;
  for (let index = 1; index < path.length; index++) {
    const cell = path[index];
    if (!visible.has(cell)) continue;
    if (distance(from, cell) > distance(from, path[first])) first = index;
    if (distance(from, cell) === radius || index === path.length - 1) {
      first = index;
      break;
    }
  }
  const spacing = radius + gap + (level >= 3 ? rangeBonus : 0);
  const markers = [];
  for (let i = first; ; i = Math.min(i + spacing, path.length - 1)) {
    markers.push({ cell: path[i], heading: heading(path[i], path[i + 1]) });
    if (i === path.length - 1) break;
  }
  return { radius, spacing, markers };
}

export function markerSight(cell, passable, level) {
  if (level < 3) return visibleCells(cell, passable);
  return visibleCells(cell, passable, parameters.sign.radius + parameters.sign.visibilityBonus);
}

export function toward(person, cell) {
  return knownStep(person, cell, () => true);
}

export function directionalStep(person, heading, previous, visitCounts, level) {
  const index = directions.findIndex(([id]) => id === heading);
  if (index < 0) return null;
  const { pos, memory } = person;
  const known = (cell) => inside(cell) && memory.terrain[cell]?.kind === "land";
  const deviations = [0, -1, 1, -2, 2, -3, 3];
  const options = [];
  for (const deviation of deviations) {
    const [, dx, dy] = directions[(index + deviation + 8) % 8];
    const next = offset(pos, dx, dy);
    if (!known(next) || blockingCell(walkingLeg(pos, next), known) !== undefined) continue;
    const cost = Math.abs(deviation) * (level >= 2 ? 3 : 1) + (visitCounts[next] ?? 0) * 5 + (next === previous ? 4 : 0);
    options.push({ next, cost });
  }
  options.sort((a, b) => a.cost - b.cost);
  return options[0]?.next ?? null;
}
