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

const j01 = Object.freeze({ version: 1, name: "J01", count: 8, distribution: false });
const j02 = Object.freeze({ version: 2, name: "J02", count: 4, distribution: true,
  shrub: Object.freeze({ initialStock: 12, maxStock: 12, renewalAmount: 2 }) });

const guidanceProfile = (parameters, guidance) => ({ ...j02, version: 3, name: "J03",
  ...guidance?.territory, guidance: parameters });

export const openGuidedTerritory = (data, mechanics, guidance, parameters) =>
  open(data, guidanceProfile(parameters, guidance), mechanics, guidance);
export const generateGuidedTerritory = (seed, mechanics, guidance, parameters, makeCandidate = candidate) =>
  generate(seed, makeCandidate, guidanceProfile(parameters, guidance), mechanics, guidance);

export const openTerritory = (data) => open(data, j01);
export const openDivineTerritory = (data, mechanics) => open(data, j02, mechanics);

function open(data, profile, mechanics, guidance) {
  if (!data || Object.keys(data).length !== 5 || data.version !== profile.version || !validSeed(data.seed) ||
      !inside(data.sanctuary) || typeof data.tiles !== "string" || data.tiles.length !== size ||
      ![...data.tiles].every((tile) => tileKinds.includes(tile)) || data.tiles[data.sanctuary] !== "o" ||
      data.tiles.indexOf("o") !== data.tiles.lastIndexOf("o") || !Array.isArray(data.locations) ||
      data.locations.length !== profile.count + (guidance ? 2 : 0) || !data.locations.every(inside) ||
      new Set([data.sanctuary, ...data.locations]).size !== data.locations.length + 1) {
    throw new InvalidTerritory(`Territoire ${profile.name} invalide.`);
  }
  const { sanctuary, tiles } = data;
  const passable = (cell) => inside(cell) && traversable.includes(tiles[cell]);
  const springs = profile.springs ?? 2;
  const sites = data.locations.slice(0, profile.count).map((cell, index) => {
    const spring = index < springs;
    return Object.freeze({ cell, id: spring ? "source-" + (index + 1) : "arbuste-" + (index - springs + 1),
      type: spring ? "spring" : "shrub", properties: guidance ? Object.freeze({ ...(spring ? basin : profile.shrub),
        renewalMinutes: profile.guidance.production.minutes, renewalAmount: profile.guidance.production.natural }) :
        spring ? basin : profile.shrub });
  });
  const trees = guidance && Object.freeze(data.locations.slice(profile.count).map((cell, index) =>
    Object.freeze({ id: "arbre-" + (index + 1), type: "tree", cell })));
  const place = Object.freeze({ id: "sanctuaire", name: "Sanctuaire", cells: Object.freeze([sanctuary]) });
  const domain = Object.freeze({
    id: profile.name.toLowerCase() + "-foret-des-sources", data: Object.freeze({ ...data, locations: Object.freeze([...data.locations]) }),
    W, H, size, position, next, passable, ...(mechanics ? { mechanics } : {}), places: Object.freeze([place]),
    ...(guidance ? { guidance, trees, production: profile.guidance.production,
      openingRadius: profile.guidance.openingRadius } : {}),
    resources: Object.freeze([]), stockInitial: () => ({}), sites: Object.freeze(sites),
    kind: (_, cell) => !passable(cell) ? "blocked" : cell === sanctuary ? "home" : "grass",
  });
  if (!viability(domain)) throw new InvalidTerritory(`Le territoire ${profile.name} ne permet pas le départ des six fondateurs.`);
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
  if (domain.trees && !domain.trees.every(({ cell }) => tiles[cell] === "t" &&
      neighbors(cell).some((near) => connected[near] >= 0 && visibleCells(near, passable).has(cell)))) return false;
  const resources = Object.values(initialResources(0, sites, passable));
  const starterDistances = domain.guidance && starters.map((start) => distances(start, passable));
  return ["water", "food"].every((need, index) => {
    const supplies = resources.filter(({ rule }) => rule.effects[need]);
    const maxLoss = maxRate(need, index);
    // R02 checks access to the initial reserve here. Daily output no longer covers
    // the former steady-state threshold. Survival is measured in the trajectories.
    if (domain.guidance) {
      return supplies.some(({ cell, rule, stock }) => connected[cell] <= domain.openingRadius && stock >= founderCount &&
        starterDistances.every((from) => (from[cell] * cellWalkingMinutes / P01.capacity.at(-1) +
          (rule.gather ?? 0) + rule.duration) * maxLoss <= P01.initial[need] - P01.thresholds[0]));
    }
    const cycle = Math.max(...supplies.map(({ rule }) => rule.renewalMinutes));
    const opening = supplies.filter(({ cell }) => starters.some((start) => visibleCells(start, passable).has(cell)));
    const portions = Math.ceil(cycle * maxLoss / supplies[0].rule.effects[need]);
    const initial = opening.reduce((total, { stock }) => total + stock, 0);
    const renewed = supplies.reduce((total, { rule }) => total +
      Math.floor(cycle / rule.renewalMinutes) * rule.renewalAmount * rule.effects[need], 0);
    const required = founderCount * cycle * maxLoss;
    const openingMargin = initial >= founderCount * portions;
    const j02Food = domain.data.version === j02.version && need === "food";
    const production = j02Food ? renewed + supplies[0].rule.renewalAmount * supplies[0].rule.effects.food : renewed;
    return openingMargin && production >= required &&
      starters.every((start) => {
        const steps = distances(start, passable);
        const sight = visibleCells(start, passable);
        return opening.some(({ cell, rule }) => sight.has(cell) && steps[cell] >= 0 &&
          ((steps[cell] * cellWalkingMinutes / P01.capacity.at(-1)) + (rule.gather ?? 0) + rule.duration) *
          maxLoss <= P01.initial[need] - P01.thresholds[0]);
      });
  });
}

function candidate(seed, roll, profile) {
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

  if (profile.guidance) {
    const land = [...reach.keys()].filter((cell) => reach[cell] > 0);
    const trees = [...reach.keys()].filter((cell) => tiles[cell] === "t" &&
      neighbors(cell).some((neighbor) => reach[neighbor] >= 0));
    const pick = (cells) => cells.splice(Math.floor(roll() * cells.length), 1)[0];
    const locations = [...Array.from({ length: profile.count }, () => pick(land)), pick(trees), pick(trees)];
    return { version: profile.version, seed, sanctuary, tiles: tiles.join(""), locations };
  }

  // Alternate a spring and a bush across each clear approach. More distant
  // bushes give exploration an opportunity to reveal further food.
  const close = profile.distribution ?
    [[-2, -1], [2, 1], [-1, 2], [1, -2]] : [[-1, -1], [1, 1], [-1, 1], [1, -1]];
  const turn = Math.floor(roll() * close.length);
  const locations = [...close.slice(turn), ...close.slice(0, turn)]
    .map(([dx, dy]) => at(centerX + dx, centerY + dy));
  const remote = [...reach.keys()].filter((cell) => reach[cell] >= 6 && reach[cell] <= 20);
  while (locations.length < profile.count && remote.length) {
    const cell = remote.splice(Math.floor(roll() * remote.length), 1)[0];
    locations.push(cell);
  }
  return { version: profile.version, seed, sanctuary, tiles: tiles.join(""), locations };
}

export const generateTerritory = (seed = randomSeed(), makeCandidate = candidate) => generate(seed, makeCandidate, j01);
export const generateDivineTerritory = (seed = randomSeed(), mechanics, makeCandidate = candidate) =>
  generate(seed, makeCandidate, j02, mechanics);

function generate(seed, makeCandidate, profile, mechanics, guidance) {
  if (!validSeed(seed)) throw new Error("Graine de territoire invalide.");
  const roll = random(seed);
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const data = makeCandidate(seed, roll, profile);
    try {
      return open(data, profile, mechanics, guidance);
    } catch (error) {
      if (!(error instanceof InvalidTerritory)) throw error;
    }
  }
  throw new Error(`Aucun territoire viable après ${maxAttempts} essais. Relancez une nouvelle partie.`);
}
