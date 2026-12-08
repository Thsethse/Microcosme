import { neighbors } from "../mp05-dev/ecology.mjs";
export { walkingLeg } from "../mp05-dev/mobility.mjs";

// Travel estimates use the person's map and stop at its observed boundary.
export function walkable(person, start, radius = Infinity) {
  const distance = new Map([[start, 0]]);
  const queue = [start];
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const cell = queue[cursor];
    const steps = distance.get(cell) + 1;
    if (steps > radius) continue;
    for (const next of neighbors(cell)) {
      if (person.memory.terrain[next]?.kind !== "land" || distance.has(next)) continue;
      distance.set(next, steps);
      queue.push(next);
    }
  }
  return distance;
}

export function knownStep(person, goal, permit) {
  const first = new Map([[person.pos, null]]);
  const queue = [person.pos];
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const cell = queue[cursor];
    for (const next of neighbors(cell)) {
      if (!permit(next) || first.has(next) || person.memory.terrain[next]?.kind !== "land") continue;
      const direction = first.get(cell) ?? next;
      if (next === goal) return direction;
      first.set(next, direction);
      queue.push(next);
    }
  }
  return null;
}
