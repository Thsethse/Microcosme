import { profiles, commonColors, palettes } from "./profiles.mjs";
import { limits, defaults, dependencies, version, stream, round, seedValid, requireValid, fixedTraits } from "./contract.mjs";
import { validate } from "./validate.mjs";

const variable = (min, max, distribution, group) => ({ min, max, distribution, group });
const parameters = {
  stature: variable(.88, 1.12, "center", "growth"), spread: variable(.90, 1.10, "center", "growth"),
  tilt: variable(-5, 5, "uniform", "wind"), hue: variable(-8, 8, "uniform", "pigment"),
  saturation: variable(-7, 7, "center", "chroma"), lightness: variable(-3, 7, "low", "clarity"),
};
export const directions = {
  h: "Plus élancé", w: "Plus étalé", d: "Plus dense", x: "Excentrique", c: "Changer de palette",
};

// Résolution unique des choix de production. Les références retenues forment le modèle sérialisable.
function resolve(value, random) {
  if (Array.isArray(value)) return value.filter(v => v.chance === undefined || random() < v.chance)
    .map(v => resolve(v, random));
  if (!value || typeof value !== "object") return value;
  if (value.choices) return resolve(value.choices[Math.floor(random() * value.choices.length)], random);
  if ("min" in value) return round(value.min + random() * (value.max - value.min));
  const result = {};
  for (const [k, item] of Object.entries(value)) {
    if (k === "count") result[k] = item.min + Math.floor(random() * (item.max + 1 - item.min));
    else if (k !== "chance") result[k] = resolve(item, random);
  }
  return result;
}

function colors(name) {
  const { label, ...roles } = palettes[name];
  const palette = { name, label, roles: { ...commonColors, ...roles } };
  const delta = { mousse: 0, lagon: 27, ambre: -24, prune: 55 }[name];
  for (const role of ["stone", "water", "earth"]) palette.roles[role] = commonColors[role]
    .map((channel, i) => i === 0 ? channel + delta : channel);
  return palette;
}

export function generate(profile, seed) {
  requireValid(Object.hasOwn(profiles, profile) && seedValid(seed), "Profil ou graine incompatible.");
  const source = profiles[profile];
  const random = stream("structure", profile, seed);
  const roots = resolve(source.roots, random);
  const components = {};
  function expand(links) {
    for (const { to } of links) {
      if (Object.hasOwn(components, to)) continue;
      const component = resolve(source.components[to], random);
      components[to] = component;
      expand(component.links);
    }
  }
  expand(roots);
  const color = resolve({ choices: source.colors ?? ["mousse", "lagon"] }, random);
  const model = { version, dependencies, id: "1." + profile + "." + seed, profile, seed,
    family: source.family, label: source.label, roots, components,
    rules: { ...defaults, ...source.rules }, traits: { ...fixedTraits(source.family), ...source.traits },
    parameters, transform: { x: round(.81 + random() * .37), y: round(.87 + random() * .26), angle: 0 },
    palette: colors(color), path: "" };
  validate(model);
  return structuredClone(model);
}

export function derive(original, direction) {
  validate(original);
  requireValid(Object.hasOwn(directions, direction) && original.path.length < limits.steps,
    "Direction inconnue ou limite de déclinaisons atteinte.");
  const model = structuredClone(original);
  model.path += direction;
  model.id = original.id + direction;
  model.parent = original.id;
  const { transform, rules } = model;
  if (direction === "h") transform.y = round(transform.y * 1.19);
  if (direction === "w") transform.x = round(transform.x * 1.22);
  if (direction === "d") {
    const links = [...model.roots, ...Object.values(model.components).flatMap(c => c.links)];
    for (const link of links.filter(l => l.density)) link.repeat.count += 2;
  }
  if (direction === "x") {
    Object.assign(rules, { direction: 0, taper: 0, envelope: 0, asymmetry: 1 });
    transform.angle += 32;
    transform.x = round(transform.x * 1.24);
    for (const component of Object.values(model.components)) if (!component.cut) component.bend = .41;
  }
  if (direction === "c") {
    const names = Object.keys(palettes);
    const next = colors(names[(names.indexOf(model.palette.name) + 1) % names.length]);
    // Les rôles ajoutés par une greffe n’ont pas d’équivalent dans la palette cible.
    for (const [role, color] of Object.entries(model.palette.roles))
      if (!Object.hasOwn(next.roles, role)) next.roles[role] = color;
    model.palette = next;
  }
  validate(model);
  return model;
}

// Référence compacte pour les productions du laboratoire, sans stockage de partie.
export function replay(id) {
  const parts = /^1\.([a-z]+)\.(0|[1-9]\d{0,9})([hwdxc]*)$/.exec(id);
  requireValid(parts && parts[3].length <= limits.steps, "Référence de modèle incompatible.");
  return [...parts[3]].reduce(derive, generate(parts[1], Number(parts[2])));
}

export function batch(family, seed) {
  const keys = Object.keys(profiles).filter(key => profiles[key].family === family);
  requireValid(keys.length && seedValid(seed), "Famille ou graine invalide.");
  return Array.from({ length: limits.batch }, (_, i) =>
    generate(keys[i % keys.length], (seed + i) >>> 0));
}
