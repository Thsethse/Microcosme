import { W, H } from "../j01/territory.mjs";
import { version as morphology, dependencies, seedValid, requireValid, integer, between } from "../cl-02-morphologie/contract.mjs";
import { profiles } from "../cl-02-morphologie/profiles.mjs";

export const limits = Object.freeze({ width: 24, height: 14, elements: 84, depth: 3, members: 8,
  variants: 4, forms: 10240, attempts: 6 });
export const modes = ["mixed", "scatter", "cluster", "line", "edge"];
export const places = {
  forest: { name: "Forêt dense", trees: .173, floor: .105, opening: 0, spring: false, conifers: 65 },
  clearing: { name: "Clairière", trees: .052, floor: .108, opening: .67, spring: true, conifers: 25 },
  edge: { name: "Lisière", from: "forest", to: "clearing", spring: true, conifers: 65 },
};

// Les distances sont relatives au premier membre du groupe, en cases.
export const groups = {
  bloom: { version: 1, members: [{ profile: "corolle", min: 1, max: 2.4 }, { profile: "prairie", min: 1, max: 2.6 }] },
  berries: { version: 1, members: [{ profile: "baie" }, { group: "bloom" }] },
  stones: { version: 1, members: [{ profile: "bloc" }, { profile: "galets", min: 1, max: 2 },
    { profile: "baie", min: 1.5, max: 3 }] },
};

export function expand(name, library = groups) {
  const members = [], stack = new Set();
  function visit(key) {
    const group = library[key];
    requireValid(!stack.has(key) && stack.size < limits.depth, "Cycle ou imbrication excessive du groupe.");
    requireValid(Object.hasOwn(library, key) && group.version === 1 && Array.isArray(group.members) &&
      integer(group.members.length, 1, limits.members), "Référence de groupe incompatible.");
    stack.add(key);
    for (const member of group.members) {
      if (member.group) visit(member.group);
      else {
        requireValid(Object.hasOwn(profiles, member.profile) && members.length < limits.members, "Groupe trop grand ou profil inconnu.");
        if (members.length)
          requireValid(between(member.min, 0, member.max) && between(member.max, 0, 6), "Distances contradictoires dans le groupe.");
        members.push({ ...member });
      }
    }
    stack.delete(key);
  }
  visit(name);
  return members;
}

// Le code court désigne les tables immuables de cette édition. La définition complète
// reste attachée au résultat, séparée des poses initiales et de leur état courant.
export function define(kind, seed, options = {}) {
  requireValid(Object.hasOwn(places, kind) && seedValid(seed), "Lieu ou graine incompatible.");
  const params = { width: 18, height: 11, density: 100, conifers: places[kind].conifers, spacing: 14,
    mode: "mixed", group: "berries", passage: 2, rock: false };
  requireValid(Object.keys(options).every(k => Object.hasOwn(params, k)), "Paramètre inconnu.");
  Object.assign(params, options);
  const { width, height, density, conifers, spacing, mode, group, passage, rock } = params;
  requireValid(integer(width, 10, Math.min(W, limits.width)) && integer(height, 8, Math.min(H, limits.height)),
    "Surface insuffisante ou hors de la fenêtre J01 (10–24 × 8–14).");
  requireValid(integer(density, 60, 160) && integer(conifers, 0, 100) && integer(spacing, 10, 35),
    "Densité, proportion ou espacement hors limites.");
  requireValid(modes.includes(mode) && ["berries", "stones"].includes(group) && typeof rock === "boolean",
    "Distribution, groupe ou singularité inconnus.");
  requireValid(integer(passage, 1, height - 4), "Passage impossible avec cette largeur et les deux rives boisées.");
  const ref = ["C1", kind, seed, width, height, density, conifers, spacing, mode, group, passage, +rock].join(".");
  return { ref, version: 1, kind, seed, params, context: { grid: "J01", W, H },
    dependencies: { morphology, ...dependencies, groups: 1, places: 1 },
    rules: structuredClone(places[kind]), members: expand(group) };
}

export function decode(ref) {
  requireValid(typeof ref === "string" && ref.length <= 96, "Référence incompatible.");
  const [, kind, seed, width, height, density, conifers, spacing, mode, group, passage, rock] = ref.split(".");
  const definition = define(kind, +seed, { width: +width, height: +height, density: +density, conifers: +conifers,
    spacing: +spacing, mode, group, passage: +passage, rock: rock === "1" });
  requireValid(definition.ref === ref, "Référence ou version incompatible.");
  return definition;
}
