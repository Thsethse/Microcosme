import * as mp04 from "../mp04-r02-dev/genesis.mjs";
import { initialAutonomy, openAutonomy } from "./world.mjs";
import { exact, requireValid, validateAutonomy } from "./validation.mjs";

export { candidatePoints, getPlace, incarnationCells, matters } from "../mp04-r02-dev/genesis.mjs";
export const newStory = mp04.newStory;
export const finishRitual = mp04.finishRitual;
export const worldView = mp04.worldView;
const schema = "microcosme.mp05-r01";

function alive(base, autonomy, onEvent, corrective) {
  const world = openAutonomy(base.world, autonomy, onEvent, corrective);
  return { base, world, story: { ...base, schema, world: world.state } };
}

export function incarnate(draft, allocate, onEvent, corrective = false) {
  const { story } = mp04.incarnate(draft, allocate);
  return alive(story, initialAutonomy(story.world, true), onEvent, corrective);
}

export function snapshot(session) {
  const { story, world, base } = session;
  return JSON.stringify(world ? { schema, base, autonomy: world.autonomy } : { schema, base: story, autonomy: null });
}

export function restore(raw, onEvent, corrective = false) {
  const document = JSON.parse(raw);
  requireValid(exact(document, ["schema", "base", "autonomy"]) && document.schema === schema,
    "enveloppe ou version");
  const { story, world } = mp04.restore(JSON.stringify(document.base));
  if (!world) {
    requireValid(document.autonomy === null && story.schema === "microcosme.mp04-r02", "genèse");
    return { story, world };
  }
  return alive(story, validateAutonomy(document.autonomy, world.state, corrective), onEvent, corrective);
}

export function importStory(raw, corrective = false) {
  if (JSON.parse(raw)?.schema === schema) return restore(raw, undefined, corrective);
  const { story, world } = mp04.importStory(raw);
  return world ? alive(story, initialAutonomy(world.state, false), undefined, corrective) : { story, world };
}
