import { vitalCritical } from "../mp05-dev/biology.mjs";
import { P01 } from "../mp05-dev/profile.mjs";

export const limits = Object.freeze({ recent: 180, significant: 280, marked: 120, groups: 96, origins: 4, total: 1600, overflow: 80 });
const lifecycle = new Set(["first-breath", "death", "extinction"]);
const familiesByType = {
  "first-breath": ["existence"], death: ["existence", "biologique"], extinction: ["existence"],
  critical: ["biologique"], recovery: ["biologique"], discovery: ["cognitive", "environnementale"],
  revision: ["cognitive", "environnementale"], "terrain-revision": ["cognitive", "environnementale"],
  renewal: ["environnementale"], "remove-field": ["environnementale"],
  experiment: ["cognitive"], learning: ["cognitive"], confirmation: ["cognitive"],
  recognition: ["sociale", "relationnelle"], "social-introduction": ["sociale", "cognitive"],
  "social-transmission": ["sociale", "cognitive"], "social-transfer": ["sociale"],
  "property-discovered": ["cognitive"], "property-transmitted": ["sociale", "cognitive"],
  "sleep-start": ["biologique"], "rest-created": ["environnementale"],
  "social-result": ["sociale"], "social-request": ["sociale"], "social-response": ["sociale"],
};

export function participants(event, ids) {
  return [...new Set([event.actor, event.target, ...(event.facts.participants ?? []),
    ...Object.values(event.facts.roles ?? {})].filter((id) => ids.has(id)))];
}

export function families({ type, facts, acquisitions = [] }) {
  if (type === "divine-recognition" || type === "guidance-recognition") return ["environnementale"];
  if (type === "harvest" && facts.stock === 0) return ["comportementale", "environnementale"];
  return [...new Set([...(familiesByType[type] ?? ["comportementale"]),
    ...(acquisitions.some(({ kind }) => ["trust", "affinity", "attachment"].includes(kind)) ? ["relationnelle"] : [])])];
}

const eventRef = (id) => Number.isSafeInteger(id) && id > 0;
const uniqueRefs = (refs) => [...new Set(refs.filter(eventRef))];
const acquisitionKey = ({ actor, kind, key }) => JSON.stringify([actor, kind, key]);

function captureChoice(person, candidate, trace) {
  const { evidence, target, task } = candidate;
  const { influences, effect, transmission, observed, social } = evidence;
  const terms = trace?.continuation ? trace.factors : evidence.factors;
  const factorRefs = Object.entries(trace?.continuation ? {} : influences ?? {})
    .map(([kind, { event, value }]) => ({ kind, event, value }));
  if (!trace?.continuation) {
    if (effect) factorRefs.push({ kind: "effet", event: effect, value: evidence.estimate });
    if (transmission) factorRefs.push({ kind: "transmission", event: transmission });
    else if (observed) factorRefs.push({ kind: "observation", event: observed });
    if (trace?.route) factorRefs.push({ kind: "trajet", event: trace.route });
    if (social?.observed) factorRefs.push({ kind: "information à transmettre", event: social.observed });
  }
  const available = uniqueRefs([
    person.memory.places[target]?.discovered, person.memory.effects[target]?.event,
    person.memory.routes[target]?.event, person.social.knowledge[target]?.event,
    ...Object.values(person.social.relations[target]?.causes ?? {}),
    person.social.preferences.tasks[task]?.event, person.social.preferences.places[candidate.cell]?.event,
    person.social.strategies[social?.kind]?.event,
  ]).filter((id) => !factorRefs.some(({ event }) => event === id));
  return {
    atCell: person.pos, reserves: Object.fromEntries(P01.needs.map((need) => [need, person.body[need]])),
    terms: terms ?? null, factors: factorRefs, available, request: social?.episode ?? null,
    continuation: Boolean(trace?.continuation),
  };
}

export function references(event) {
  const { because, type, facts, choice } = event;
  const links = [];
  if (eventRef(because)) {
    const kind = ["death", "revision", "decision"].includes(type) ? "chronologie" :
      type === "outcome" || type === "social-request" ? "intention" :
        type === "divine-recognition" ? "consommation effective" :
          ["experiment", "learning", "confirmation", "reservation", "harvest", "portion-returned"].includes(type) ?
            "cause directe" : "épisode attesté";
    links.push({ kind, id: because });
  }
  if (eventRef(choice?.request)) links.push({ kind: "sollicitation entendue", id: choice.request });
  if (eventRef(facts.social)) links.push({ kind: "résultat social", id: facts.social });
  if (eventRef(facts.effect?.event)) links.push({ kind: "effet attesté", id: facts.effect.event });
  if (type === "social-transmission" && eventRef(facts.observed)) links.push({ kind: "observation à la source", id: facts.observed });
  if (type === "property-transmitted" && eventRef(facts.origin)) links.push({ kind: "propriété observée", id: facts.origin });
  if (type === "guidance-recognition" && eventRef(facts.cause)) links.push({ kind: "intervention causale", id: facts.cause });
  if (type === "guidance-recognition" && eventRef(facts.followed)) links.push({ kind: "intention suivie", id: facts.followed });
  if (type === "cl-benefit" && eventRef(facts.proof?.discovery)) links.push({ kind: "découverte corroborée", id: facts.proof.discovery });
  if (type === "cl-benefit" && eventRef(facts.proof?.decision)) links.push({ kind: "intention suivie", id: facts.proof.decision });
  if (eventRef(facts.resolution)) links.push({ kind: "résolution du besoin", id: facts.resolution });
  if (eventRef(facts.harvest)) links.push({ kind: "portion prélevée", id: facts.harvest });
  if (eventRef(facts.portion)) links.push({ kind: "portion prélevée", id: facts.portion });
  if (eventRef(facts.death)) links.push({ kind: "cause directe", id: facts.death });
  for (const id of facts.deaths ?? []) links.push({ kind: "décès", id });
  for (const { previous } of event.acquisitions ?? []) {
    if (eventRef(previous)) links.push({ kind: "estimation antérieure", id: previous });
  }
  for (const factor of choice?.factors ?? []) {
    if (eventRef(factor.event)) links.push({ kind: "contribution historique", id: factor.event, factor: factor.kind });
  }
  return links;
}

function classify(event) {
  const { type, facts, critical, acquisitions = [], choice } = event;
  if (lifecycle.has(type) || type === "critical" || acquisitions.some(({ kind, before, after }) =>
    (kind === "trust" && Math.abs(after - before) >= 5) ||
    (kind === "attachment" && before < 12 && after >= 12))) return "marquant";
  if (["discovery", "learning", "recognition", "social-transmission", "social-transfer",
    "terrain-revision", "remove-field", "renewal", "recovery", "rest-created", "property-discovered",
    "property-transmitted", "guidance-attempt", "guidance-recognition", "cl-receive", "cl-benefit"].includes(type)) return "significatif";
  if (acquisitions.some(({ before, after, kind }) => before !== after && (kind === "effect" || kind === "category"))) return "significatif";
  if (type === "decision" && choice?.factors.some(({ event, kind }) =>
    event && kind !== "observation") &&
    (critical || choice.factors.some(({ kind }) => ["transmission", "confiance", "relation", "strategie"].includes(kind)))) return "significatif";
  if (["prayer", "prayer-closed", "divine-recognition"].includes(type) ||
      type === "harvest" && facts.stock === 0) return "significatif";
  if ((type === "outcome" && !facts.social) || type === "social-result") {
    if (type === "social-result" && (facts.effect || facts.status === "refused" ||
      acquisitions.some(({ kind }) => ["trust", "affinity", "attachment"].includes(kind)))) return "significatif";
    if (critical || facts.status === "failed" || facts.status === "interrupted" && facts.outcome !== "Intention réévaluée") return "significatif";
    if (facts.status === "completed" && !["explore", "wait"].includes(facts.task)) return "répétition";
  }
  return "ordinaire";
}

function groupKey(event) {
  const { type, actor, target, facts, at, critical, importance } = event;
  if (!["significatif", "répétition"].includes(importance) || !["outcome", "social-result"].includes(type)) return null;
  if (type === "social-result" && (facts.effect || event.acquisitions?.length) || facts.social) return null;
  return JSON.stringify([type, actor, target, facts.task ?? facts.kind, facts.status, facts.outcome, critical,
    Math.floor(at / P01.minutesPerDay)]);
}

function roots(person) {
  const { memory, social, intention, lastIntention } = person;
  const learned = [...Object.values(memory.effects), ...Object.values(memory.categories)];
  const reports = Object.values(social.knowledge);
  return uniqueRefs([
    intention?.event, lastIntention?.event, lastIntention?.result, person.portion?.harvest,
    ...Object.values(memory.places).flatMap(({ event, discovered }) => [event, discovered]),
    ...learned.flatMap(({ event, result }) => [event, result]),
    ...Object.values(memory.routes).map(({ event }) => event),
    ...reports.flatMap(({ event, observed, confirmation }) => [event, observed, confirmation?.event]),
    ...Object.values(social.identities).flatMap(({ recognition, introduction }) => [recognition, introduction]),
    ...Object.values(social.relations).flatMap(({ causes }) => Object.values(causes)),
    ...[...Object.values(social.preferences.tasks), ...Object.values(social.preferences.places)
      .sort((a, b) => b.at - a.at).slice(0, 18),
    ...Object.values(social.strategies), ...social.memories.slice(-12)].map(({ event }) => event),
    ...Object.values(social.changes),
  ]);
}

export function firstBreath(base) {
  const { id, day, hour, place } = base.event;
  return { id, at: ((day - 1) * 24 + hour) * 60, type: "first-breath", actor: null, target: place,
    facts: { participants: base.world.people.map((person) => person.id),
      origins: base.world.people.map(({ id, pos, origin }) => ({ id, cell: pos, matter: origin.matter })) },
    importance: "marquant" };
}

export function createHistory(saved = null) {
  const records = new Map((saved?.events ?? []).map((event) => [event.id, event]));
  const groups = new Map((saved?.groups ?? []).map((group) => [group.key, group]));
  const pending = new Map();
  const updated = new Set();

  let unreadId = saved?.unreadId ?? 0;
  let lastCompaction = saved?.lastCompaction ?? null;

  function record(event, person) {
    if (records.has(event.id)) return;
    const choice = event.type === "decision" ? pending.get(event.actor) : null;
    if (event.type === "decision") pending.delete(event.actor);
    const critical = person ? vitalCritical(person.body).join(",") : "";
    records.set(event.id, { ...event, critical, ...(choice ? { choice } : {}) });
    updated.add(event.id);
  }

  function acquired(event, person, kind, key, previous, before, after, source) {
    const entry = records.get(event.id);
    if (!entry) return;
    const item = { actor: person.id, kind, key, before: before ?? null, after };
    const prior = records.get(previous)?.acquisitions?.find((other) => acquisitionKey(item) === acquisitionKey(other));
    const estimateChanged = kind === "effect" || kind === "category";
    if (estimateChanged && previous) item.previous = previous;
    const contributing = estimateChanged ? [source] :
      [prior?.before === prior?.after && prior ? null : previous, ...(prior?.origins ?? [])];
    item.origins = uniqueRefs(contributing).slice(0, limits.origins);
    (entry.acquisitions ??= []).push(item);
  }

  const hooks = {
    choice(person, candidate, trace) { pending.set(person.id, captureChoice(person, candidate, trace)); },
    acquired,
    critical(person, urgency, at) {
      // The initial critical flag is empty, so a first noncritical minute is uneventful.
      const type = urgency ? "critical" : "recovery";
      record({ id: type + "/" + at + "/" + person.id, at, type, actor: person.id, target: null,
        facts: { before: person.critical, now: urgency, cell: person.pos } });
    },
    renewal({ id: target, cell, stock }, at) {
      record({ id: "renewal/" + at + "/" + target, at, type: "renewal", actor: null, target,
        facts: { cell, stock } });
    },
  };

  function compact(people) {
    const keep = new Set();
    function retain(id) {
      if (keep.size < limits.total && records.has(id)) keep.add(id);
    }
    const newest = [...records.values()].reverse();
    for (const { id, type } of newest) if (lifecycle.has(type)) retain(id);
    const rootsByPerson = people.map(roots);
    const depth = Math.max(...rootsByPerson.map((ids) => ids.length), 0);
    for (let i = 0; i < depth; i++) {
      for (const ids of rootsByPerson) retain(ids[i]);
    }
    for (const id of [...keep]) {
      const entry = records.get(id);
      for (const { id: ref } of references(entry)) retain(ref);
      for (const acquisition of entry.acquisitions ?? []) for (const origin of acquisition.origins) retain(origin);
    }
    for (const { first, last } of [...groups.values()].reverse()) {
      if (keep.size > limits.total - 2 && (!keep.has(first) || !keep.has(last))) continue;
      retain(first);
      retain(last);
    }
    for (const [importance, limit] of [["marquant", limits.marked], ["significatif", limits.significant]]) {
      const entries = newest.filter((event) => event.importance === importance && !event.group);
      for (const { id } of entries.slice(0, limit)) retain(id);
    }
    for (const { id } of newest.slice(0, limits.recent)) retain(id);
    for (let level = 0, frontier = [...keep]; level < 2 && keep.size < limits.total; level++) {
      const size = keep.size;
      for (const id of frontier) {
        const entry = records.get(id);
        for (const ref of references(entry)) retain(ref.id);
        for (const acquisition of entry.acquisitions ?? []) for (const origin of acquisition.origins) retain(origin);
      }
      frontier = [...keep].slice(size);
    }
    for (const { id } of newest) if (!keep.has(id)) records.delete(id);
    for (const [key, { first, last }] of groups) if (!keep.has(first) || !keep.has(last)) groups.delete(key);
  }

  function settle(world) {
    for (const id of updated) {
      const event = records.get(id);
      event.importance = classify(event);
      if (event.importance === "marquant" || event.importance === "significatif") unreadId++;
      const key = groupKey(event);
      if (key) {
        const previous = groups.get(key);
        if (previous) {
          groups.delete(key);
          previous.last = id;
          previous.count++;
          groups.set(key, previous);
        } else groups.set(key, { key, first: id, last: id, count: 1 });
        event.group = key;
      }
    }
    updated.clear();
    while (groups.size > limits.groups) groups.delete(groups.keys().next().value);
    const { state } = world;
    if (lastCompaction === null || state.time - lastCompaction >= 30 || records.size > limits.total + limits.overflow) {
      compact(state.people);
      lastCompaction = state.time;
    }
  }

  return {
    record, hooks, settle, get: (id) => records.get(id),
    get unreadId() { return unreadId; },
    events: () => [...records.values()],
    journal() {
      const result = [...records.values()].filter((event) => !event.group &&
        ["marquant", "significatif"].includes(event.importance));
      for (const { first, last, count } of groups.values()) {
        const entry = records.get(last);
        if (!entry || count === 1 && entry.importance === "répétition") continue;
        result.push({ ...entry, count, from: records.get(first)?.at ?? entry.at, first });
      }
      return result.sort((a, b) => b.at - a.at || (Number(b.id) || 0) - (Number(a.id) || 0));
    },
    snapshot() { return { events: [...records.values()], groups: [...groups.values()], unreadId, lastCompaction }; },
  };
}
