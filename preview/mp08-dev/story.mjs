import * as mp07 from "../mp07-dev/story.mjs";
import { exact } from "../mp05-dev/validation.mjs";
import { createHistory, firstBreath, limits, references } from "./history.mjs";

export { candidatePoints, getPlace, incarnationCells, matters, worldView, newStory, finishRitual } from "../mp07-dev/story.mjs";

const schema = "microcosme.mp08-r01";
const invalid = () => { throw new Error("Patrimoine MP08 invalide ou version de partie incompatible."); };
const when = (at, state) => Number.isSafeInteger(at) && at >= state.startedAt && at <= state.time;
const positive = (value) => Number.isSafeInteger(value) && value > 0;
const record = (value) => value && typeof value === "object" && !Array.isArray(value);
const causalRef = (id, before) => positive(id) && id < before;

function validLinks(event, ids) {
  const { id, choice, acquisitions, facts } = event;
  if (facts.deaths !== undefined && (!Array.isArray(facts.deaths) || !facts.deaths.every((item) => causalRef(item, id)))) return false;
  if (choice !== undefined && (event.type !== "decision" ||
    !record(choice) || !Array.isArray(choice.factors) || !choice.factors.every((factor) => record(factor) &&
      typeof factor.kind === "string" && (factor.event == null || causalRef(factor.event, id))) ||
    !Array.isArray(choice.available) || !choice.available.every((item) => causalRef(item, id)))) return false;
  if (acquisitions !== undefined && (!Array.isArray(acquisitions) || !acquisitions.every((item) =>
    record(item) && ids.has(item.actor) && typeof item.kind === "string" && Array.isArray(item.origins) &&
    item.origins.length <= limits.origins && item.origins.every((origin) => causalRef(origin, id))))) return false;
  return references(event).every((ref) => causalRef(ref.id, id));
}

function receive(history, onEvent) {
  let people;
  return {
    onEvent(event) {
      history.record(event, people?.get(event.actor));
      onEvent?.(structuredClone(event));
    },
    bind(world) {
      if (world) people = new Map(world.state.people.map((person) => [person.id, person]));
    },
  };
}

function attach(session, history) {
  if (!session.world) return session;
  const { world } = session;
  const step = world.step;
  const removeField = world.removeField;
  world.step = () => { step(); history.settle(world); };
  world.removeField = () => {
    const amount = removeField();
    if (amount) history.settle(world);
    return amount;
  };
  if (world.guidance) {
    const workshop = world.guidance.prayerWorkshop;
    for (const [controls, key] of [[world.divine, "command"], [world.guidance, "create"], [world.guidance, "cancel"],
      ...(workshop ? [[workshop, "create"], [workshop, "cancel"]] : [])]) {
      const action = controls[key];
      controls[key] = (...args) => {
        const result = action(...args);
        if (result) history.settle(world);
        return result;
      };
    }
  }
  return { ...session, history };
}

export function incarnate(draft, allocate, onEvent, domain) {
  const history = createHistory();
  const trace = receive(history, onEvent);
  const session = mp07.incarnate(draft, allocate, trace.onEvent, history.hooks, domain);
  trace.bind(session.world);
  history.record(firstBreath(session.base));
  history.settle(session.world);
  return attach(session, history);
}

export function snapshot(session) {
  return JSON.stringify({ schema, simulation: JSON.parse(mp07.snapshot(session)), heritage: session.history?.snapshot() ?? null });
}

function validate(data, session) {
  if (!session.world) {
    if (data !== null) invalid();
    return;
  }
  const { world, base } = session;
  const { autonomy } = world;
  if (!exact(data, ["events", "groups", "unreadId", "lastCompaction"]) ||
    !Array.isArray(data.events) || data.events.length > limits.total + limits.overflow || !Array.isArray(data.groups) || data.groups.length > limits.groups ||
    !Number.isSafeInteger(data.unreadId) || data.unreadId < 1 || !when(data.lastCompaction, autonomy)) invalid();
  const ids = new Set(world.state.people.map(({ id }) => id));
  const events = new Map();
  let at = autonomy.startedAt;
  let numeric = 0;
  const origin = firstBreath(base);
  for (const event of data.events) {
    if (!event || !when(event.at, autonomy) || event.at < at || events.has(event.id) ||
      typeof event.type !== "string" || !record(event.facts) || !validLinks(event, ids) ||
      (event.actor !== null && !ids.has(event.actor)) ||
      !["marquant", "significatif", "ordinaire", "répétition"].includes(event.importance)) invalid();
    if (Number.isSafeInteger(event.id)) {
      if (event.id <= numeric || event.id >= autonomy.nextEvent) invalid();
      numeric = event.id;
    } else if (event.id === origin.id) {
      if (event.type !== origin.type || event.at !== origin.at || event.target !== origin.target ||
        JSON.stringify(event.facts) !== JSON.stringify(origin.facts)) invalid();
    } else {
      const subject = event.type === "renewal" ? event.target : event.actor;
      if (!["renewal", "critical", "recovery"].includes(event.type) ||
        event.id !== event.type + "/" + event.at + "/" + subject) invalid();
    }
    at = event.at;
    events.set(event.id, event);
  }
  if (!events.has(origin.id)) invalid();
  for (const person of world.state.people) {
    if (!person.death) continue;
    const fact = events.get(person.death.event);
    if (!fact || fact.type !== "death" || fact.actor !== person.id || fact.at !== person.death.at ||
      JSON.stringify(fact.facts.causes) !== JSON.stringify(person.death.causes)) invalid();
  }
  const keys = new Set();
  for (const group of data.groups) {
    const first = events.get(group?.first);
    const last = events.get(group?.last);
    if (!first || !last || keys.has(group.key) || first.group !== group.key || last.group !== group.key ||
      first.at > last.at || !Number.isSafeInteger(group.count) || group.count < 1) invalid();
    keys.add(group.key);
  }
}

export function restore(raw, onEvent, domain) {
  const data = JSON.parse(raw);
  if (!exact(data, ["schema", "simulation", "heritage"]) || data.schema !== schema) invalid();
  // MP07 still validates the entire authoritative simulation state.
  if (data.heritage !== null && (!Array.isArray(data.heritage?.events) || !Array.isArray(data.heritage.groups))) invalid();
  const history = createHistory(data.heritage);
  const trace = receive(history, onEvent);
  const session = mp07.restore(JSON.stringify(data.simulation), trace.onEvent, history.hooks, domain);
  validate(data.heritage, session);
  trace.bind(session.world);
  return attach(session, history);
}

// The only import accepted by this edition is an explicit MP08 copy.
export const importStory = restore;
