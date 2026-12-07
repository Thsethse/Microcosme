import { area, birthCells, H, inside, next, position, size, W } from "../mp03-dev/territory.mjs";
import { initialResources, neighbors, visibleCells } from "../mp05-dev/ecology.mjs";
import { cellWalkingMinutes, P01 } from "../mp05-dev/profile.mjs";
import { founderCount } from "../mp04-dev/genesis.mjs";

export { area, H, W, size };
export const maxAttempts = 24;
// Ground, clearing, forest floor, tree, rock, sanctuary, water.
const tileKinds = "gcftrow";
class InvalidTerritory extends Error {}
const traversable = "gcfo";
const basin = Object.freeze({ mode: "stock", initialStock: founderCount, maxStock: founderCount,
  renewalMinutes: 60, renewalAmount: 1 });
const maxRate = (need, activity) => Math.abs(P01.hourly[need]) *
  Math.max(...Object.values(P01.activity).map((rates) => rates[activity])) / 60;

export function randomSeed() {
  return crypto.getRandomValues(new Uint32Array(1))[0] || 1;
}

function random(seed) {
  let state = seed;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
}

const at = (x, y) => y * W + x;
const xy = (cell) => [cell % W, Math.floor(cell / W)];
const validSeed = (seed) => Number.isInteger(seed) && seed > 0 && seed <= 0xffffffff;

export function openTerritory(data) {
  if (!data || Object.keys(data).length !== 5 || data.version !== 1 || !validSeed(data.seed) ||
      !inside(data.sanctuary) || typeof data.tiles !== "string" || data.tiles.length !== size ||
      ![...data.tiles].every((tile) => tileKinds.includes(tile)) || data.tiles[data.sanctuary] !== "o" ||
      data.tiles.indexOf("o") !== data.tiles.lastIndexOf("o") || !Array.isArray(data.locations) ||
      data.locations.length !== 8 || !data.locations.every(inside) ||
      new Set([data.sanctuary, ...data.locations]).size !== 9) {
    throw new InvalidTerritory("Territoire J01 invalide.");
  }
  const { sanctuary, tiles } = data;
  const passable = (cell) => inside(cell) && traversable.includes(tiles[cell]);
  const sites = data.locations.map((cell, index) => {
    const spring = index < 2;
    return Object.freeze({ cell, id: spring ? "source-" + (index + 1) : "arbuste-" + (index - 1),
      type: spring ? "spring" : "shrub", ...(spring ? { properties: basin } : {}) });
  });
  const place = Object.freeze({ id: "sanctuaire", name: "Sanctuaire", cells: Object.freeze([sanctuary]) });
  const domain = Object.freeze({
    id: "j01-foret-des-sources", data: Object.freeze({ ...data, locations: Object.freeze([...data.locations]) }),
    W, H, size, position, next, passable, places: Object.freeze([place]),
    resources: Object.freeze([]), stockInitial: () => ({}), sites: Object.freeze(sites),
    kind: (_, cell) => !passable(cell) ? "blocked" : cell === sanctuary ? "home" : "grass",
  });
  if (!viability(domain)) throw new InvalidTerritory("Le territoire J01 ne permet pas le départ des six fondateurs.");
  return domain;
}

function distances(from, passable) {
  const values = new Int16Array(size).fill(-1);
  const queue = [from];
  values[from] = 0;
  for (let cursor = 0; cursor < queue.length; cursor++) {
    for (const cell of neighbors(queue[cursor])) {
      if (passable(cell) && values[cell] < 0) {
        values[cell] = values[queue[cursor]] + 1;
        queue.push(cell);
      }
    }
  }
  return values;
}

export function viability(domain) {
  const { data: { sanctuary, tiles }, passable, places, sites } = domain;
  const starters = birthCells(places[0], founderCount, sanctuary, domain);
  if (starters.length !== founderCount || !sites.every(({ cell }) => passable(cell))) return false;
  const connected = distances(sanctuary, passable);
  if ([...tiles].some((tile, cell) => traversable.includes(tile) && connected[cell] < 0)) return false;
  const resources = Object.values(initialResources(0, sites, passable));
  return ["water", "food"].every((need, index) => {
    const supplies = resources.filter(({ rule }) => rule.effects[need]);
    const maxLoss = maxRate(need, index);
    const cycle = Math.max(...supplies.map(({ rule }) => rule.renewalMinutes));
    // Keep an accessible opening reserve and check production over a complete refill cycle.
    const opening = supplies.filter(({ cell }) => starters.some((start) => visibleCells(start, passable).has(cell)));
    const portions = Math.ceil(cycle * maxLoss / supplies[0].rule.effects[need]);
    const initial = opening.reduce((total, { stock }) => total + stock, 0);
    const renewed = supplies.reduce((total, { rule }) => total +
      Math.floor(cycle / rule.renewalMinutes) * rule.renewalAmount * rule.effects[need], 0);
    return initial >= founderCount * portions && renewed >= founderCount * cycle * maxLoss &&
      starters.every((start) => {
        const steps = distances(start, passable);
        const sight = visibleCells(start, passable);
        return opening.some(({ cell, rule }) => sight.has(cell) && steps[cell] >= 0 &&
          ((steps[cell] * cellWalkingMinutes / P01.capacity.at(-1)) + (rule.gather ?? 0) + rule.duration) *
          maxLoss <= P01.initial[need] - P01.thresholds[0]);
      });
  });
}

function candidate(seed, roll) {
  const centerX = 12 + Math.floor(roll() * 15);
  const centerY = 8 + Math.floor(roll() * 14);
  const sanctuary = at(centerX, centerY);
  const edge = 36 + Math.floor(roll() * 7);
  const bend = roll() * Math.PI * 2;
  const phase = roll() * Math.PI * 2;
  const tiles = Array.from({ length: size }, (_, cell) => {
    const [x, y] = xy(cell);
    const radius = Math.hypot(x - centerX, y - centerY);
    const waterline = edge + 3.2 * Math.sin(y / 5 + bend) + 1.1 * Math.sin(y / 2.8 + phase);
    if (x >= waterline) return "w";
    if (radius < 4.5) return cell === sanctuary ? "o" : "c";
    const cover = Math.sin(x / 4.1 + phase) * Math.cos(y / 4.8 + bend) + roll() * 1.1;
    if (cover > .94 && roll() < .43) return "t";
    if (roll() < .032) return "r";
    if (cover > .50) return "f";
    return cover < -.39 ? "c" : "g";
  });
  const reach = distances(sanctuary, (cell) => traversable.includes(tiles[cell]));
  // Isolated pockets are stones, so every walkable cell belongs to the same basin.
  tiles.forEach((tile, cell) => {
    if (traversable.includes(tile) && reach[cell] < 0) tiles[cell] = "r";
  });

  // Alternate a spring and a bush across each clear approach. More distant
  // bushes give exploration an opportunity to reveal further food.
  const close = [[-1, -1], [1, 1], [-1, 1], [1, -1]];
  const turn = Math.floor(roll() * close.length);
  const locations = [...close.slice(turn), ...close.slice(0, turn)]
    .map(([dx, dy]) => at(centerX + dx, centerY + dy));
  const remote = [...reach.keys()].filter((cell) => reach[cell] >= 6 && reach[cell] <= 20);
  for (let index = 0; index < 4 && remote.length; index++) {
    const cell = remote.splice(Math.floor(roll() * remote.length), 1)[0];
    locations.push(cell);
  }
  return { version: 1, seed, sanctuary, tiles: tiles.join(""), locations };
}

export function generateTerritory(seed = randomSeed(), makeCandidate = candidate) {
  if (!validSeed(seed)) throw new Error("Graine de territoire invalide.");
  const roll = random(seed);
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const data = makeCandidate(seed, roll);
    try {
      return openTerritory(data);
    } catch (error) {
      if (!(error instanceof InvalidTerritory)) throw error;
    }
  }
  throw new Error(`Aucun territoire viable après ${maxAttempts} essais. Relancez une nouvelle partie.`);
}
