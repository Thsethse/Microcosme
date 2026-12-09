import { exact, requireValid } from "../mp05-dev/validation.mjs";
import { inside } from "../mp03-dev/territory.mjs";
import { visibleCells } from "../mp05-dev/ecology.mjs";
import { disposition } from "../mp07-dev/profile.mjs";
import { J03 } from "./profile.mjs";
import { night } from "./rest.mjs";
import { catalog, factsOf, keyFor, skills } from "./knowledge.mjs";
import { intentKey, receiptChance } from "./interventions.mjs";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const entries = (value, test) => value && Object.getPrototypeOf(value) === Object.prototype &&
  Object.entries(value).every(([key, item]) => test(key, item));
const number = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
const check = (condition, name) => requireValid(condition, "J03 · " + name);
const statuses = ["reçu", "non reçu", "reporté", "suivi", "refusé", "découverte", "suivi terminé"];
const limits = new WeakMap();

function replay(ledger) {
  if (!limits.has(ledger)) limits.set(ledger, {
    places: {}, beacons: {}, pending: {}, attempts: new Map(), sleeps: new Map(), wakes: new Map(), sleeping: new Map(), rewards: new Set(), last: 0, lastResolution: null,
  });
  return limits.get(ledger);
}

function subject(domain, data, id) {
  return domain.sites.find((site) => site.id === id) ?? domain.trees.find((tree) => tree.id === id) ??
    (Object.hasOwn(data.places, id) ? data.places[id] : undefined);
}

export function validCommand(ledger, entry, domain) {
  const [id, branch] = entry.key.split("/");
  if (!Object.hasOwn(J03.projects, branch)) return true;
  const data = replay(ledger);
  const object = branch === "beacon" ? subject(domain, data, data.beacons[id]?.target) : data.places[id];
  return object && object.active !== false;
}

export function validateAccount(ledger, entry, domain, state, checks) {
  const data = replay(ledger);
  const recent = state.events.find((event) => event.id === (entry.event ?? entry.proof?.id));
  const { eventId, ids } = checks;
  const { action, at } = entry;
  const event = (type, actor, target, because, facts) => {
    const id = entry.event ?? entry.proof?.id;
    const valid = eventId(id) && id > data.last && (!recent || recent.at === at && recent.type === type &&
      recent.actor === actor && recent.target === target && (because === undefined || recent.because === because) &&
      Object.entries(facts).every(([key, value]) => same(recent.facts[key], value)));
    if (valid) data.last = id;
    return valid;
  };
  const fields = (...names) => exact(entry, ["at", "kind", "action", ...names]);
  const choose = (id, property) => {
    const object = subject(domain, data, id);
    return object && object.active !== false && (property === null || Object.hasOwn(catalog(domain, object), property));
  };
  switch (action) {
    case "place": {
      const { cell, place, actor } = entry;
      if (!fields("place", "cell", "event", "actor") || !inside(cell) || !ids.has(actor) || place !== "repos:" + cell ||
          Object.hasOwn(data.places, place) || !event("rest-created", actor, place, undefined, { cell })) return false;
      data.places[place] = { id: place, cell, type: "rest", active: true, at, event: entry.event, invalidated: null };
      return true;
    }
    case "invalidate": {
      const { place, cell } = entry;
      const site = data.places[place];
      if (!fields("place", "cell", "event") || !site?.active || cell !== site.cell || domain.passable(cell) ||
          !event("rest-invalidated", null, place, site.event, { cell })) return false;
      site.active = false;
      site.invalidated = entry.event;
      return true;
    }
    case "sleep": {
      const { actor, place, cell, decision } = entry;
      if (!fields("actor", "place", "cell", "event", "decision") || !ids.has(actor) || !inside(cell) ||
          data.sleeping.has(actor) || !eventId(decision) || decision >= entry.event ||
          (place === null ? night(at) : !night(at) || !data.places[place]?.active || data.places[place].cell !== cell) ||
          !event("sleep-start", actor, place, decision, { cell, voluntary: place !== null })) return false;
      const sleep = { actor, place, at, cell, event: entry.event, decision };
      data.sleeps.set(entry.event, sleep);
      data.sleeping.set(actor, sleep);
      return true;
    }
    case "wake": {
      const { actor, place, sleep, outcome, extra, reason } = entry;
      const start = data.sleeping.get(actor);
      if (!fields("actor", "place", "event", "sleep", "outcome", "extra", "reason") || !start ||
          start.event !== sleep || start.place !== place || !eventId(outcome) || outcome <= sleep || outcome >= entry.event ||
          !number(extra, 0, (place ? (at - start.at) * J03.rest.recovery / 60 : 0) + 1e-8) ||
          !event("sleep-end", actor, place, outcome, { start: sleep, minutes: at - start.at, extra, reason })) return false;
      data.wakes.set(entry.event, entry);
      data.sleeping.delete(actor);
      return true;
    }
    case "beacon": {
      const { key, target, property } = entry;
      if (!fields("key", "target", "property", "event") || !choose(target, property) ||
          key !== "balise:" + intentKey(target, property) || Object.hasOwn(data.beacons, key) ||
          !event("guidance-created", null, target, undefined, { mode: "beacon", key, property })) return false;
      data.beacons[key] = { key, id: entry.event, target, property, activation: null };
      return true;
    }
    case "activation": {
      const beacon = data.beacons[entry.key];
      if (!fields("key", "event") || !beacon || !choose(beacon.target, beacon.property) ||
          !ledger.projects[entry.key + "/beacon"]?.active || !event("guidance-activated", null,
            beacon.target, beacon.id, { key: entry.key })) return false;
      beacon.activation = entry.event;
      return true;
    }
    case "reserve": {
      const { id, target, property, mode, actor, via } = entry;
      if (!fields("id", "target", "property", "mode", "actor", "event", "via") || id !== entry.event ||
          !["dream", "sign"].includes(mode) || !choose(target, property) ||
          (mode === "dream" ? !ids.has(actor) || Object.values(data.pending).some((order) => order.actor === actor) : actor !== null) ||
          state.actors.find((person) => person.id === actor)?.death?.at <= at ||
          ledger.balance().available < J03[mode].reserve ||
          via !== null && (mode !== "dream" || data.beacons[via]?.target !== target ||
            data.beacons[via].property !== property || !ledger.projects[via + "/beacon"]?.active)) return false;
      const until = at + J03[mode].duration;
      if (!event("guidance-created", actor, target, undefined, { mode, property, until, via })) return false;
      data.pending[id] = { id, at, until, mode, target, property, actor, via };
      return true;
    }
    case "release": {
      const order = data.pending[entry.id];
      const { reason } = entry;
      if (!fields("id", "reason", "event") || !order || !ledger.reservations.has(entry.id)) return false;
      const witnesses = [...data.attempts.values()].filter((attempt) => attempt.cause === order.id);
      if (!(reason === "Annulé" && at < order.until || reason === "Délai écoulé" && at === order.until ||
          reason === "Cible devenue impraticable" && data.places[order.target]?.active === false ||
          reason === "Habitant décédé" && order.mode === "dream" &&
            state.actors.find(({ id }) => id === order.actor)?.death?.at === at ||
          reason === "Tentative pendant le sommeil" && witnesses.length === 1 && order.mode === "dream" ||
          reason === "Tentative auprès des témoins éveillés" && witnesses.length > 0 && order.mode === "sign" ||
          reason === "Aucun témoin éveillé à portée" && witnesses.length === 0 && order.mode === "sign" && at > order.at) ||
          !event("guidance-resolved", order.actor, order.target, order.id, { mode: order.mode, reason })) return false;
      data.lastResolution = { id: entry.event, at, type: "guidance-resolved", actor: order.actor, target: order.target,
        because: order.id, facts: { mode: order.mode, reason } };
      delete data.pending[entry.id];
      return true;
    }
    case "attempt": {
      const { cause, mode, actor, cell, accepted, sleep, bonus } = entry;
      const order = mode === "beacon" ? Object.values(data.beacons).find(({ activation }) => activation === cause) :
        data.pending[cause];
      const person = state.actors.find(({ id }) => id === actor);
      const site = order && subject(domain, data, order.target);
      const sleeper = data.sleeping.get(actor);
      const effectiveBonus = sleeper?.place && ledger.projects[sleeper.place + "/reception"]?.active ?
        J03.rest.receptivity : 0;
      const receptivity = person && disposition(["J03", domain.data.seed, actor, state.actors.indexOf(person), "receptivity"]);
      if (!fields("event", "cause", "mode", "actor", "cell", "accepted", "sleep", "bonus") ||
          !order || !person || !site || site.active === false || !domain.passable(cell) ||
          (mode === "dream" ? order.mode !== mode || order.actor !== actor || sleep !== sleeper?.event || sleeper?.cell !== cell || bonus !== effectiveBonus :
            sleeper || sleep !== null || bonus !== 0 || !visibleCells(cell, domain.passable).has(site.cell) ||
            (mode === "sign" ? order.mode !== mode : !ledger.projects[order.key + "/beacon"]?.active)) ||
          (order.at !== undefined && (at <= order.at || at >= order.until)) ||
          accepted !== (receiptChance(domain.data.seed, cause, actor) < Math.min(100, receptivity + bonus)) ||
          [...data.attempts.values()].some((item) => item.cause === cause && item.actor === actor) ||
          !event("guidance-attempt", actor, order.target, cause, { mode, accepted, property: order.property, cell,
            ...(mode === "dream" ? { sleep } : {}) })) return false;
      data.attempts.set(entry.event, { cause, mode, actor, cell, accepted, sleep, bonus, at,
        target: order.target, property: order.property });
      return true;
    }
    case "award": {
      const { proof } = entry;
      if (!fields("proof") || !proof || !ids.has(proof.actor) || !eventId(proof.confirmation) || proof.at !== at ||
          proof.amount !== 1 || !eventId(proof.cause) || proof.cause >= proof.confirmation || proof.confirmation >= proof.id ||
          data.rewards.has(proof.key) || !subject(domain, data, proof.source)) return false;
      const { id, at: time, actor, source, confirmation, ...facts } = proof;
      const result = state.events.find((item) => item.id === confirmation);
      if (facts.type === "recovery") {
        if (!exact(facts, ["type", "key", "cause", "extra", "amount"]) || facts.key !== "sleep:" + facts.cause ||
            !number(facts.extra, J03.rest.benefit - 1e-8, 100) || !data.places[source] ||
            data.wakes.get(confirmation)?.actor !== actor || data.wakes.get(confirmation).place !== source ||
            data.wakes.get(confirmation).extra !== facts.extra || data.wakes.get(confirmation).sleep !== facts.cause ||
            result && (result.type !== "sleep-end" || result.actor !== actor || result.target !== source ||
              result.facts.start !== facts.cause || result.facts.extra !== facts.extra)) return false;
      } else {
        const attempt = data.attempts.get(facts.cause);
        if (!exact(facts, ["type", "key", "cause", "property", "followed", "amount"]) || facts.type !== "discovery" ||
            !attempt?.accepted || attempt.actor !== actor || attempt.target !== source ||
            facts.property !== (attempt.property ?? "position") ||
            facts.key !== "guide:" + attempt.cause + ":" + actor + ":" + facts.property ||
            !eventId(facts.followed) || facts.followed <= facts.cause || facts.followed >= confirmation ||
            result && (result.type !== "property-discovered" || result.actor !== actor || result.target !== source ||
              result.facts.property !== facts.property)) return false;
      }
      if (!event("guidance-recognition", actor, source, confirmation, facts)) return false;
      data.rewards.add(proof.key);
      return true;
    }
    default: return false;
  }
}

export function validate(state, domain, checks, ledger) {
  const { guidance } = state;
  const saved = replay(ledger);
  const { ids, when, eventId, event, agrees } = checks;
  const recent = new Map(state.events.map((item) => [item.id, item]));
  const matches = (id, type, actor, target) => eventId(id) && (!recent.has(id) ||
    recent.get(id).type === type && recent.get(id).actor === actor && recent.get(id).target === target);
  check(exact(guidance, ["people", "places", "orders", "beacons", "lastResolution", ...(domain.guidance.prayerRules ? ["cl"] : [])]) &&
    exact(guidance.people, [...ids]) &&
    same(guidance.places, saved.places) && same(guidance.orders, saved.pending) &&
    same(guidance.beacons, saved.beacons) && same(guidance.lastResolution, saved.lastResolution) &&
    Object.values(guidance.orders).every((order) => order.until > state.time && (order.actor === null ||
      !state.actors.find(({ id }) => id === order.actor).death)) &&
    Object.values(guidance.places).every((site) => site.active === domain.passable(site.cell)), "objets et réservations");
  check(state.actors.every((person, index) => {
    const id = person.id;
    const data = guidance.people[id];
    if (!exact(data, ["receptivity", "anchor", "sleep", "knowledge", "sent", "skills", "beacons", "hints", "status"]) ||
        data.receptivity !== disposition(["J03", domain.data.seed, id, index, "receptivity"]) ||
        data.anchor !== null && !domain.passable(data.anchor)) return false;
    if (data.sleep) {
      const sleep = data.sleep;
      if (!exact(sleep, ["place", "event", "at", "extra"]) || (sleep.place !== null && (!guidance.places[sleep.place]?.active ||
          guidance.places[sleep.place].cell !== person.pos)) || person.intention?.task !== "rest" ||
          person.intention.action?.phase !== "rest" || (sleep.place !== null && !person.intention.evidence.sleep) ||
          !matches(sleep.event, "sleep-start", id, sleep.place) || !when(sleep.at, person.intention.at) ||
          saved.sleeping.get(id)?.event !== sleep.event || saved.sleeping.get(id).at !== sleep.at ||
          !number(sleep.extra, 0, Math.min(100, (state.time - sleep.at) * J03.rest.recovery / 60) + 1e-8)) return false;
    } else if (data.sleep !== null || saved.sleeping.has(id)) return false;
    if (!entries(data.knowledge, (key, fact) => {
      if (!exact(fact, ["subject", "property", "value", "source", "status", "event", "at", "origin", "speaker", "received"]) ||
          key !== keyFor(fact.subject, fact.property) || !when(fact.at) ||
          ![fact.origin, fact.received].every((ref) => ref === null || eventId(ref) && ref < fact.event) ||
          fact.speaker !== null && (fact.speaker === id || !ids.has(fact.speaker))) return false;
      const object = subject(domain, guidance, fact.subject);
      if (!object || !Object.hasOwn(catalog(domain, object), fact.property)) return false;
      const value = factsOf(domain, object)[fact.property];
      if (value !== undefined ? fact.value !== value : !number(fact.value, Number.MIN_VALUE, 100)) return false;
      const type = fact.status === "confirmed" ? "property-discovered" :
        fact.status === "obsolete" ? "property-obsolete" : fact.source === "social" ? "property-transmitted" : "guidance-attempt";
      return ["confirmed", "reported", "obsolete"].includes(fact.status) &&
        ["observation", "experience", "social", "divine"].includes(fact.source) &&
        matches(fact.event, type, id, fact.subject) &&
        (fact.status !== "obsolete" || object.active === false) &&
        (fact.status !== "reported" || fact.source === "social" && fact.speaker !== null ||
          fact.source === "divine" && saved.attempts.get(fact.event)?.accepted) &&
        (fact.status !== "confirmed" || ["observation", "experience"].includes(fact.source)) &&
        (!recent.has(fact.event) || fact.status === "obsolete" || fact.source === "divine" ||
          recent.get(fact.event).facts.property === fact.property && recent.get(fact.event).facts.value === fact.value);
    })) return false;
    if (!entries(data.sent, (peer, items) => ids.has(peer) && peer !== id && entries(items, (key, ref) =>
      Object.hasOwn(data.knowledge, key) && matches(ref, "social-request", id, peer)))) return false;
    if (!entries(data.skills, (skill, proof) => Object.hasOwn(skills, skill) &&
        exact(proof, ["at", "event"]) && when(proof.at) && eventId(proof.event) &&
        (!recent.has(proof.event) || recent.get(proof.event).actor === id &&
          (skill === "gather" ? recent.get(proof.event).type === "harvest" :
            recent.get(proof.event).type === "outcome" && recent.get(proof.event).facts.task === skill &&
            recent.get(proof.event).facts.status === "completed")))) return false;
    if (!entries(data.beacons, (key, seen) => Object.hasOwn(guidance.beacons, key) &&
        exact(seen, ["activation", "event"]) && eventId(seen.activation) && seen.event > seen.activation &&
        saved.attempts.get(seen.event)?.actor === id && saved.attempts.get(seen.event).cause === seen.activation)) return false;
    if (!entries(data.hints, (key, hint) => {
      const attempt = saved.attempts.get(hint?.event);
      return exact(hint, ["id", "event", "target", "property", "at", "mode", "status", "reason", "changed", "followed"]) &&
        key === String(hint.event) && attempt?.accepted && attempt.actor === id && hint.at === attempt.at &&
        hint.id === attempt.cause && hint.target === attempt.target && hint.mode === attempt.mode && hint.property === attempt.property &&
        statuses.includes(hint.status) && typeof hint.reason === "string" &&
        (hint.changed === hint.event || matches(hint.changed, "guidance-status", id, hint.target)) &&
        (hint.followed === null || matches(hint.followed, "decision", id, null) ||
          eventId(hint.followed) && ["drink", "eat"].includes(recent.get(hint.followed)?.facts.task));
    })) return false;
    return data.status === null || exact(data.status, ["event", "at", "status", "reason", "target"]) &&
      eventId(data.status.event) && when(data.status.at) && statuses.includes(data.status.status) &&
      typeof data.status.reason === "string" && subject(domain, guidance, data.status.target);
  }), "habitants, provenance et sommeil");
  if (guidance.lastResolution) check(event(guidance.lastResolution) && agrees(guidance.lastResolution), "dernière résolution");
}
