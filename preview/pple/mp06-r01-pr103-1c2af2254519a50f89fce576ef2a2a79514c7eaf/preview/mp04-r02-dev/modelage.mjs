import { deriveAdultSeeds } from "../../bio-yeux-01/adult-generator.mjs";
import { renderResident } from "../../bio-yeux-01/resident.mjs";
import { identifier } from "../mp03-dev/game.mjs";
import { asResident, generatedAppearance } from "../mp04-dev/genesis.mjs";

export const modes = Object.freeze({ random: "Aléatoire", "adult-h": "Homme", "adult-f": "Femme" });
export const families = Object.freeze({
  body: "Corps", pigment: "Pigmentation", face: "Visage", hair: "Cheveux", details: "Détails",
});

// A constrained draw selects a compatible seed from the existing generator.
// Its original seed and profile remain replayable by the archived tools.
export function drawAdult(mode, seed = identifier()) {
  if (!Object.hasOwn(modes, mode)) throw new Error("Choix de génération inconnu.");
  if (mode === "random") return generatedAppearance(seed);
  for (const candidate of [seed, ...deriveAdultSeeds(seed, 48)]) {
    const appearance = generatedAppearance(candidate);
    if (appearance.biology.body === mode) return appearance;
  }
  throw new Error("Aucun tirage compatible. L’apparence préparée est conservée.");
}

const sections = {
  body: { biology: ["structure"], physical: ["corpulence", "chest", "pectorals", "thoraxDetails", "abdominals", "pubicHairLength"] },
  pigment: { biology: ["skin", "naturalHairColor"] },
  face: { biology: ["morphology"], facial: ["eyes", "nose", "mouth", "brows", "iris"] },
  hair: { voluntary: ["hairstyle", "dye"] },
  details: { biology: ["marks"], acquired: ["marks", "scars"], physical: ["beard"], voluntary: ["makeup", "shaved"], facial: ["details"] },
};

export function combineFamily(original, donor, family) {
  const fields = sections[family];
  if (!fields || original.biology.body !== donor.biology.body) throw new Error("Famille ou base incompatible.");
  const output = structuredClone(original);
  for (const [section, keys] of Object.entries(fields)) {
    const before = section === "facial" ? donor.biology.face : donor[section];
    const after = section === "facial" ? output.biology.face : output[section];
    for (const key of keys) {
      // A procedural donor contributes its supported settings. Existing
      // voluntary and acquired settings outside its repertoire remain editable.
      if (Object.hasOwn(before, key)) after[key] = structuredClone(before[key]);
      else if ((section === "biology" || section === "physical" || key === "shaved") &&
               (key !== "beard" || original.biology.body === "adult-h")) delete after[key];
    }
  }
  if (family === "details" && output.biology.marks) {
    const taken = new Set((output.acquired.marks ?? []).map(({ id }) => id));
    output.biology.marks = output.biology.marks.slice(0, 24 - taken.size);
    for (const mark of output.biology.marks) {
      if (taken.has(mark.id)) {
        let n = 1;
        while (taken.has("m" + n)) n++;
        mark.id = "m" + n;
      }
      taken.add(mark.id);
    }
  }
  if (family === "pigment" && output.biology.face.iris) {
    for (const key of ["primary", "secondary"]) output.biology.face.iris[key] = donor.biology.face.iris[key];
  }
  if (family === "face" && original.biology.face.iris) {
    for (const key of ["primary", "secondary"]) output.biology.face.iris[key] = original.biology.face.iris[key];
  }
  output.history.push({ target: "modelage." + family,
    source: `${donor.generation.generatorVersion} · graine ${donor.generation.seed}` });
  return output;
}

export function drawFamily(appearance, family, seed = identifier()) {
  // Nose, mouth, eyelids, brows, marks and beard share the face envelope.
  // Project each candidate with the existing solvers before replacing the draft.
  for (const candidate of [seed, ...deriveAdultSeeds(seed, 7)]) {
    const next = combineFamily(appearance, drawAdult(appearance.biology.body, candidate), family);
    try {
      renderResident(asResident(next, "modelage"), { representation: "pawn" });
      return next;
    } catch (error) {
      if (!["NoseFitError", "MouthFitError"].includes(error.name)) throw error;
    }
  }
  throw new Error("Ce tirage ne s’ajuste pas au visage actuel. L’apparence est conservée.");
}

export function generatedFounder(founder, family = null, seed) {
  const appearance = family ? drawFamily(founder.appearance, family, seed) : drawAdult(founder.mode, seed);
  return { ...founder, appearance, alternate: family ? founder.alternate : null, ready: false, edited: family ? founder.edited : false,
    undo: {
      appearance: founder.appearance, alternate: founder.alternate, ready: founder.ready, edited: founder.edited,
    } };
}

export function undoGeneration(founder) {
  if (!founder.undo) return founder;
  return { ...founder, ...founder.undo, undo: null };
}
