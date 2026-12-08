import { passable as legacyPassable } from "../mp03-dev/territory.mjs";
import { exact } from "../mp05-dev/validation.mjs";
import { families, P01S, traits, validDispositions } from "./profile.mjs";

const object = (value) => value && Object.getPrototypeOf(value) === Object.prototype;
const fields = (value, allowed) => object(value) && Object.keys(value).every((key) => allowed.includes(key));
const entries = (value, test) => object(value) && Object.entries(value).every(([key, data]) => test(key, data));
const number = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
const integer = (value, min, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(value) && number(value, min, max);
const text = (value) => typeof value === "string" && value.length > 0 && value.length <= 2048;
const family = (key) => Object.hasOwn(families, key);
const dimensions = ["familiarity", "trust", "affinity", "attachment"];
const needs = ["water", "food"];
const statuses = ["completed", "failed", "interrupted", "refused", "deferred"];
const answers = ["accepted", "refused", "deferred"];

export const eventTypes = ["recognition", "social-request", "social-response", "social-introduction",
  "social-transmission", "social-execution", "social-transfer", "social-result", "social-death-seen"];

export function requireSocial(ok, message) {
  if (!ok) throw new Error("Sauvegarde MP07 invalide · " + message);
}

export function intention(value, actor, eventId, passable = legacyPassable) {
  const data = value.evidence?.social;
  return object(data) && family(data.kind) && text(data.key) && text(data.motive) &&
    data.peer === value.target && passable(data.cell) &&
    (data.episode === undefined || eventId(data.episode) && answers.includes(data.answer)) &&
    (value.socialEpisode === null || eventId(value.socialEpisode)) &&
    (data.destination === undefined || passable(data.destination)) &&
    Object.hasOwn(actor.social.identities, value.target);
}

export function holder(state, actor, portion) {
  const changed = state.social?.custody?.[portion.harvest];
  if (!changed) return undefined;
  return changed.owner === actor.id && changed.source === portion.source && changed.at === portion.at;
}

export function validate(state, base, { ids, when, eventId, resource, passable = legacyPassable, guidance }) {
  const { social } = state;
  requireSocial(exact(social, ["profile", "episodes", "custody"]) && social.profile === P01S.id &&
    object(social.episodes) && object(social.custody), "profil et format de la vie sociale");
  const recent = new Map(state.events.map((event) => [event.id, event]));
  const actorById = new Map(state.actors.map((actor) => [actor.id, actor]));
  const nameById = new Map(base.people.map((person) => [person.id, person.name]));
  const eventMatches = (id, type, predicate = () => true) =>
    eventId(id) && (!recent.has(id) || recent.get(id).type === type && predicate(recent.get(id)));
  const atMost = (at, max) => when(at) && at <= max;
  const preference = (entry) => exact(entry, ["value", "event", "at"]) && number(entry.value, -10, 10) &&
    eventId(entry.event) && when(entry.at);
  const knownResource = (key, entry) => resource(key) &&
    exact(entry, ["cell", "type", "speaker", "origin", "observed", "observedAt", "event", "at", "confirmation"]) &&
    entry.cell === state.resources[key].cell && entry.type === state.resources[key].type &&
    ids.has(entry.speaker) && entry.origin === "transmission" && when(entry.at) && eventId(entry.observed) &&
    entry.observed < entry.event && atMost(entry.observedAt, entry.at) && eventMatches(entry.event, "social-transmission",
      (event) => event.actor === entry.speaker && event.facts.resource === key) &&
    (entry.confirmation === null || exact(entry.confirmation, ["at", "event", "status"]) &&
      when(entry.confirmation.at) && entry.confirmation.at >= entry.at && eventId(entry.confirmation.event) &&
      ["available", "unavailable"].includes(entry.confirmation.status));

  function validEffect(effect) {
    if (effect === null) return true;
    if (!object(effect)) return false;
    if (guidance && effect.type === "propriété") return exact(effect, ["type", "event"]) && eventMatches(effect.event, "property-transmitted");
    if (effect.type === "compagnie") return exact(effect, ["type", "minutes"]) && integer(effect.minutes, durationMin);
    if (effect.type === "trajet") return exact(effect, ["type", "steps"]) && integer(effect.steps, 1);
    if (!ids.has(effect.beneficiary) || !needs.includes(effect.need) || !resource(effect.resource)) return false;
    if (effect.type === "accès") return exact(effect, ["type", "need", "beneficiary", "resource", "steps"]) &&
      integer(effect.steps, 1);
    return exact(effect, ["type", "event", "need", "beneficiary", "resource"]) &&
      (effect.type === "portion" ? eventMatches(effect.event, "social-transfer") :
        effect.type === "information" && eventMatches(effect.event, "social-transmission"));
  }
  const durationMin = P01S.duration.companyMin;

  for (const actor of state.actors) {
    const data = actor.social;
    requireSocial(exact(data, ["initial", "traits", "changes", "identities", "relations", "knowledge",
      "preferences", "strategies", "encounters", "memories", ...(Object.hasOwn(data ?? {}, "knowledgeSent") ? ["knowledgeSent"] : [])]) &&
      validDispositions(data.initial) && validDispositions(data.traits), "dispositions");
    requireSocial(entries(data.changes, (key, event) => Object.hasOwn(traits, key) &&
      eventMatches(event, "social-result")) && Object.keys(traits).every((key) =>
      data.initial[key] === data.traits[key] || Object.hasOwn(data.changes, key)), "causes des dispositions");
    const peer = (id) => ids.has(id) && id !== actor.id;
    requireSocial(entries(data.identities, (id, entry) => peer(id) &&
      exact(entry, ["firstAt", "recognition", "name", "introduction", "deathSeen"]) && when(entry.firstAt) &&
      eventMatches(entry.recognition, "recognition", (event) => event.actor === actor.id && event.target === id) &&
      (entry.deathSeen === null || actorById.get(id).death && eventMatches(entry.deathSeen, "social-death-seen",
        (event) => event.actor === actor.id && event.target === id)) &&
      (entry.name === null ? entry.introduction === null :
        entry.name === nameById.get(id) && eventMatches(entry.introduction, "social-introduction",
          (event) => event.actor === id && event.target === actor.id))), "reconnaissance et identité");
    requireSocial(entries(data.relations, (id, link) => Object.hasOwn(data.identities, id) &&
      exact(link, [...dimensions, "lastAt", "causes"]) && when(link.lastAt) &&
      dimensions.every((key) => integer(link[key], ["trust", "affinity"].includes(key) ? -100 : 0, 100)) &&
      entries(link.causes, (key, event) => dimensions.includes(key) && eventId(event))) &&
      Object.keys(data.identities).every((id) => Object.hasOwn(data.relations, id)), "relations orientées");
    requireSocial(entries(data.knowledge, (key, entry) => knownResource(key, entry) && peer(entry.speaker)) &&
      (data.knowledgeSent === undefined || entries(data.knowledgeSent, (id, sent) => peer(id) &&
        entries(sent, (key, event) => resource(key) && eventId(event)))), "connaissances transmises");
    requireSocial(exact(data.preferences, ["places", "tasks"]) &&
      entries(data.preferences.places, (key, entry) => String(Number(key)) === key && passable(Number(key)) && preference(entry)) &&
      entries(data.preferences.tasks, (key, entry) => ["drink", "eat"].includes(key) && preference(entry)) &&
      entries(data.strategies, (key, entry) => family(key) && preference(entry)) &&
      entries(data.encounters, (id, kinds) => peer(id) && entries(kinds, (key, entry) =>
        family(key) && exact(entry, ["at", "count", "event"]) && when(entry.at) && integer(entry.count, 1) &&
        eventId(entry.event))), "acquis et fréquentation");
    requireSocial(Array.isArray(data.memories) && data.memories.every((memory, i) =>
      exact(memory, ["event", "at", "peer", "kind", "role", "status", "context", "cell",
        "importance", "appraisal", "changes", "effect"]) && peer(memory.peer) &&
      eventMatches(memory.event, "social-result") && when(memory.at) && passable(memory.cell) &&
      family(memory.kind) && text(memory.context) && text(memory.appraisal) && statuses.includes(memory.status) &&
      ["initiateur", "destinataire", "bénéficiaire", "témoin"].includes(memory.role) &&
      ["significative", "marquante"].includes(memory.importance) &&
      entries(memory.changes, (key, value) => dimensions.includes(key) && integer(value, -15, 15)) &&
      validEffect(memory.effect) && (i === 0 || data.memories[i - 1].event < memory.event)), "souvenirs sociaux");
  }

  const pairs = new Set();
  for (const [key, episode] of Object.entries(social.episodes)) {
    requireSocial(exact(episode, ["id", "kind", "initiator", "recipient", "content", "motive",
      "requestedAt", "until", "stage", "response", "responseAt", "answer", "startedAt"]) &&
      key === String(episode.id) && family(episode.kind) && text(episode.motive) &&
      ids.has(episode.initiator) && ids.has(episode.recipient) && episode.initiator !== episode.recipient &&
      eventMatches(episode.id, "social-request", (event) => event.actor === episode.initiator &&
        event.target === episode.recipient && event.facts.kind === episode.kind) &&
      when(episode.requestedAt) && integer(episode.until, state.time, state.time + P01S.duration.coordinationLimit) &&
      fields(episode.content, ["resource", "observed", "need", "destination"]) &&
      (episode.content.destination === undefined || passable(episode.content.destination)) &&
      (episode.content.need === undefined || needs.includes(episode.content.need)) &&
      (episode.content.resource === undefined || resource(episode.content.resource) && eventId(episode.content.observed)),
    "épisode en cours");
    const { initiator, recipient, id, stage } = episode;
    const pair = [initiator, recipient].sort().join("/");
    const first = actorById.get(initiator);
    const second = actorById.get(recipient);
    requireSocial(!pairs.has(pair) && !first.death && !second.death &&
      first.intention?.socialEpisode === id && first.intention.target === recipient &&
      (stage === "waiting" ? episode.response === null && episode.responseAt === null &&
        episode.answer === null && episode.startedAt === null :
        ["execution", "coordination"].includes(stage) && second.intention?.socialEpisode === id &&
        second.intention.target === initiator && episode.response === "accepted" &&
        when(episode.startedAt) && atMost(episode.responseAt, episode.startedAt) &&
        fields(episode.answer, ["answer", "resource", "observed"]) && episode.answer.answer === "accepted" &&
        (episode.answer.resource === undefined || resource(episode.answer.resource) && eventId(episode.answer.observed))),
    "engagements et réponse");
    pairs.add(pair);
  }
  for (const person of state.actors) {
    const id = person.intention?.socialEpisode;
    requireSocial(!id || social.episodes[id], "intention sociale orpheline");
  }
  requireSocial(entries(social.custody, (harvest, transfer) => String(Number(harvest)) === harvest &&
    eventId(Number(harvest)) && exact(transfer, ["owner", "event", "source", "at"]) &&
    ids.has(transfer.owner) && resource(transfer.source) && when(transfer.at) &&
    actorById.get(transfer.owner).portion?.harvest === Number(harvest) &&
    eventMatches(transfer.event, "social-transfer", (event) => event.target === transfer.owner &&
      event.facts.portion === Number(harvest) && event.facts.source === transfer.source &&
      event.facts.harvestedAt === transfer.at)), "possession d’une portion transférée");
}
