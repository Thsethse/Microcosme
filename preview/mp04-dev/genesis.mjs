import { generateAdult } from "../../bio-yeux-01/adult-generator.mjs";
import { migrateResidentSkin, parseResident, skinResidentVersion } from "../../bio-yeux-01/resident.mjs";
import { residentWitnesses } from "../../bio-yeux-01/resident-witnesses.mjs";
import {
  createTerritoryGame, identifier, initialResident, initialTime, restore as restoreWorld,
} from "../mp03-dev/game.mjs";
import * as territory from "../mp03-dev/territory.mjs";

export const founderCount = 6;
export const nameLimit = 2048;
export const matters = Object.freeze({ terre: "Terre", bois: "Bois", roche: "Roche" });
export const emptyFounder = Object.freeze({ name: "", matter: null, appearance: null, alternate: null });
const schema = "microcosme.mp04-r01";
const names = ["Alix", "Aube", "Basile", "Céleste", "Dorian", "Éloïse", "Iris", "Maël", "Noé", "Soline"];

const opaque = (id) => typeof id === "string" && /^[0-9a-f]{32}$/.test(id);
const validRng = (value) => Number.isInteger(value) && value > 0 && value <= 0xffffffff;
const exact = (object, fields) => object && Object.getPrototypeOf(object) === Object.prototype &&
  Object.keys(object).length === fields.length && fields.every((field) => Object.hasOwn(object, field));
const requireValid = (ok, message) => {
  if (!ok) throw new Error(message);
};

export function getPlace(id, domain = territory) {
  return domain.places.find((place) => place.id === id);
}

export function usablePlace(id, domain = territory) {
  return territory.birthCells(getPlace(id, domain), founderCount, null, domain).length === founderCount;
}

export function placeFacts(id, world) {
  const place = getPlace(id);
  const [first] = place.cells;
  const { x, y } = territory.position(first);
  const known = Array.from({ length: territory.size }, (_, i) =>
    territory.passable(i) ? undefined : { kind: "blocked" });
  const distance = (cell) => {
    const p = territory.position(cell);
    return Math.abs(x - p.x) + Math.abs(y - p.y);
  };
  return {
    x, y,
    homes: [...territory.homes].filter((cell) => territory.next(first, cell, known) !== null)
      .sort((a, b) => distance(a) - distance(b)).map(territory.position),
    resources: territory.resources.filter(({ cell }) => territory.next(first, cell, known) !== null)
      .sort((a, b) => distance(a.cell) - distance(b.cell))
      .map((resource) => ({ ...resource, stock: world.stock[resource.id], position: territory.position(resource.cell) })),
  };
}

export function newStory({ id = identifier(), rngState = crypto.getRandomValues(new Uint32Array(1))[0] || 1,
  domain = territory } = {}) {
  requireValid(opaque(id) && validRng(rngState), "Identité de partie ou hasard invalide.");
  return {
    schema, version: 1, territory: domain.id, id, phase: "genesis", rngState,
    place: null, founders: Array(founderCount).fill(null),
  };
}

export function worldView(story, world) {
  return world?.state ?? { ...initialTime, people: [], stock: territory.stockInitial() };
}

export function asResident(appearance, id) {
  return { ...appearance, identity: { id } };
}

export function asAppearance(resident) {
  const { identity, ...appearance } = resident;
  return appearance;
}

export function manualAppearance(body) {
  const base = residentWitnesses().find((resident) => resident.biology.body === body);
  requireValid(base, "Base adulte inconnue.");
  // Use the canonical workshop witnesses as editable bodies. Their illustrative
  // interventions are excluded from the starting references.
  base.acquired = {};
  delete base.voluntary.makeup;
  base.history = [];
  return asAppearance(migrateResidentSkin(base));
}

export function generatedAppearance(seed = identifier()) {
  return asAppearance(generateAdult({ id: "modelage", seed }).resident);
}

export function generatedName() {
  const byte = crypto.getRandomValues(new Uint16Array(1))[0];
  return names[Math.floor(byte * names.length / 65536)];
}

export function completeEmpty(story, createAppearance = generatedAppearance, createName = generatedName) {
  requireValid(story.phase === "genesis", "La genèse est terminée.");
  return story.founders.map((founder) => founder ?? {
    ...emptyFounder, appearance: createAppearance(), name: createName(), matter: "terre",
  });
}

function validateAppearance(appearance) {
  requireValid(appearance?.version === skinResidentVersion && !Object.hasOwn(appearance, "identity"),
    "Une apparence adulte v2 sans identité est requise.");
  parseResident(JSON.stringify(asResident(appearance, "modelage")));
}

function validateFounder(founder) {
  requireValid(exact(founder, ["name", "matter", "appearance", "alternate"]) &&
    typeof founder.name === "string" && founder.name.length <= nameLimit &&
    (founder.matter === null || Object.hasOwn(matters, founder.matter)), "Fiche de fondateur invalide.");
  if (founder.appearance !== null) validateAppearance(founder.appearance);
  if (founder.alternate !== null) {
    validateAppearance(founder.alternate);
    requireValid(founder.appearance && founder.alternate.biology.body !== founder.appearance.biology.body,
      "Base adulte de réserve incohérente.");
  }
}

export function ready(founder) {
  return Boolean(founder?.name.trim() && Object.hasOwn(matters, founder.matter) && founder.appearance);
}

export function firstBreath(story, allocate = identifier, placement = territory.birthCells, domain = territory) {
  requireValid(story?.phase === "genesis", "Le premier souffle a déjà eu lieu.");
  const { story: draft } = restore(JSON.stringify(story), placement, domain);
  const place = getPlace(draft.place, domain);
  const cells = placement(place, founderCount);
  requireValid(cells.length === founderCount && draft.founders.every(ready),
    "Choisissez un lieu utilisable et préparez six fiches complètes.");
  const people = draft.founders.map(({ name, matter, appearance }, index) =>
    initialResident(asResident(appearance, allocate()), name.trim(), { place: place.id, matter }, cells[index]));
  const world = createTerritoryGame(people, draft.rngState, domain);
  const { day, hour } = world.state;
  const event = { id: "premier-souffle", place: place.id, day, hour };
  const traces = Object.fromEntries(people.map(({ id }) => [id, event.id]));
  const born = {
    schema, version: 1, territory: domain.id, id: draft.id, phase: "living",
    event, traces, world: world.state,
  };
  return restore(JSON.stringify(born), placement, domain);
}

export function restore(raw, placement = territory.birthCells, domain = territory) {
  const story = JSON.parse(raw);
  const shared = ["schema", "version", "territory", "id", "phase"];
  requireValid(story?.schema === schema && story.version === 1 && story.territory === domain.id &&
    opaque(story.id), "Partie, territoire ou version non pris en charge.");
  if (story.phase === "genesis") {
    requireValid(exact(story, [...shared, "rngState", "place", "founders"]) &&
      validRng(story.rngState) && (story.place === null || usablePlace(story.place, domain)) &&
      Array.isArray(story.founders) && story.founders.length === founderCount, "Genèse invalide.");
    for (const founder of story.founders) if (founder !== null) validateFounder(founder);
    return { story, world: null };
  }
  const { event, traces } = story;
  requireValid(story.phase === "living" && exact(story, [...shared, "event", "traces", "world"]) &&
    exact(event, ["id", "place", "day", "hour"]) && event.id === "premier-souffle" &&
    usablePlace(event.place, domain) && event.day === initialTime.day && event.hour === initialTime.hour,
  "Événement fondateur invalide.");
  const world = restoreWorld(JSON.stringify(story.world), domain);
  const { people, day, hour } = world.state;
  requireValid(exact(traces, people.map(({ id }) => id)) &&
    people.every(({ id, name, origin }) => traces[id] === event.id && name === name.trim() &&
      origin.place === event.place && Object.hasOwn(matters, origin.matter)),
  "Traces d’éveil ou origines incohérentes.");
  const initialHour = day === initialTime.day && hour === initialTime.hour;
  requireValid(day > initialTime.day || hour >= initialTime.hour, "Horloge antérieure au premier souffle.");
  if (initialHour) {
    const cells = placement(getPlace(event.place, domain), founderCount);
    requireValid(people.every(({ position }, index) => territory.index(position) === cells[index]),
      "Placement de naissance incohérent.");
  }
  story.world = world.state;
  return { story, world };
}

export const snapshot = ({ story }) => JSON.stringify(story);
