import { W, size } from "../j01/territory.mjs";
import { neighbors } from "../mp05-dev/ecology.mjs";
import { between, integer, requireValid, stream } from "../cl-02-morphologie/contract.mjs";
import { limits } from "./contract.mjs";

export const at = (x, y) => y * W + x;
export const point = cell => ({ x: cell % W, y: Math.floor(cell / W) });
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const radius = item => item.individual.objective.footprint.diameter / 2;

export function terrain({ seed, kind, params: { width, height, passage } }) {
  const random = stream("trouée", seed);
  const phase = random() * 6.28, center = (height - 1) / 2;
  const basin = { x: Math.round((width - 1) * ((kind === "edge" ? .83 : .5) + .09 * (random() - .5))),
    y: Math.round(center + (random() - .5) * 1.4) };
  const path = new Set(), cells = [];
  let previous;
  for (let x = 0; x < width; x++) {
    const wave = Math.sin(phase + x * 6.28 / width) * Math.min(height * .16, (height - passage) / 2 - 1);
    const y0 = Math.round((height - passage) / 2 + wave);
    // Inclure le coude même pour un passage d'une case, sans diagonale.
    for (let y = Math.min(previous ?? y0, y0); y < Math.max(previous ?? y0, y0) + passage; y++) path.add(at(x, y));
    previous = y0;
    for (let y = 0; y < height; y++) {
      const radial = Math.hypot((x - basin.x) / (width * (kind === "edge" ? .28 : .5)), (y - basin.y) / (height * .5));
      cells.push({ x, y, cell: at(x, y), radial });
    }
  }
  return { width, height, cells, path, basin };
}

export function fits(site, item, others) {
  const x = item.x + item.dx, y = item.y + item.dy, r = radius(item);
  if (!between(item.dx, -.25, .25) || !between(item.dy, -.25, .25)) return false;
  return between(r, .000001, Math.min(x + .5, y + .5, site.width - x - .5, site.height - y - .5)) &&
    (item.individual.objective.passable || (r + Math.max(Math.abs(item.dx), Math.abs(item.dy)) <= .5 && !site.path.has(item.cell))) &&
    others.every(other => item.cell !== other.cell &&
      Math.hypot(x - other.x - other.dx, y - other.y - other.dy) >= r + radius(other));
}

// Avant de retenir un obstacle, vérifier que le retrait de cette case du graphe
// ne coupe aucun accès. La validation finale relit les tuiles indépendamment.
export function accessCheck(site) {
  const cells = new Set(site.cells.map(p => p.cell));
  const links = new Map([...cells].map(c => [c, neighbors(c).filter(n => cells.has(n))]));
  const start = site.path.values().next().value;
  return (candidate, items) => {
    const blocked = new Set(items.filter(i => !i.individual.objective.passable).map(i => i.cell));
    blocked.add(candidate);
    for (const cell of blocked) if (!links.get(cell).some(n => !blocked.has(n))) return false;
    const visited = new Set([start]);
    for (const cell of visited) for (const n of links.get(cell)) if (!blocked.has(n)) visited.add(n);
    return visited.size + blocked.size === cells.size;
  };
}

export function related(anchor, item, rule) {
  return between(distance(anchor, item), rule.min, rule.max);
}

export function opening(def, position) {
  return def.kind === "edge" ? position.radial < .65 : position.radial < def.rules.opening;
}

// Vérifier le terrain réalisé, indépendamment de l'ordre de placement. Toute case
// praticable doit être joignable depuis l'ouest, y compris les ressources sur place.
export function validateSpatial(plan, active = plan.items) {
  const { definition: def, site } = plan;
  const { width, height, path } = site;
  const { passage } = def.params;
  requireValid(active.length <= limits.elements && width === def.params.width && height === def.params.height,
    "Dimensions ou nombre d’éléments incompatibles.");
  const tiles = Array(size).fill("w"), seen = [], ids = new Set();
  for (let x = 0; x < width; x++) for (let y = 0; y < height; y++) tiles[at(x, y)] = "g";
  for (const item of active) {
    const { x, y, cell, id, individual: { objective } } = item;
    requireValid(integer(x, 0, width - 1) && integer(y, 0, height - 1) && cell === at(x, y) &&
      !ids.has(id) && fits(site, item, seen), "Emprise, position ou passage incompatible · " + id);
    ids.add(id);
    seen.push(item);
    tiles[cell] = objective.tile;
  }
  const route = Array.from(path);
  const passable = cell => "gcf".includes(tiles[cell]);
  requireValid(route.length && route.every(passable), "Passage obligatoire obstrué.");
  let prior;
  for (let x = 0; x < width; x++) {
    const rows = route.filter(cell => cell % W === x).map(cell => point(cell).y).sort((a, b) => a - b);
    requireValid(rows.length >= passage && rows.at(-1) - rows[0] + 1 === rows.length &&
      (!prior || rows.some(y => prior.includes(y))), "Ouverture interrompue.");
    prior = rows;
  }
  const reached = new Set([route[0]]);
  for (const cell of reached) for (const near of neighbors(cell)) if (passable(near)) reached.add(near);
  requireValid(reached.size === tiles.filter((_, cell) => passable(cell)).length, "Poche de terrain inaccessible.");
  for (const { cell, individual: { objective } } of active)
    requireValid(objective.access === "on-site" ? reached.has(cell) : neighbors(cell).some(n => reached.has(n)),
      "Accès obligatoire impossible.");
  return { tiles: tiles.join(""), reached, route };
}

// Uniquement à l'initialisation. Ne jamais imposer ces objectifs à un état transformé.
export function validateInitial(plan) {
  const { definition: def, site, items } = plan;
  const { members, params, rules, kind } = def;
  const space = validateSpatial(plan);
  const grouped = items.filter(item => item.group === params.group);
  requireValid(grouped.length === members.length && members.every((rule, i) =>
    grouped[i].profile === rule.profile && (!rule.ref || grouped[i].ref === rule.ref) && (!i || related(grouped[0], grouped[i], rule))),
    "Groupe incomplet ou relation impérative non satisfaite.");
  const spring = items.filter(item => item.profile === "vasque");
  requireValid(spring.length === +rules.spring && (!rules.spring || distance(spring[0], site.basin) === 0),
    "Source obligatoire absente ou mal placée.");
  requireValid(!params.rock || items.some(item => item.feature === "monolithe" && item.profile === "bloc"),
    "Rocher remarquable absent.");
  const trees = items.filter(item => item.individual.objective.type === "tree");
  const minTrees = kind === "forest" ? .10 : .03;
  requireValid(trees.length >= Math.ceil(site.cells.length * minTrees) &&
    (kind !== "forest" || [true, false].every(side => trees.some(t => (t.y < site.height / 2) === side))),
    "Dominante boisée insuffisante ou rive absente.");
  for (const item of items) {
    const position = site.cells.find(p => p.cell === item.cell);
    requireValid(!opening(def, position) || ["ground", "spring"].includes(item.individual.objective.type),
      "Centre de la clairière encombré.");
  }
  if (kind === "edge") {
    const count = side => trees.filter(t => (t.x < site.width / 2) === side).length;
    requireValid(count(true) > count(false), "Transition sans dominante forestière à l’ouest.");
  }
  return space;
}
