import * as cognition from "../../cognition.js";
import * as village from "../../engine.js";
import * as material from "../v1/material-world.js";
import { deriveAdultSeeds } from "../../bio-yeux-01/adult-generator.mjs";
import { parseResident, skinResidentVersion } from "../../bio-yeux-01/resident.mjs";
import * as territory from "./territory.mjs";
import { experimentalAdult } from "./adults.mjs";

const Engine = village.default ?? globalThis.MicrocosmeEngine;
const Cognitive = cognition.default ?? globalThis.MicrocosmeCognition;
const { rng } = material.default ?? globalThis.MaterialWorld;
const schema = "microcosme.mp03-r01";
const names = ["Alix", "Basile", "Céleste", "Dorian", "Éloïse", "Félix"];
const tasks = [...Object.keys(Cognitive.labels), "observe", "done"];
const seed = "foret-des-sources-r01";
const rngInitial = 0x4ca13025;

export function identifier() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),
    (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function establish({ seeds = deriveAdultSeeds(seed, 6), names: labels = names,
  rngState = rngInitial, allocate = identifier, makeResident = experimentalAdult } = {}) {
  const people = territory.places.flatMap((place, group) =>
    place.cells.map((cell, offset) => {
      const i = group * 3 + offset;
      return {
        ...initialResident(makeResident({ id: allocate(), seed: seeds[i] }, i).resident,
          labels[i], { place: place.id, matter: place.matter }, cell),
        personality: { kindness: 50 + i * 6, curiosity: 60 },
      };
    }),
  );
  return createTerritoryGame(people, rngState);
}

export const initialTime = Object.freeze({ day: 1, hour: 8 });

export function initialResident(resident, name, origin, cell) {
  return {
    resident, name, origin, position: territory.position(cell),
    energy: 75, hunger: 15, task: "observe", target: null,
    reason: "Découvre la Forêt des Sources", food: 1,
  };
}

export function createTerritoryGame(people, rngState, domain = territory) {
  return openGame({
    schema, version: 1, territory: domain.id, ...initialTime,
    rngState, wood: 3, stock: domain.stockInitial(), people,
    laws: { hunger: 2, productivity: 2, social: 30 }, events: [],
    results: [], nextEvent: 1, witnessEvent: null,
  }, domain);
}

function attach(person) {
  Object.defineProperties(person, {
    id: { get: () => person.resident.identity.id },
    pos: {
      get: () => territory.index(person.position),
      set: (cell) => { person.position = territory.position(cell); },
    },
  });
}

function openGame(state, domain) {
  state.people.forEach(attach);
  const engine = Engine.create(state, () => rng(state), domain);
  return {
    state,
    step: engine.step,
    removeField: () => domain.witness ? engine.removeResource(domain.witness.cell) : 0,
  };
}

function check(condition, label) {
  if (!condition) throw new Error("Sauvegarde invalide · " + label);
}
const record = (v) => v && typeof v === "object" && !Array.isArray(v);
const keys = (v, list) => record(v) && Object.keys(v).length === list.length &&
  list.every((key) => Object.hasOwn(v, key));
const integer = (v, low = 0, high = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(v) && v >= low && v <= high;
const target = (v) => v === null || territory.inside(v);
const text = (v) => typeof v === "string" && v.length <= 2048;
const list = (v, max, valid) => Array.isArray(v) && v.length <= max && v.every(valid);
const terrainKinds = ["field", "tree", "home", "grass", "blocked"];

function validatePerson(p, ids, time, witnessEvent, domain) {
  check(keys(p, ["resident", "name", "origin", "position", "energy", "hunger", "task",
    "target", "reason", "food", "personality", "memory", "goal", "intention"]) ||
    (Object.hasOwn(p, "need") && keys(p, ["resident", "name", "origin", "position", "energy",
      "hunger", "task", "target", "reason", "food", "personality", "memory", "goal",
      "intention", "need"])), "structure de l’habitant");
  check(p.resident.version === skinResidentVersion, "canon adulte v2");
  parseResident(JSON.stringify(p.resident));
  check(text(p.name) && p.name.trim().length > 0 && keys(p.origin, ["place", "matter"]) &&
    domain.places.some((place) => place.id === p.origin.place) &&
    (p.origin.matter === null || text(p.origin.matter)), "profil et origine");
  check(keys(p.position, ["space", "x", "y"]) && domain.passable(territory.index(p.position)),
    "position impraticable");
  check(integer(p.energy, 0, 100) && integer(p.hunger, 0, 130) && integer(p.food) &&
    tasks.includes(p.task) && target(p.target) && text(p.reason) && text(p.goal) && p.goal.length > 0 &&
    (p.need === undefined || Object.hasOwn(Cognitive.labels, p.need)) &&
    keys(p.personality, ["curiosity", "kindness"]) && Object.values(p.personality).every((n) => integer(n, 0, 100)),
  "état simulé");
  const intent = p.intention;
  if (intent !== null) {
    check(keys(intent, ["task", "target", "need", "reason", "chosenAt", "status"]) &&
      Object.hasOwn(Cognitive.labels, intent.task) && Object.hasOwn(Cognitive.labels, intent.need) &&
      target(intent.target) && text(intent.reason) && integer(intent.chosenAt, 0, time) &&
      ["active", "completed", "failed"].includes(intent.status), "intention");
  }
  const m = p.memory;
  check(keys(m, ["places", "people", "events", "visited", "terrain", "experiences", "journal", "stock"]) &&
    list(m.places, territory.size, territory.inside) && list(m.visited, territory.size, domain.passable) &&
    m.visited.includes(territory.index(p.position)) &&
    list(m.events, 5, text) && keys(m.stock, ["wood"]) && integer(m.stock.wood),
  "mémoire de l’habitant");
  check(record(m.people) && Object.entries(m.people).every(([id, relation]) =>
    ids.has(id) && id !== p.resident.identity.id && keys(relation, ["name", "trust", "meetings"]) &&
    text(relation.name) && integer(relation.trust) && integer(relation.meetings)), "référence sociale");
  check(record(m.terrain) && Object.entries(m.terrain).every(([i, seen]) =>
    String(Number(i)) === i && territory.inside(Number(i)) &&
    keys(seen, ["kind", "observedAt", "revision"]) && terrainKinds.includes(seen.kind) &&
    integer(seen.observedAt, 0, time) && integer(seen.revision, 1)), "observations du terrain");
  check(record(m.experiences) && Object.entries(m.experiences).every(([key, event]) => {
    const [task, cell, extra] = key.split(":");
    return extra === undefined && Object.hasOwn(Cognitive.labels, task) &&
      String(Number(cell)) === cell && territory.inside(Number(cell)) &&
      keys(event, ["successes", "failures", "lastOutcome", "lastAt", "revision", "cause"]) &&
      integer(event.successes) && integer(event.failures) &&
      ["success", "failure"].includes(event.lastOutcome) && integer(event.lastAt, 0, time) &&
      integer(event.revision) && text(event.cause);
  }), "expériences");
  check(list(m.journal, 12, (entry) => (keys(entry, ["at", "type", "message"]) ||
      (keys(entry, ["at", "type", "message", "causeEvent"]) && entry.type === "revision" &&
        witnessEvent && entry.causeEvent === witnessEvent.id && entry.at >= witnessEvent.at)) &&
    integer(entry.at, 0, time) && ["revision", "discovery", "failure", "decision"].includes(entry.type) &&
    text(entry.message)), "journal individuel");
}

export function parseSave(raw, domain = territory) {
  const s = JSON.parse(raw);
  check(keys(s, ["schema", "version", "territory", "day", "hour", "rngState", "wood",
    "stock", "people", "laws", "events", "results", "nextEvent", "witnessEvent"]) &&
    s.schema === schema && s.version === 1 && s.territory === domain.id, "format ou version");
  check(integer(s.day, 1, 1000000000) && integer(s.hour, 0, 23) &&
    integer(s.rngState, 1, 0xffffffff) && integer(s.wood), "horloge ou hasard");
  check(keys(s.laws, ["hunger", "productivity", "social"]) &&
    s.laws.hunger === 2 && s.laws.productivity === 2 && s.laws.social === 30, "lois");
  check(keys(s.stock, domain.resources.map((r) => r.id)) &&
    domain.resources.every((r) => integer(s.stock[r.id], 0, r.stock)), "stock du territoire");
  check(Array.isArray(s.people) && s.people.length === 6, "six habitants requis");
  const ids = new Set(s.people.map((p) => p?.resident?.identity?.id));
  check(ids.size === 6 && [...ids].every((id) => typeof id === "string" && /^[0-9a-f]{32}$/.test(id)),
    "identité en double ou invalide");
  const time = (s.day - 1) * 24 + s.hour;
  s.people.forEach((p) => validatePerson(p, ids, time, s.witnessEvent, domain));
  check(list(s.events, 35, text) && integer(s.nextEvent, 1) && list(s.results, 120, (event) =>
    keys(event, ["id", "at", "actor", "task", "target", "outcome", "cause", "amount"]) &&
    integer(event.id, 1, s.nextEvent - 1) && integer(event.at, 0, time) &&
    (event.actor === null ? event.task === "remove" && domain.witness && event.target === domain.witness.cell :
      ids.has(event.actor) && Object.hasOwn(Cognitive.labels, event.task)) &&
    target(event.target) && ["success", "failure"].includes(event.outcome) &&
    text(event.cause) && integer(event.amount)), "résultats d’action");
  check(s.results.every((event, i) => event.id === s.nextEvent - s.results.length + i) &&
    (s.witnessEvent === null || (domain.witness && keys(s.witnessEvent, ["id", "at", "actor", "task", "target", "outcome", "cause", "amount"]) &&
      integer(s.witnessEvent.id, 1, s.nextEvent - 1) && integer(s.witnessEvent.at, 0, time) &&
      s.witnessEvent.actor === null && s.witnessEvent.task === "remove" &&
      s.witnessEvent.target === domain.witness.cell && s.witnessEvent.outcome === "success" &&
      s.witnessEvent.cause === "Champ retiré" && integer(s.witnessEvent.amount, 1, domain.witness.stock) &&
      s.stock[domain.witness.id] === 0 &&
      (s.witnessEvent.id < s.nextEvent - s.results.length ||
        JSON.stringify(s.results.find((event) => event.id === s.witnessEvent.id)) === JSON.stringify(s.witnessEvent)))),
  "références d’événements");
  return s;
}

export const snapshot = (game) => JSON.stringify(game.state);
export const restore = (raw, domain = territory) => openGame(parseSave(raw, domain), domain);
