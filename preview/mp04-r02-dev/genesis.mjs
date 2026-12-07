import * as legacy from "../mp04-dev/genesis.mjs";
import * as territory from "../mp03-dev/territory.mjs";
import { modes } from "./modelage.mjs";

export { getPlace, matters, nameLimit, snapshot, worldView, generatedName, asResident, manualAppearance } from "../mp04-dev/genesis.mjs";

const schema = "microcosme.mp04-r02";
const oldSchema = "microcosme.mp04-r01";
export const emptyFounder = Object.freeze({ ...legacy.emptyFounder, mode: "random", ready: false, edited: false, undo: null });
const exact = (object, fields) => object && Object.getPrototypeOf(object) === Object.prototype &&
  Object.keys(object).length === fields.length && fields.every((field) => Object.hasOwn(object, field));
const requireValid = (ok, message) => { if (!ok) throw new Error(message); };
const founderKeys = Object.keys(emptyFounder);

export function newStory(options) {
  return { ...legacy.newStory(options), schema, stage: "sanctuary", anchor: null };
}

export const platformState = (founder) => founder?.ready ? "ready" :
  founder?.appearance ? "modelage" : founder?.matter ? "matter" : "empty";
export const allReady = (story) => story.founders?.length === legacy.founderCount &&
  story.founders.every((founder) => founder?.ready && legacy.ready(founder));
export const canValidate = legacy.ready;

const points = new Map();
export function candidatePoints(placeId, domain = territory) {
  const place = legacy.getPlace(placeId, domain);
  if (!place) return [];
  if (domain !== territory) return place.cells;
  if (points.has(placeId)) return points.get(placeId);
  // The domain is the immediate vicinity of the three MP03 starting cells.
  const available = Array.from({ length: territory.size }, (_, i) => i).filter((cell) => {
    if (!territory.passable(cell)) return false;
    const point = territory.position(cell);
    return place.cells.some((start) => {
      const { x, y } = territory.position(start);
      return Math.abs(x - point.x) + Math.abs(y - point.y) <= 1;
    }) && territory.birthCells(place, legacy.founderCount, cell).length === legacy.founderCount;
  });
  points.set(placeId, Object.freeze(available));
  return available;
}

export function incarnationCells(place, anchor, domain = territory) {
  if (!candidatePoints(place, domain).includes(anchor)) return [];
  return territory.birthCells(legacy.getPlace(place, domain), legacy.founderCount, anchor, domain);
}

function legacyFounder({ name, matter, appearance, alternate }) {
  return { name, matter, appearance, alternate };
}

export function finishRitual(draft, domain = territory) {
  requireValid(draft?.stage === "sanctuary" && allReady(draft), "Prépare six fondateurs avant le rituel.");
  return restore(JSON.stringify({ ...draft, stage: "terrestrial" }), domain);
}

export function incarnate(draft, allocate, domain = territory) {
  requireValid(draft?.stage === "terrestrial" && allReady(draft), "Le rituel doit précéder l’incarnation.");
  const { story } = restore(JSON.stringify(draft), domain);
  requireValid(incarnationCells(story.place, story.anchor, domain).length === legacy.founderCount, "Choisis un point d’incarnation praticable.");
  const { stage, anchor, ...base } = story;
  const old = { ...base, schema: oldSchema, founders: base.founders.map(legacyFounder) };
  const born = legacy.firstBreath(old, allocate, () => incarnationCells(story.place, anchor, domain), domain);
  return restore(JSON.stringify({ ...born.story, schema, anchor }), domain);
}

function validateExtra(founder) {
  requireValid(exact(founder, founderKeys) && Object.hasOwn(modes, founder.mode) &&
    typeof founder.edited === "boolean" && typeof founder.ready === "boolean" &&
    (!founder.ready || legacy.ready(founder)), "État de plateforme invalide.");
  if (!founder.undo) return requireValid(founder.undo === null, "Annulation invalide.");
  const { appearance, alternate, ready, edited } = founder.undo;
  requireValid(exact(founder.undo, ["appearance", "alternate", "ready", "edited"]) &&
    typeof ready === "boolean" && typeof edited === "boolean" && (!ready || appearance), "Annulation invalide.");
  return { ...legacyFounder(founder), appearance, alternate };
}

export function restore(raw, domain = territory) {
  const data = JSON.parse(raw);
  if (data?.schema === oldSchema) return legacy.restore(raw, undefined, domain);
  requireValid(data?.schema === schema, "Version de partie inconnue.");
  if (data.phase === "living") {
    const { anchor, ...base } = data;
    const cells = incarnationCells(data.event?.place, anchor, domain);
    requireValid(cells.length === legacy.founderCount, "Référence de point d’incarnation invalide.");
    const { world } = legacy.restore(JSON.stringify({ ...base, schema: oldSchema }), () => cells, domain);
    return { story: { ...data, world: world.state }, world };
  }
  const { stage, anchor, ...base } = data;
  requireValid(["sanctuary", "terrestrial"].includes(stage) &&
    (anchor === null || incarnationCells(data.place, anchor, domain).length === legacy.founderCount) &&
    Array.isArray(base.founders) && (stage !== "terrestrial" || allReady(data)), "Étape de genèse invalide.");
  const undo = base.founders.map((founder) => founder === null ? null : validateExtra(founder) ?? null);
  const old = { ...base, schema: oldSchema, founders: base.founders.map((f) => f === null ? null : legacyFounder(f)) };
  legacy.restore(JSON.stringify(old), undefined, domain);
  if (undo.some(Boolean)) legacy.restore(JSON.stringify({ ...old, founders: undo }), undefined, domain);
  return { story: data, world: null };
}

export function importStory(raw) {
  const session = restore(raw);
  if (session.world || session.story.schema === schema) return session;
  const original = session.story;
  const story = {
    ...original, schema, stage: "sanctuary",
    anchor: legacy.getPlace(original.place)?.cells[0] ?? null,
    founders: original.founders.map((f) => f && { ...emptyFounder, ...f, edited: Boolean(f.appearance) }),
  };
  return restore(JSON.stringify(story));
}
