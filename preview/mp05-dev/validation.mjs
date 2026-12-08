import * as territory from "../mp03-dev/territory.mjs";
import { cellWalkingMinutes, P01 } from "./profile.mjs";
import { neighbors, resources } from "./ecology.mjs";
import { taskNeeds } from "./cognition.mjs";
import { blockingCell, diagonalLength, legMinutes, walkingLeg } from "./mobility.mjs";
import { chronicleLimit, experienceTypes } from "./experience.mjs";

const object = (value) => value && Object.getPrototypeOf(value) === Object.prototype;
export const exact = (value, fields) => object(value) && Object.keys(value).length === fields.length &&
  fields.every((key) => Object.hasOwn(value, key));
export function requireValid(valid, message) {
  if (!valid) throw new Error("Sauvegarde MP05 invalide · " + message);
}
const int = (value, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(value) && value >= min && value <= max;
const number = (value, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  Number.isFinite(value) && value >= min && value <= max;
const text = (value) => typeof value === "string" && value.length <= 2048;
const sameRule = (rule, defaults) => Object.keys(defaults).every((key) => key === "effects" ?
  exact(rule.effects, Object.keys(defaults.effects)) &&
    Object.entries(defaults.effects).every(([need, gain]) => rule.effects[need] === gain) : rule[key] === defaults[key]);
const entries = (value, predicate) => object(value) && Object.entries(value).every(([key, data]) => predicate(key, data));
const reserves = ["water", "food", "energy", "health"];
const causes = ["water", "food"];
const tasks = [...Object.keys(taskNeeds), "explore", "wait"];
const needs = [...P01.needs, "curiosity"];
const types = Object.keys(P01.resources);
const status = ["available", "unavailable"];
const eventTypes = ["decision", "reservation", "outcome", "discovery", "revision", "harvest",
  "learning", "death", "portion-returned", "extinction", "remove-field", "terrain-revision"];

export function validateAutonomy(state, base, corrective = false, extension, domain = territory) {
  const { passable, witness: field, mechanics } = domain;
  requireValid(exact(state, ["version", "profile", "time", "startedAt", "rngState", "stock", "resources",
    "nextEvent", "events", "witnessEvent", "extinction", "actors", ...(extension ? ["social"] : []), ...(mechanics ? ["divine"] : []), ...(domain.guidance ? ["guidance"] : [])]) &&
    state.version === 1 && state.profile === P01.id, "version ou profil");
  const started = ((base.day - 1) * 24 + base.hour) * 60;
  requireValid(state.startedAt === started && int(state.time, started) &&
    int(state.rngState, 1, 0xffffffff) && int(state.nextEvent, 1), "chronologie ou hasard");
  requireValid(exact(state.stock, domain.resources.map(({ id }) => id)) &&
    domain.resources.every(({ id }) => int(state.stock[id], 0, base.stock[id])) &&
    domain.resources.every(({ id }) => id === field?.id || state.stock[id] === base.stock[id]),
  "stock hérité");
  const ids = new Set(base.people.map(({ id }) => id));
  const when = (at, low = started) => int(at, low, state.time);
  const eventId = (id) => int(id, 1, state.nextEvent - 1);
  const event = (value) => object(value) && eventId(value.id) && when(value.at) &&
    (eventTypes.includes(value.type) || corrective && experienceTypes.includes(value.type) ||
      extension?.eventTypes.includes(value.type) || mechanics?.eventTypes.includes(value.type) || domain.guidance?.eventTypes.includes(value.type)) && (value.actor === null || ids.has(value.actor)) &&
    (value.target === null || text(value.target)) && object(value.facts) &&
    (value.because === undefined || int(value.because, 1, value.id - 1));

  requireValid(Array.isArray(state.events) && state.events.length === Math.min(120, state.nextEvent - 1) &&
    state.events.every((entry, i) => event(entry) &&
      entry.id === state.nextEvent - state.events.length + i &&
      (i === 0 || state.events[i - 1].at <= entry.at)), "registre causal");
  const agrees = (value) => value.id < state.nextEvent - state.events.length ||
    JSON.stringify(state.events.find(({ id }) => id === value.id)) === JSON.stringify(value);
  const witness = state.witnessEvent;
  requireValid(!field ? witness === null : witness === null ? state.stock[field.id] === base.stock[field.id] :
    event(witness) && agrees(witness) && witness.type === "remove-field" && witness.actor === null &&
    witness.target === field?.id && witness.facts.cell === field.cell &&
    witness.facts.amount === base.stock[field?.id] && witness.facts.amount > 0 &&
    state.stock[field?.id] === 0, "témoin hérité");

  const reconstructed = mechanics?.validate(state, domain, { ids, when, eventId, event, agrees });
  const expected = new Map((domain.sites ?? resources).map((source) => [source.id, source]));
  const held = new Set();
  requireValid(entries(state.resources, (id, value) => {
    const site = expected.get(id);
    const dropped = /^fruit-depose:([1-9][0-9]*)$/.exec(id);
    if (!exact(value, ["id", "type", "cell", "rule", "stock", "reservations", "nextRenewal"]) ||
        id !== value.id || !passable(value.cell) ||
        (site ? site.cell !== value.cell || site.type !== value.type :
          !dropped || !eventId(Number(dropped[1])) || value.type !== "shrub")) return false;
    const { rule } = value;
    const defaults = reconstructed?.[id]?.rule ?? { ...P01.resources[value.type], ...site?.properties };
    const validRule = exact(rule, Object.keys(defaults)) && rule.mode === defaults.mode &&
      rule.task === defaults.task && int(rule.duration, 1) &&
      entries(rule.effects, (key, effect) => P01.needs.includes(key) && number(effect, 0, 100)) &&
      number(rule.effects[taskNeeds[rule.task]], Number.MIN_VALUE, 100);
    if (!validRule || (domain.sites && (site || mechanics) && !sameRule(rule, defaults))) return false;
    if (rule.mode === "flow") return value.stock === null && value.nextRenewal === null && exact(value.reservations, []);
    if (!int(rule.maxStock, 1) || !int(rule.initialStock, 0, rule.maxStock) ||
        (rule.task === "eat" && !int(rule.gather, 1)) || !int(rule.renewalMinutes) || !int(rule.renewalAmount) ||
        !int(value.stock, 0, reconstructed?.[id]?.stock ?? rule.maxStock) ||
        !entries(value.reservations, (actor, ref) => ids.has(actor) && eventId(ref)) ||
        Object.keys(value.reservations).length > value.stock) return false;
    if (dropped) return rule.maxStock === 1 && rule.renewalMinutes === 0 && value.nextRenewal === null;
    return int(value.nextRenewal, state.time + 1, state.time + rule.renewalMinutes) &&
      (value.nextRenewal - started) % rule.renewalMinutes === 0;
  }) && [...expected.keys()].every((id) => Object.hasOwn(state.resources, id)), "ressources et réservations");

  const resource = (id) => typeof id === "string" && Object.hasOwn(state.resources, id);
  const ground = (id) => typeof id === "string" && /^sol:[0-9]+$/.test(id) && passable(Number(id.slice(4)));
  const where = (id) => resource(id) || ground(id);
  const milestone = (entry, id) => {
    if (!event(entry) || !agrees(entry) || entry.actor !== id) return false;
    const { type, target, facts } = entry;
    switch (type) {
      case "discovery": return resource(target) && state.resources[target].type === facts.type;
      case "learning": return where(target) && P01.needs.includes(facts.need);
      case "decision": return tasks.includes(facts.task) && needs.includes(facts.need) && eventId(facts.evidence?.effect);
      case "outcome": return tasks.includes(facts.task) && text(facts.outcome) &&
        (facts.status === "failed" || facts.status === "completed" && !["explore", "wait"].includes(facts.task));
      case "terrain-revision": return Boolean(field) && target === field.id;
      case "death": return target === null;
      default: return false;
    }
  };
  const cellKey = (key) => String(Number(key)) === key && territory.inside(Number(key));
  const learned = (entry) => exact(entry, ["need", "estimate", "count", "firstAt", "at", "source", "origin", "result", "event"]) &&
    P01.needs.includes(entry.need) && number(entry.estimate, Number.MIN_VALUE, 100) &&
    int(entry.count, 1) && when(entry.at) && int(entry.firstAt, started, entry.at) &&
    where(entry.source) && entry.origin === "experience-directe" &&
    eventId(entry.result) && eventId(entry.event) && entry.event > entry.result;
  const distance = (entry, steps) => entry.distance === undefined || corrective &&
    number(entry.distance, steps - 1e-10, steps * diagonalLength + 1e-10);
  const memory = (m, id) => exact(m, ["terrain", "visited", "places", "effects", "categories", "failures", "routes", "people"]) &&
    entries(m.terrain, (key, entry) => cellKey(key) &&
      (exact(entry, ["kind", "at", "feature"]) || exact(entry, ["kind", "at", "feature", "event"])) &&
      ["field", "tree", "home", "grass", "blocked"].includes(entry.feature) &&
      entry.kind === (entry.feature === "blocked" ? "blocked" : "land") &&
      (!domain.sites || entry.feature === domain.kind(null, Number(key))) && when(entry.at, 0) &&
      (entry.event === undefined || eventId(entry.event))) &&
    entries(m.visited, (key, entry) => cellKey(key) && passable(Number(key)) &&
      exact(entry, ["at"]) && when(entry.at)) &&
    entries(m.places, (key, entry) => resource(key) &&
      exact(entry, ["cell", "type", "task", "status", "firstAt", "at", "event", "discovered"]) &&
      entry.cell === state.resources[key].cell && entry.type === state.resources[key].type &&
      entry.task === state.resources[key].rule.task && status.includes(entry.status) &&
      when(entry.at) && int(entry.firstAt, started, entry.at) && eventId(entry.event) &&
      int(entry.discovered, 1, entry.event)) &&
    entries(m.effects, (key, entry) => where(key) && learned(entry) && key === entry.source) &&
    entries(m.categories, (key, entry) => types.includes(key) && learned(entry) &&
      key === (resource(entry.source) ? state.resources[entry.source].type : "ground")) &&
    entries(m.failures, (key, entry) => (where(key) || key.startsWith("case:") && cellKey(key.slice(5))) &&
      exact(entry, ["at", "event", "outcome"]) && when(entry.at) && eventId(entry.event) && text(entry.outcome)) &&
    entries(m.routes, (key, entry) => where(key) && exact(entry, ["from", "steps", "at", "event", ...(Object.hasOwn(entry ?? {}, "distance") ? ["distance"] : [])]) &&
      passable(entry.from) && int(entry.steps, 1) && distance(entry, entry.steps) && when(entry.at) && eventId(entry.event)) &&
    entries(m.people, (key, entry) => ids.has(key) && key !== id && exact(entry, ["firstAt", "at", "cell"]) &&
      when(entry.at) && int(entry.firstAt, started, entry.at) && passable(entry.cell));
  const targetMatches = ({ task, target, cell }, person, historical) => {
    if (task === "rest") return target === "sol:" + cell;
    if (task === "explore" || task === "wait") return target === null;
    if (task === "social") return Boolean(extension) && ids.has(target) && target !== person.id;
    return resource(target) && state.resources[target].rule.task === task &&
      (historical || state.resources[target].cell === cell || (task === "eat" && person.portion?.source === target));
  };
  const phases = (action, intention, person, historical) => {
    if (action === null) return historical || intention.status === "chosen";
    if (!object(action)) return false;
    if (action.phase === "move") {
      if (!exact(action, ["phase", "elapsed", "next"]) || !passable(action.next)) return false;
      if (historical) return number(action.elapsed, 0, cellWalkingMinutes * (corrective ? diagonalLength : 1));
      if (!corrective) return number(action.elapsed, 0, cellWalkingMinutes) && neighbors(person.pos).includes(action.next);
      const leg = walkingLeg(person.pos, action.next);
      return leg && blockingCell(leg, passable) === undefined && number(action.elapsed, 0, legMinutes(person.pos, action.next));
    }
    if (action.phase === "rest") return intention.task === "rest" &&
      exact(action, ["phase", "elapsed", "gained"]) && int(action.elapsed) && number(action.gained, 0, 100) &&
      (historical || person.pos === intention.cell);
    if (action.phase === "social") return Boolean(extension) && intention.task === "social" &&
      exact(action, ["phase", "elapsed"]) && int(action.elapsed) && (historical || person.pos === intention.cell);
    if (!resource(intention.target)) return false;
    const source = state.resources[intention.target];
    if (action.phase === "gather") return intention.task === "eat" &&
      exact(action, ["phase", "elapsed", "reservation"]) && number(action.elapsed, 0, source.rule.gather) &&
      eventId(action.reservation) && (historical || (person.pos === source.cell && !person.portion &&
        source.reservations[person.id] === action.reservation && action.elapsed < source.rule.gather));
    const drink = intention.task === "drink";
    const reserved = drink && source.rule.mode === "stock";
    return action.phase === "consume" && exact(action, ["phase", "elapsed", ...(reserved ? ["reservation"] : [])]) &&
      (!reserved || eventId(action.reservation)) && int(action.elapsed, 0, source.rule.duration) &&
      (historical || action.elapsed < source.rule.duration &&
        (drink ? person.pos === source.cell && (!reserved || source.reservations[person.id] === action.reservation) :
          person.portion?.source === source.id));
  };
  const intention = (value, actor, historical) => {
    if (value === null) return true;
    const fields = ["task", "need", "target", "cell", "score", "evidence", "cause", "status",
      "at", "event", "from", "travelled", "action"];
    if (Object.hasOwn(value, "distance")) fields.push("distance");
    const social = extension && value.task === "social";
    if (social) fields.push("socialEpisode");
    if (historical) fields.push("outcome", "endedAt", "result");
    return exact(value, fields) && (social ? value.need === "company" && extension.intention(value, actor, eventId, passable) :
      tasks.includes(value.task) && needs.includes(value.need)) &&
      passable(value.cell) && targetMatches(value, actor, historical) &&
      number(value.score, 0, 100) && object(value.evidence) && text(value.evidence.knowledge) &&
      text(value.cause) && when(value.at) && eventId(value.event) && passable(value.from) &&
      int(value.travelled) && distance(value, value.travelled) && phases(value.action, value, actor, historical) &&
      (historical ? ["completed", "failed", "interrupted"].includes(value.status) && text(value.outcome) &&
        when(value.endedAt, value.at) && int(value.result, value.event + 1, state.nextEvent - 1)
        : ["chosen", "active"].includes(value.status));
  };
  requireValid(Array.isArray(state.actors) && state.actors.length === ids.size && state.actors.every((actor, i) => {
    if (!exact(actor, ["id", "pos", "body", "memory", "intention", "lastIntention", "portion", "death",
      "nextDecision", "critical", ...(Object.hasOwn(actor ?? {}, "chronicle") ? ["chronicle"] : []),
      ...(extension ? ["social"] : [])]) || actor.id !== base.people[i].id || !passable(actor.pos) ||
      !exact(actor.body, [...reserves, "deprivation"]) ||
      !reserves.every((reserve) => number(actor.body[reserve], 0, 100)) ||
      !exact(actor.body.deprivation, causes) || !Object.values(actor.body.deprivation).every((n) => number(n)) ||
      !memory(actor.memory, actor.id) || !int(actor.nextDecision, started, state.time + P01.decisionMinutes) ||
      !["", "water", "food", "water,food"].includes(actor.critical)) return false;
    const { death, portion, body, chronicle } = actor;
    if (chronicle !== undefined && (!corrective || !Array.isArray(chronicle) || chronicle.length > chronicleLimit ||
      !chronicle.every((entry, i) => milestone(entry, actor.id) &&
        (i === 0 || chronicle[i - 1].id < entry.id && chronicle[i - 1].at <= entry.at)))) return false;
    if (body.health > 0 ? death !== null : !exact(death, ["at", "event", "causes"]) ||
        !when(death.at) || !eventId(death.event) || !Object.keys(death.causes ?? {}).length ||
        !entries(death.causes, (key, n) => causes.includes(key) && number(n, Number.MIN_VALUE) &&
          n === body.deprivation[key]) || actor.intention !== null || portion !== null) return false;
    if (portion !== null) {
      if (!exact(portion, ["source", "harvest", "at"]) || !resource(portion.source) ||
          state.resources[portion.source].type !== "shrub" || !when(portion.at) ||
          !eventId(portion.harvest) || held.has(portion.harvest)) return false;
      const recent = state.events.find(({ id }) => id === portion.harvest);
      const owner = extension?.holder(state, actor, portion);
      if (owner === false || recent && (recent.type !== "harvest" || !owner && recent.actor !== actor.id ||
          recent.target !== portion.source || recent.at !== portion.at)) return false;
      if (state.events.some(({ type, facts }) => type !== "harvest" && facts.harvest === portion.harvest)) return false;
      held.add(portion.harvest);
    }
    return intention(actor.intention, actor, false) && intention(actor.lastIntention, actor, true) &&
      (state.time !== started || actor.pos === base.people[i].pos);
  }), "habitants, mémoire et actions");

  requireValid(Object.values(state.resources).every(({ id, reservations }) =>
    Object.entries(reservations).every(([actorId, reservation]) => {
      const current = state.actors.find((actor) => actor.id === actorId)?.intention;
      return current?.target === id && current.action?.reservation === reservation &&
        (current.action.phase === "gather" || current.task === "drink" && current.action.phase === "consume");
    })), "réservation orpheline");
  const extinct = state.actors.every(({ death }) => death);
  const end = state.extinction;
  requireValid(extinct ? event(end) && agrees(end) && end.type === "extinction" && end.actor === null &&
    Array.isArray(end.facts.deaths) && end.facts.deaths.length === ids.size &&
    state.actors.every((actor, i) => actor.death.event === end.facts.deaths[i]) : end === null, "extinction");
  extension?.validate(state, base, { ids, when, eventId, resource, passable, guidance: domain.guidance });
  return state;
}
