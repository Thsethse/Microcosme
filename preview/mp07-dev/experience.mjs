import { bounded, level, P01S } from "./profile.mjs";

const { relationship } = P01S;

export const blankSocial = (initial) => ({
  initial: { ...initial }, traits: { ...initial }, changes: {},
  identities: {}, relations: {}, knowledge: {},
  preferences: { places: {}, tasks: {} }, strategies: {}, encounters: {},
  memories: [],
});

export function relative(actor, peer) {
  return actor.social.relations[peer] ??= {
    familiarity: 0, trust: 0, affinity: 0, attachment: 0, causes: {}, lastAt: null,
  };
}

function updateLink(actor, peer, changes, event, acquired) {
  const link = relative(actor, peer);
  const updated = {};
  for (const [dimension, change] of Object.entries(changes)) {
    const value = ["familiarity", "attachment"].includes(dimension) ?
      level(link[dimension] + change) : bounded(link[dimension] + change, 100);
    if (value === link[dimension]) continue;
    updated[dimension] = value - link[dimension];
    acquired?.(event, actor, dimension, peer, link.causes[dimension], link[dimension], value);
    link[dimension] = value;
    link.causes[dimension] = event.id;
    link.lastAt = event.at;
  }
  return updated;
}

export function recognize(actor, other, time, emit, acquired) {
  if (actor.social.identities[other.id]) return;
  const event = emit({ type: "recognition", actor: actor.id, target: other.id,
    facts: { cell: other.pos, origin: "perception" } });
  actor.social.identities[other.id] = { firstAt: time, recognition: event.id, name: null, introduction: null, deathSeen: null };
  updateLink(actor, other.id, { familiarity: relationship.recognition }, event, acquired);
}

export function learnPreference(actor, intention, event, acquired) {
  const { task } = intention;
  if (!["drink", "eat", "rest", "explore"].includes(task)) return;
  const { status, effect } = event.facts;
  if (status === "interrupted" || status === "completed" && !effect && task !== "explore") return;
  const value = status === "failed" ? -2 : task === "explore" ? 1 :
    (Object.values(effect).some((amount) => amount >= 5) ? 2 : 0);
  if (!value) return;
  const { places, tasks } = actor.social.preferences;
  const family = task === "explore" || task === "rest" ? places : tasks;
  const key = family === places ? String(intention.cell) : task;
  const previous = family[key];
  if (previous && event.at - previous.at < P01S.consolidation) return;
  const strength = bounded((previous?.value ?? 0) + value, 10);
  if (strength || previous) {
    acquired?.(event, actor, "preference", key, previous?.event, previous?.value ?? 0, strength);
  }
  if (strength) family[key] = { value: strength, event: event.id, at: event.at };
  else delete family[key];
}

export function experience(actor, peer, episode, event, role, time, acquired) {
  const { kind, status, effect } = event.facts;
  const social = actor.social;
  const traits = social.traits;
  if (role === "témoin") {
    if (status === "completed" && effect && ["portion", "accès"].includes(effect.type)) {
      social.memories.push({ event: event.id, at: time, peer, kind, role, status,
        context: episode.motive, cell: event.facts.cell, importance: "significative",
        appraisal: "entraide observée", changes: {}, effect });
    }
    return;
  }
  const link = social.relations[peer];
  if (!link) return;
  const previous = social.encounters[peer]?.[kind];
  const repeated = previous && time - previous.at < P01S.consolidation;
  const success = status === "completed";
  const reliable = effect && ["portion", "accès"].includes(effect.type);
  const consequential = reliable || effect?.type === "information";
  const beneficiary = effect?.beneficiary === actor.id;
  const marked = success && reliable && beneficiary && actor.body[effect.need] < relationship.markedNeed;
  const importance = marked ? "marquante" : success && (consequential ||
    kind === "company" && link.familiarity >= relationship.familiar) ? "significative" : "ordinaire";
  const changes = {};
  let appraisal = status;
  if (success && !repeated) {
    changes.familiarity = consequential ? relationship.usefulEncounter : relationship.encounter;
    appraisal = "contact utile";
    if (reliable && beneficiary) changes.trust = marked ? relationship.trustMarked : relationship.trustUseful;
    if (reliable && beneficiary && link.familiarity >= relationship.familiar) changes.attachment = marked ? relationship.attachmentMarked : relationship.attachment;
    if (kind === "company") {
      changes.affinity = traits.sociability >= 35 ? (importance === "significative" ? relationship.sharedAffinity : relationship.affinityOrdinary) : relationship.affinityWeariness;
      if (changes.affinity > 0 && link.affinity >= 6) changes.attachment = relationship.attachment;
      appraisal = changes.affinity > 0 ? "compagnie appréciée" : "compagnie fatigante";
    }
  } else if (status === "failed" && episode.response === "accepted" && role === "bénéficiaire" && !repeated) {
    changes.trust = relationship.trustFailed;
    appraisal = "engagement sans résultat";
  }
  const result = updateLink(actor, peer, changes, event, acquired);
  const encounter = social.encounters[peer] ??= {};
  if (repeated) previous.count++;
  else encounter[kind] = { at: time, count: 1, event: event.id };
  if (importance !== "ordinaire" || result.trust < 0) {
    if (!repeated || marked) social.memories.push({ event: event.id, at: time, peer, kind, role, status,
      context: episode.motive, cell: event.facts.cell, importance: result.trust < 0 ? "significative" : importance,
      appraisal, changes: result, effect: effect ?? null });
  }
  if (marked || reliable && success && !repeated) {
    const key = beneficiary ? "prudence" : "altruism";
    const next = level(traits[key] + (beneficiary ? -1 : 1));
    if (next !== traits[key]) {
      acquired?.(event, actor, "disposition", key, social.changes[key], traits[key], next);
      traits[key] = next;
      social.changes[key] = event.id;
    }
  }
  if ((reliable && success) || (["refused", "failed"].includes(status) && role === "initiateur")) {
    const strategy = social.strategies[kind];
    const value = bounded((strategy?.value ?? 0) + (success ? 2 : -1), 10);
    if (!repeated) {
      if (value || strategy) {
        acquired?.(event, actor, "strategy", kind, strategy?.event, strategy?.value ?? 0, value);
      }
      social.strategies[kind] = { value, at: time, event: event.id };
    }
  }
}
