import * as base from "../cl-01-r02/story.mjs";
import * as j01 from "../j01/story.mjs";
import { generateGuidedTerritory, openGuidedTerritory } from "../j01/territory.mjs";
import { mechanics } from "../j02/mechanics.mjs";
import { J03 } from "../j03/profile.mjs";

export { birth, founderResident, maxSaveBytes, regenerate, speeds } from "../cl-01-r02/story.mjs";

export const schema = "microcosme.cl-01.exaltation.v1";
const guidance = Object.freeze({ ...base.guidance, gratitude: true, compositeGift: true });
export const prepare = (options) => j01.prepare(options, (seed) =>
  generateGuidedTerritory(seed, mechanics, guidance, J03));
export const snapshot = (session, tempo) => j01.snapshot(session, tempo, schema);
export function restore(raw) {
  if (typeof raw !== "string" || new TextEncoder().encode(raw).byteLength > base.maxSaveBytes) {
    throw new Error("Taille de sauvegarde Exaltation invalide.");
  }
  return j01.restore(raw, { schema, name: "CL-01 Exaltation", open: (data) =>
    openGuidedTerritory(data, mechanics, guidance, J03) });
}
