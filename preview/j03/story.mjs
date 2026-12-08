import * as j01 from "../j01/story.mjs";
import { generateGuidedTerritory, openGuidedTerritory } from "../j01/territory.mjs";
import { mechanics } from "../j02/mechanics.mjs";
import { J03 } from "./profile.mjs";
import { guidance } from "./guidance.mjs";

const schema = "microcosme.j03.r02";
export { birth, founderResident, maxSaveBytes, regenerate, speeds } from "../j01/story.mjs";
export const prepare = (options) => j01.prepare(options, (seed) =>
  generateGuidedTerritory(seed, mechanics, guidance, J03));
export const snapshot = (session, tempo) => j01.snapshot(session, tempo, schema);
export function restore(raw) {
  if (typeof raw !== "string" || raw.length > j01.maxSaveBytes ||
      new TextEncoder().encode(raw).byteLength > j01.maxSaveBytes) {
    throw new Error("Taille de sauvegarde J03 invalide.");
  }
  return j01.restore(raw, { schema, name: "J03", open: (data) =>
    openGuidedTerritory(data, mechanics, guidance, J03) });
}
