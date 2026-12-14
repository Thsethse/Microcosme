import { defaults, limits, families, dependencies, version, primitives, surfaces, between, integer,
  requireValid, seedValid } from "./contract.mjs";

const bounded = (x, a, b, where) => requireValid(between(x, a, b), "Hors limites · " + where);
const unit = (value, where) => bounded(value, 0, 1, where);
const token = key => typeof key === "string" && /^[a-zA-Z][a-zA-Z0-9-]{0,31}$/.test(key);

function checkTraits({ family, traits: t }) {
  const expected = families[family];
  requireValid(Object.hasOwn(families, family) && t && typeof t.living === "boolean" &&
    typeof t.material === "string" && t.material.length > 0 && t.landmark === expected.landmark &&
    (family === "ground" ? ["g", "c", "f"].includes(t.tile) : t.tile === expected.tile) &&
    t.passable === "gcf".includes(t.tile) && t.access === (t.passable ? "on-site" : "adjacent"),
    "Famille, terrain, repère ou accès incohérent.");
  bounded(t.unit, .001, 1, "échelle monde");
  bounded(t.footprint, .01, 1, "emprise");
  unit(t.protection, "protection explicite");
  const water = family === "spring";
  const r = t.resource;
  requireValid(water || family === "shrub" ?
    r && r.edible === !water && r.potable === water && r.kind === (water ? "water" : "food") &&
    integer(r.capacity, 1, 1000) : r === null, "Ressource ou capacité incompatible.");
}

function checkLinks(links, components) {
  requireValid(Array.isArray(links) && links.length <= limits.components, "Nombre de liens invalide.");
  for (const link of links) {
    requireValid(token(link.to) && Object.hasOwn(components, link.to), "Composant manquant.");
    unit(link.at, "ancrage");
    unit(link.upright ?? 0, "direction");
    bounded(link.scale ?? 1, .05, 5, "échelle locale");
    bounded(link.angle ?? 0, -360, 360, "orientation");
    for (const name of ["x", "y", "layer"]) bounded(link[name] ?? 0, -500, 500, name);
    const r = link.repeat;
    if (r === undefined) continue;
    requireValid(r && integer(r.count, 1, limits.repeat) && ["tiers", "linear", "radial", "scatter"].includes(r.mode),
      "Répétition invalide ou non bornée.");
    bounded(r.spacing, 0, r.mode === "tiers" ? 1 - link.at + 1e-8 : 500, "espacement");
    bounded(r.turn, -360, 360, "orientation répétée");
  }
}

export function validate(model) {
  requireValid(model?.version === version && Object.keys(model.dependencies ?? {}).length === Object.keys(dependencies).length &&
    Object.entries(dependencies).every(([name, v]) => model.dependencies[name] === v),
    "Version ou dépendances incompatibles.");
  const { profile, seed, path, transform, rules, components, roots, palette, parameters } = model;
  requireValid(token(profile) && seedValid(seed) && typeof path === "string" && /^[hwdxc]*$/.test(path) &&
    path.length <= limits.steps && model.id === "1." + profile + "." + seed + path, "Identité de modèle invalide.");
  checkTraits(model);
  bounded(transform.x, .1, 6, "étirement");
  bounded(transform.y, .1, 6, "aplatissement");
  bounded(transform.angle, -360, 360, "rotation");
  for (const name of Object.keys(defaults)) unit(rules[name], name);
  for (const key of ["stature", "spread", "tilt", "hue", "saturation", "lightness"]) {
    const p = parameters[key];
    const scale = key === "stature" || key === "spread";
    requireValid(p && token(p.group) && ["center", "low", "uniform"].includes(p.distribution) &&
      between(p.min, scale ? .5 : -30, scale ? 1 : 0) && between(p.max, scale ? 1 : 0, scale ? 1.5 : 30),
      "Distribution incompatible · " + key);
  }
  for (const [key, color] of Object.entries(palette.roles)) {
    requireValid(token(key) && Array.isArray(color) && color.length === 3 && between(color[0], 0, 360) &&
      between(color[1], 0, 100) && between(color[2], 0, 100), "Rôle chromatique invalide.");
  }
  requireValid(integer(Object.keys(components).length, 1, limits.components), "Nombre de composants invalide.");
  checkLinks(roots, components);
  requireValid(roots.length, "Structure vide.");
  for (const [key, part] of Object.entries(components)) {
    requireValid(token(key) && primitives.includes(part.shape) && surfaces.includes(part.surface ?? "smooth") &&
      Object.hasOwn(palette.roles, part.role), "Forme, surface ou couleur invalide · " + key);
    bounded(part.width, .1, 500, "largeur");
    bounded(part.height, .1, 500, "hauteur");
    bounded(part.bend ?? 0, -1, 1, "courbure");
    bounded(part.skew ?? 0, -1, 1, "asymétrie");
    bounded(part.irregularity ?? 0, 0, .45, "irrégularité");
    bounded(part.taper ?? 0, 0, .99, "effilement");
    unit(part.round ?? 0, "arrondi");
    unit(part.pivot ?? 0, "pivot");
    if (part.cut !== undefined) {
      requireValid(part.shape === "ellipse" && !part.bend && !part.skew && !part.irregularity && !part.taper,
        "Découpe réservée aux ellipses sans déformation.");
      bounded(part.cut, .05, .9, "soustraction");
    }
    checkLinks(part.links, components);
  }

  // Compter le graphe déplié AVANT de créer points et instances, y compris les groupes partagés.
  const active = new Set(), seen = new Set();
  let cost = 0, depth = 0;
  function visit(links, factor, level) {
    for (const link of links) {
      const n = factor * (link.repeat?.count ?? 1);
      cost += n;
      requireValid(cost <= limits.instances, "Budget de formes dépassé.");
      requireValid(!active.has(link.to), "Cycle entre composants.");
      requireValid(level <= limits.depth, "Imbrication excessive.");
      depth = Math.max(depth, level);
      seen.add(link.to);
      active.add(link.to);
      visit(components[link.to].links, n, level + 1);
      active.delete(link.to);
    }
  }
  visit(roots, 1, 1);
  requireValid(seen.size === Object.keys(components).length, "Composant inaccessible.");
  return { cost, depth };
}
