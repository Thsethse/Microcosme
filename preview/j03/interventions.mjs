import { reproducible, quality } from "../mp07-dev/profile.mjs";
import { catalog, keyFor } from "./knowledge.mjs";
import { J03 } from "./profile.mjs";
import { neighbors } from "../mp05-dev/ecology.mjs";
import { walkingDistance } from "../mp05-dev/mobility.mjs";

export const intentKey = (target, property) => target + ":" + (property ?? "orientation");
export const eventTypes = [
  "rest-created", "rest-invalidated", "sleep-start", "sleep-end", "property-discovered",
  "property-transmitted", "property-obsolete", "guidance-created", "guidance-attempt",
  "guidance-resolved", "guidance-status", "guidance-activated", "guidance-recognition",
];

export const receiptChance = (seed, attempt, person) =>
  reproducible(JSON.stringify(["J03", seed, attempt, person]))() * 100;

export function interventions({ state, domain, people, emit, mechanics, object, personal, rest, award }) {
  const { divine, guidance } = state;
  const { orders, beacons } = guidance;
  const { controls } = mechanics;
  const name = (id) => people.find((person) => person.id === id);
  const recent = (person, event, status, reason, target) => {
    personal(person).status = { event: event.id, at: event.at, status, reason, target };
  };

  function setStatus(person, hint, status, reason) {
    if (hint.status === status) return;
    const event = emit({ type: "guidance-status", actor: person.id, target: hint.target, because: hint.event,
      facts: { intervention: hint.id, status, reason } });
    hint.status = status;
    hint.reason = reason;
    hint.changed = event.id;
    recent(person, event, status, reason, hint.target);
  }

  function create(mode, target, property = null, actor = null) {
    const via = mode === "dream" && Object.hasOwn(beacons, target) ? target : null;
    if (via) {
      if (!divine.projects[via + "/beacon"]?.active) throw new Error("Cette balise est inactive.");
      target = beacons[via].target;
      property = beacons[via].property;
    }
    const subject = object(target);
    if (state.extinction || !subject || subject.active === false ||
        property !== null && !Object.hasOwn(catalog(domain, subject), property) ||
        !["beacon", "dream", "sign"].includes(mode) ||
        (mode === "dream" ? !name(actor) || name(actor).death : actor !== null)) throw new Error("Intention ou cible invalide.");
    if (mode === "beacon") {
      const key = "balise:" + intentKey(target, property);
      if (Object.hasOwn(beacons, key)) throw new Error("Une balise existe déjà pour cette intention.");
      const event = emit({ type: "guidance-created", actor: null, target,
        facts: { mode, property, key, cell: subject.cell } });
      beacons[key] = { key, id: event.id, target, property, activation: null };
      mechanics.account({ kind: "guidance", action: "beacon", key, target, property, event: event.id });
      return key + "/beacon";
    }
    const { reserve, duration } = J03[mode];
    if (controls.power().available < reserve) throw new Error("Puissance disponible insuffisante.");
    if (mode === "dream" && Object.values(orders).some((order) => order.actor === actor)) {
      throw new Error("Cet habitant a déjà un rêve en attente.");
    }
    const until = state.time + duration;
    const event = emit({ type: "guidance-created", actor, target, facts: { mode, property, until, via, cell: subject.cell } });
    orders[event.id] = { id: event.id, at: state.time, until, mode, target, property, actor, via };
    mechanics.account({ kind: "guidance", action: "reserve", mode, id: event.id, event: event.id, target, property, actor, via });
    return event.id;
  }

  function resolve(order, reason) {
    if (!Object.hasOwn(orders, order.id)) return false;
    const event = emit({ type: "guidance-resolved", actor: order.actor, target: order.target,
      because: order.id, facts: { mode: order.mode, reason } });
    mechanics.account({ kind: "guidance", action: "release", id: order.id, reason, event: event.id });
    delete orders[order.id];
    guidance.lastResolution = event;
    if (order.actor && reason !== "Tentative pendant le sommeil") {
      recent(name(order.actor), event, "non reçu", reason, order.target);
    }
    return true;
  }

  function cancel(id) {
    const order = orders[id];
    return order ? resolve(order, "Annulé") : false;
  }

  const original = controls.command;
  controls.command = (key, action, amount = null) => {
    const [target, branch] = key.split("/");
    const beacon = beacons[target];
    if (branch === "beacon" && (!beacon || object(beacon.target)?.active === false) ||
        ["recovery", "reception"].includes(branch) && !guidance.places[target]?.active) {
      throw new Error("Cible devenue indisponible.");
    }
    const changed = original(key, action, amount);
    if (changed && beacon && action === "activate") {
      const event = emit({ type: "guidance-activated", actor: null, target: beacon.target, because: beacon.id,
        facts: { key: beacon.key } });
      beacon.activation = event.id;
      mechanics.account({ kind: "guidance", action: "activation", key: beacon.key, event: event.id });
    }
    return changed;
  };

  function attempt(person, record, id, mode) {
    const subject = object(record.target);
    const memory = personal(person);
    const bonus = mode === "dream" && memory.sleep.place ? rest.estimates(guidance.places[memory.sleep.place]).reception : 0;
    const score = Math.min(100, memory.receptivity + bonus);
    const accepted = receiptChance(domain.data.seed, id, person.id) < score;
    const reason = accepted ? "Information perçue" : "Manifestation non interprétée";
    const event = emit({ type: "guidance-attempt", actor: person.id, target: subject.id, because: id,
      facts: { mode, accepted, reason, property: record.property, cell: person.pos,
        ...(mode === "dream" ? { sleep: memory.sleep.event } : {}) } });
    mechanics.account({ kind: "guidance", action: "attempt", event: event.id, cause: id, mode,
      actor: person.id, cell: person.pos, accepted, sleep: mode === "dream" ? memory.sleep.event : null, bonus });
    recent(person, event, accepted ? "reçu" : "non reçu", reason, subject.id);
    if (mode === "beacon") memory.beacons[record.key] = { activation: id, event: event.id };
    if (!accepted) return;
    const hint = { id, event: event.id, target: subject.id, property: record.property, at: event.at,
      mode, status: "reçu", reason, changed: event.id, followed: null };
    memory.hints[event.id] = hint;
    const fact = keyFor(subject.id, "position");
    if (!memory.knowledge[fact]) {
      memory.knowledge[fact] = { subject: subject.id, property: "position", value: subject.cell,
        source: "divine", status: "reported", at: event.at, event: event.id, origin: id, speaker: null, received: null };
    }
  }

  function advance() {
    for (const order of Object.values(orders)) {
      if (order.until <= state.time) resolve(order, "Délai écoulé");
      else if (object(order.target)?.active === false) resolve(order, "Cible devenue impraticable");
    }
  }

  const signsSeen = new Set();

  function perceive(person, visible) {
    if (rest.sleeping(person)) {
      const dream = Object.values(orders).find(({ actor, mode, at }) => mode === "dream" && actor === person.id && at < state.time);
      if (dream) {
        attempt(person, dream, dream.id, "dream");
        resolve(dream, "Tentative pendant le sommeil");
      }
      return;
    }
    for (const beacon of Object.values(beacons)) {
      const site = object(beacon.target);
      if (!site || site.active === false || !divine.projects[beacon.key + "/beacon"]?.active || !visible.has(site.cell) ||
          personal(person).beacons[beacon.key]?.activation === beacon.activation) continue;
      attempt(person, beacon, beacon.activation, "beacon");
    }
    for (const sign of Object.values(orders)) {
      if (sign.mode !== "sign" || sign.at >= state.time || !visible.has(object(sign.target).cell)) continue;
      signsSeen.add(sign.id);
      attempt(person, sign, sign.id, "sign");
    }
  }

  function resolveSigns() {
    for (const sign of Object.values(orders)) {
      if (sign.mode === "sign" && sign.at < state.time) resolve(sign,
        signsSeen.has(sign.id) ? "Tentative auprès des témoins éveillés" : "Aucun témoin éveillé à portée");
    }
    signsSeen.clear();
  }

  function departed(person) {
    for (const order of Object.values(orders)) {
      if (order.actor === person.id) resolve(order, "Habitant décédé");
    }
  }

  function proposals(person, list, isCritical, nightNow) {
    for (const hint of Object.values(personal(person).hints)) {
      if (["découverte", "refusé", "suivi terminé"].includes(hint.status)) continue;
      const subject = object(hint.target);
      if (subject.active === false) {
        setStatus(person, hint, "refusé", "Cible devenue impraticable");
        continue;
      }
      if (isCritical || rest.sleeping(person)) {
        setStatus(person, hint, "reporté", isCritical ? "Besoins vitaux prioritaires" : "Sommeil en cours");
        continue;
      }
      const knowledge = personal(person).knowledge[keyFor(hint.target, hint.property ?? "position")];
      if (knowledge?.status === "confirmed") {
        setStatus(person, hint, "refusé", "Propriété déjà connue par expérience");
        continue;
      }
      if (["hydration", "nourishment"].includes(hint.property)) {
        const use = list.find((item) => item.target === subject.id);
        if (use) {
          const value = J03.influence * personal(person).receptivity / 100;
          list.push({ ...use, score: Math.min(100, use.score + value),
            evidence: { ...use.evidence, guide: hint.event, influences: { ...use.evidence.influences,
              divine: { value, event: hint.event } } } });
          continue;
        }
      }
      if (nightNow) {
        setStatus(person, hint, "reporté", "Déplacement limité pendant la nuit");
        continue;
      }
      const { cell, type } = subject;
      const destinations = type === "tree" ? neighbors(cell).filter((near) =>
        person.memory.terrain[near]?.kind !== "blocked") : [cell];
      const destination = destinations.sort((a, b) => walkingDistance(person.pos, a) - walkingDistance(person.pos, b))[0];
      if (destination === undefined) continue;
      const traits = person.social.traits;
      const boost = J03.influence * personal(person).receptivity / 100;
      const score = 45 + traits.curiosity / 10 - walkingDistance(person.pos, destination) *
        (0.25 + traits.prudence / 125) + boost;
      list.push({ task: "explore", need: "curiosity", target: null, cell: destination,
        score: Math.max(0, score), evidence: { knowledge: "indication reçue", guide: hint.event,
          influences: { divine: { value: boost, event: hint.event } } } });
    }
  }

  function selected(person) {
    const evidence = person.intention.evidence.guide;
    const hint = personal(person).hints[evidence];
    if (!hint) return;
    hint.followed = person.intention.event;
    setStatus(person, hint, "suivi", "Intention retenue");
  }

  function discovered(person, subject, property, event, active = person.intention) {
    const hint = personal(person).hints[active?.evidence.guide];
    if (!hint || hint.followed !== active.event || hint.target !== subject.id ||
        (hint.property ?? "position") !== property) return;
    setStatus(person, hint, "découverte", "Propriété confirmée après avoir suivi l’indication");
    award(person, subject, event, { type: "discovery", key: "guide:" + hint.id + ":" + person.id + ":" + property,
      cause: hint.event, property, followed: hint.followed });
  }

  function finished(person, intention, event) {
    const hint = personal(person).hints[intention.evidence.guide];
    if (!hint || hint.status !== "suivi") return;
    if (event.facts.status === "completed" && hint.property !== null) {
      hint.followed = intention.event;
      // Trying a real use can confirm a property that visibility alone cannot show.
      return;
    }
    setStatus(person, hint, event.facts.status === "interrupted" ? "reporté" : "refusé", event.facts.outcome);
  }

  return { create, cancel, advance, perceive, resolveSigns, departed, proposals, selected, discovered, finished,
    receptivity(person) { return quality(personal(person).receptivity); } };
}
