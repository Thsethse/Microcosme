import * as j01 from "../j01/story.mjs";
import { maxSaveBytes } from "../j01/story.mjs";
import { generateGuidedTerritory, openGuidedTerritory } from "../j01/territory.mjs";
import { mechanics } from "../j02/mechanics.mjs";
import { J03 } from "../j03/profile.mjs";
import { guidance as previous } from "../cl-01/guidance.mjs";
import { correctivePrayers } from "../cl-01/prayers.mjs";

export const schema = "microcosme.cl-01.prieres.r02";
export const resourceProfile = Object.freeze({ name: "CL-01-R02", version: 4, count: 16, springs: 8 });
export const guidance = Object.freeze({
  ...previous, corrective: true, territory: resourceProfile, prayerRules: correctivePrayers,
});
export { birth, founderResident, maxSaveBytes, regenerate, speeds } from "../j01/story.mjs";

export const prepare = (options) => j01.prepare(options, (seed) =>
  generateGuidedTerritory(seed, mechanics, guidance, J03));
export const snapshot = (session, tempo) => j01.snapshot(session, tempo, schema);
export function restore(raw) {
  if (typeof raw !== "string" || new TextEncoder().encode(raw).byteLength > maxSaveBytes) {
    throw new Error("Taille de sauvegarde CL-01 R02 invalide.");
  }
  return j01.restore(raw, { schema, name: "CL-01 R02", open: (data) =>
    openGuidedTerritory(data, mechanics, guidance, J03) });
}
