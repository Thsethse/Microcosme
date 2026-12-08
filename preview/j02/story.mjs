import * as j01 from "../j01/story.mjs";
import { generateDivineTerritory, openDivineTerritory } from "../j01/territory.mjs";

import { mechanics } from "./mechanics.mjs";

const schema = "microcosme.j02";
export { birth, founderResident, maxSaveBytes, regenerate, speeds } from "../j01/story.mjs";
export const prepare = (options) => j01.prepare(options, (seed) => generateDivineTerritory(seed, mechanics));
export const snapshot = (session, tempo) => j01.snapshot(session, tempo, schema);
export const restore = (raw) => j01.restore(raw, { schema, name: "J02", open: (data) => openDivineTerritory(data, mechanics) });
