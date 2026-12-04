import * as mp04 from "../mp04-r02-dev/genesis.mjs";
import { initialAutonomy, openAutonomy } from "./world.mjs";
import { exact, requireValid, validateAutonomy } from "./validation.mjs";

export { candidatePoints, getPlace, incarnationCells, matters } from "../mp04-r02-dev/genesis.mjs";
export const newStory = mp04.newStory;
export const finishRitual = mp04.finishRitual;
export const worldView = mp04.worldView;
const schema = "microcosme.mp05-r01";

function alive(base, autonomy, onEvent) {
  const world = openAutonomy(base.world, autonomy, onEvent);
  return { base, world, story: { ...base, schema, world: world.state } };
}

export function incarnate(draft, allocate, onEvent) {
  const { story } = mp04.incarnate(draft, allocate);
  return alive(story, initialAutonomy(story.world, true), onEvent);
}

export function snapshot(session) {
  const { story, world, base } = session;
  return JSON.stringify(world ? { schema, base, autonomy: world.autonomy } : { schema, base: story, autonomy: null });
}

export function restore(raw, onEvent) {
  const document = JSON.parse(raw);
  requireValid(exact(document, ["schema", "base", "autonomy"]) && document.schema === schema,
    "enveloppe ou version");
  const { story, world } = mp04.restore(JSON.stringify(document.base));
  if (!world) {
    requireValid(document.autonomy === null && story.schema === "microcosme.mp04-r02", "genèse");
    return { story, world };
  }
  return alive(story, validateAutonomy(document.autonomy, world.state), onEvent);
}

export function importStory(raw) {
  if (JSON.parse(raw)?.schema === schema) return restore(raw);
  const { story, world } = mp04.importStory(raw);
  return world ? alive(story, initialAutonomy(world.state, false)) : { story, world };
}
