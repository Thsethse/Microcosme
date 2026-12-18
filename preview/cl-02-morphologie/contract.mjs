import { currentDraw, seededIndex } from "../../bio-yeux-01/draw.mjs";
import { P01 } from "../mp05-dev/profile.mjs";
import { J03 } from "../j03/profile.mjs";

export const version = "morphologie/1";
export const dependencies = Object.freeze({ draw: currentDraw, grammar: 1, contours: 1, roles: 1, terrain: "J01/J03-R02" });
export const limits = Object.freeze({ depth: 7, repeat: 32, components: 32, instances: 1536, batch: 6, steps: 12 });
export const defaults = Object.freeze({ support: 1, taper: .22, transform: .85, asymmetry: .7, direction: .9, envelope: 0 });
export const surfaces = ["smooth", "flat", "grain", "fibres", "facet"];
export const primitives = ["ellipse", "rectangle", "triangle", "trapezoid", "organic", "segment"];
export const families = {
  tree: { label: "Arbres", tile: "t", unit: .027, footprint: .11, material: "Bois", living: true, landmark: true },
  shrub: { label: "Arbustes", tile: "g", unit: .014, footprint: .54, material: "Bois", living: true, landmark: true },
  spring: { label: "Sources", tile: "g", unit: .012, footprint: .82, material: "Eau", living: false, landmark: true },
  rock: { label: "Rochers", tile: "r", unit: .017, footprint: .83, material: "Pierre", living: false, landmark: false },
  ground: { label: "Sols et couvertures", tile: "g", unit: .012, footprint: .9, material: "Sol", living: false, landmark: false },
};

export function requireValid(condition, message) {
  if (!condition) throw new RangeError(message);
}
export const between = (x, a, b) => Number.isFinite(x) && x >= a && x <= b;
export const integer = (x, a, b) => Number.isInteger(x) && between(x, a, b);
export const seedValid = seed => integer(seed, 0, 0xffffffff);
export const round = x => Math.round(x * 1e6) / 1e6;
export function stream(...key) {
  const next = seededIndex(JSON.stringify([version, ...key]));
  return () => next(2 ** 32) / 2 ** 32;
}

export function fixedTraits(family) {
  const { tile, unit, footprint, landmark, living, material } = families[family];
  const resource = family === "spring" ? { kind: "water", edible: false, potable: true, capacity: 6 } :
    family === "shrub" ? { kind: "food", edible: true, potable: false, capacity: 12 } : null;
  return { tile, unit, footprint, landmark, living, material, resource, protection: 0,
    passable: "gcf".includes(tile), access: "tr".includes(tile) ? "adjacent" : "on-site" };
}

// La géométrie décrit une projection, pas une surface de collision ou une preuve d'abri.
export function describe(model, bounds, context, palette, coverWidth) {
  const { family, traits, profile } = model;
  const { unit, footprint, resource, ...facts } = traits;
  const width = round(bounds.width * unit * context.scale);
  const height = round(bounds.height * unit * context.scale);
  const properties = resource && { mode: "stock", initialStock: resource.capacity, maxStock: resource.capacity,
    renewalAmount: J03.production.natural, renewalMinutes: J03.production.minutes };
  const features = [
    ["material", "material", facts.material, "observation"],
    ["form", "physical", model.label, "observation"],
    ["living", "biological", facts.living, "observation"],
    ["color", "artistic", palette, "observation"],
  ];
  if (resource) {
    const key = resource.potable ? "hydration" : "nourishment";
    features.push([key, resource.potable ? "physical" : "food", P01.resources[family].effects[resource.kind], "experience"]);
  }
  return {
    objective: { ...facts, type: family, resource: resource && { ...resource }, properties, grouped: family === "ground",
      world: { width, height, unit: "case" }, footprint: { diameter: round(width * footprint) },
      coverage: { span: round(coverWidth * unit * context.scale), tile: facts.tile }, anchor: { x: 0, y: 0 } },
    characteristics: features.map(([property, category, value, access]) => ({ property, category, value, access })),
    morphology: { profile, roles: [...new Set(Object.values(model.components).map(c => c.role))] },
  };
}

// Aucune acquisition, consommation ou remise à l'état initial. L'appelant détient l'état courant.
export function bindState(individual, state) {
  requireValid(state?.individualId === individual.id && state.modelId === individual.modelId,
    "État sans référence individuelle compatible.");
  return { individual, state };
}
