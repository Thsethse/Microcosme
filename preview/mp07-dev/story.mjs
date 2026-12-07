import * as mp04 from "../mp04-r02-dev/genesis.mjs";
import * as mp05 from "../mp05-dev/story.mjs";
import { initialAutonomy, openAutonomy } from "../mp05-dev/world.mjs";
import { exact, validateAutonomy } from "../mp05-dev/validation.mjs";
import { blankSocial } from "./experience.mjs";
import { createSocial } from "./interaction.mjs";
import { dispositions, P01S, validDispositions } from "./profile.mjs";
import * as socialValidation from "./validation.mjs";

export { candidatePoints, getPlace, incarnationCells, matters, worldView } from "../mp04-r02-dev/genesis.mjs";

const schema = "microcosme.mp07-r01";
const edits = () => Array(6).fill(null);
const draftSession = (base, modelage = edits()) => ({ story: { ...base, modelage }, world: null });

export function newStory(options) {
  return draftSession(mp04.newStory(options)).story;
}

function draftOf({ modelage, ...base }) {
  return { base, modelage: modelage ?? edits() };
}

export function finishRitual(draft, domain) {
  const { base, modelage } = draftOf(draft);
  return draftSession(mp04.finishRitual(base, domain).story, modelage);
}

function initialize(autonomy, seed, modelage) {
  autonomy.social = { profile: P01S.id, episodes: {}, custody: {} };
  autonomy.actors.forEach((actor, index) => {
    actor.social = blankSocial(modelage[index] ?? dispositions(seed, index));
  });
  return autonomy;
}

function living(base, autonomy, onEvent, history, domain) {
  const world = openAutonomy(base.world, autonomy, onEvent, true, createSocial, history, domain);
  return { base, world, story: { ...base, schema, world: world.state } };
}

export function incarnate(draft, allocate, onEvent, history, domain) {
  const { base, modelage } = draftOf(draft);
  const { story } = mp04.incarnate(base, allocate, domain);
  const state = initialize(initialAutonomy(story.world, true, domain), base.rngState, modelage);
  return living(story, state, onEvent, history, domain);
}

export function snapshot(session) {
  if (session.world) return JSON.stringify({ schema, base: session.base, autonomy: session.world.autonomy, modelage: null });
  const { base, modelage } = draftOf(session.story);
  return JSON.stringify({ schema, base, autonomy: null, modelage });
}

export function restore(raw, onEvent, history, domain) {
  const data = JSON.parse(raw);
  socialValidation.requireSocial(exact(data, ["schema", "base", "autonomy", "modelage"]) && data.schema === schema,
    "version de partie");
  const base = mp04.restore(JSON.stringify(data.base), domain);
  if (!base.world) {
    socialValidation.requireSocial(data.autonomy === null && Array.isArray(data.modelage) &&
      data.modelage.length === base.story.founders.length && data.modelage.every((value) =>
        value === null || validDispositions(value)), "dispositions du modelage");
    return draftSession(base.story, data.modelage);
  }
  socialValidation.requireSocial(data.modelage === null, "modelage terminé");
  return living(base.story, validateAutonomy(data.autonomy, base.world.state, true, socialValidation, domain), onEvent, history, domain);
}

export function importStory(raw) {
  if (JSON.parse(raw)?.schema === schema) return restore(raw);
  const previous = mp05.importStory(raw, true);
  if (!previous.world) return draftSession(previous.story);
  const { base, world } = previous;
  return living(base, initialize(structuredClone(world.autonomy), base.world.rngState, edits()));
}
