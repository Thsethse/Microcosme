import { exact, requireValid } from "../mp05-dev/validation.mjs";
import { cycle } from "./economy.mjs";
import { openPrayers, isDifficulty, prayerDelay, prayerNeeds, prayerThreshold, satisfied } from "./prayers.mjs";
import { createLedger, same } from "./ledger.mjs";

const ledgers = new WeakMap();
const eventTypes = ["prayer", "prayer-closed", "divine-recognition"];
const has = (value, key) => Object.hasOwn(value, key);
const gauge = (value) => Number.isFinite(value) && value >= 0 && value <= 100;
const requireDivine = (valid, part) => requireValid(valid, "J02 · " + part);

function initialize(state, domain) {
  const ledger = createLedger(domain, state.startedAt, domain.guidance?.projects);
  ledger.bind(state.resources);
  ledgers.set(state, ledger);
  state.divine = { projects: ledger.projects, recognitions: ledger.recognitions, prayers: [], audit: [] };
}

function open(state, emit, history, domain) {
  const ledger = ledgers.get(state);
  const { divine } = state;
  const rules = domain.guidance?.prayerRules;
  const prayers = openPrayers(state, emit, rules);
  const domainAccount = (engine, entry) => domain.guidance.account(engine, entry, domain);
  const append = (entry) => divine.audit.push({ at: state.time, ...entry });

  return {
    controls: {
      power: ledger.balance,
      projects: () => divine.projects,
      natural: (id) => ledger.natural[id],
      faith: (id) => rules ? rules.faith(state, id) : Math.min(100, 80 + 2 * divine.recognitions.filter(({ actor }) => actor === id).length),
      prayers: () => divine.prayers,
      recognitions: () => divine.recognitions,
      get elapsed() { return state.time - state.startedAt; },
      get nextCycle() { return cycle - (state.time - state.startedAt) % cycle; },
      command(key, action, amount = null) {
        if (state.extinction) throw new Error("La partie est terminée.");
        const entry = { kind: "command", key, action, amount };
        if (!ledger.command(entry)) return false;
        append(entry);
        return true;
      },
    },
    account(entry) {
      domainAccount(ledger, entry);
      append(entry);
      if (entry.kind === "guidance" && entry.action === "award") rules?.recognized(state, entry.proof.actor);
    },
    advance() {
      ledger.advance(state.time, history?.renewal);
    },
    harvested(event) {
      const entry = { kind: "harvest", event: event.id, source: event.target };
      ledger.harvest(entry, true);
      append(entry);
    },
    returned(held, event) {
      const entry = { kind: "return", event: event.id, source: event.target, harvest: held.harvest,
        cell: state.resources[event.target].cell };
      ledger.returned(entry, true);
      append(entry);
    },
    effects(source, harvest) { return ledger.effects(source.id, harvest); },
    consumed(event, before, need) {
      const entry = { kind: "consume", at: state.time, event: event.id, actor: event.actor, source: event.target,
        harvest: event.facts.harvest ?? null, before, received: event.facts.effect[need], grant: null };
      const proof = ledger.consume(entry, (facts) => emit({ type: "divine-recognition", actor: event.actor,
        target: event.target, because: event.id, facts }).id);
      entry.grant = proof?.id ?? null;
      append(entry);
      if (proof) rules?.recognized(state, proof.actor);
    },
    finished: prayers.finished,
    settle: prayers.settle,
  };
}

function validatePrayers(prayers, state, checks, recent, rules) {
  const { agrees, event } = checks;
  const { threshold, delay, satisfied: target } = rules?.parameters ??
    { threshold: prayerThreshold, delay: prayerDelay, satisfied };
  requireDivine(Array.isArray(prayers), "prières");
  const latest = new Map();
  const recorded = new Set();
  let last = 0;
  for (const record of prayers) {
    requireDivine(exact(record, ["open", "close"]), "épisode de prière");
    const { open, close } = record;
    requireDivine(event(open) && agrees(open) && open.type === "prayer" && open.id > last &&
      open.actor !== null && !recorded.has(open.id) && exact(open.facts, ["need", "value", "reason", ...(rules ? rules.fields : [])]) &&
      (!rules || rules.validate(open, state, checks)), "ouverture de prière");
    last = open.id;
    const { need, value, reason } = open.facts;
    const actor = state.actors.find(({ id }) => id === open.actor);
    const key = open.actor + "/" + need;
    const previous = latest.get(key);
    const failure = recent.get(open.because);
    requireDivine(prayerNeeds.includes(need) && gauge(value) && (!actor?.death || actor.death.at > open.at) &&
      (!previous || previous.close && open.at - previous.close.at >= delay) &&
      (reason === "need" ? value <= threshold && open.target === null && open.because === undefined :
        reason === "difficulty" && typeof open.target === "string" && open.because !== undefined &&
        (!failure || failure.actor === open.actor && failure.at === open.at && failure.target === open.target &&
          failure.facts.need === need && isDifficulty(failure))), "motif ou répétition de prière");
    recorded.add(open.id);
    if (close !== null) {
      requireDivine(event(close) && agrees(close) && close.type === "prayer-closed" && close.id > open.id &&
        close.actor === open.actor && close.target === null && close.because === open.id && close.at >= open.at &&
        exact(close.facts, ["need", "value", "reason", "resolution"]) && close.facts.need === need && gauge(close.facts.value) &&
        (close.facts.reason === "death" ? actor?.death?.event === close.facts.resolution && actor.death.at === close.at :
          close.facts.reason === "expired" ? rules && close.at === Math.ceil(open.facts.until) && close.facts.resolution === null :
          close.facts.reason === "autonomous" ? rules?.autonomous && close.at < open.facts.until &&
            checks.eventId(close.facts.resolution) && close.facts.resolution < close.id &&
            (!recent.has(close.facts.resolution) || recent.get(close.facts.resolution).type === "decision" &&
              recent.get(close.facts.resolution).actor === close.actor && recent.get(close.facts.resolution).facts.need === need) :
          close.facts.reason === "satisfied" && close.facts.value >= target &&
          (close.facts.resolution === null || checks.eventId(close.facts.resolution) && close.facts.resolution < close.id)),
      "clôture de prière");
      requireDivine(!recorded.has(close.id), "clôture dupliquée");
      recorded.add(close.id);
    } else requireDivine(!actor?.death && (!rules || state.time < open.facts.until), "prière ouverte après décès");
    latest.set(key, record);
  }
  requireDivine(state.events.every(({ type, id }) =>
    !["prayer", "prayer-closed"].includes(type) || recorded.has(id)), "prières manquantes");
}

function validate(state, domain, checks) {
  const { divine } = state;
  const { ids, when, eventId } = checks;
  requireDivine(exact(divine, ["projects", "recognitions", "prayers", "audit"]) && Array.isArray(divine.audit),
    "état divin");
  requireDivine(Array.isArray(state.actors) && state.resources && typeof state.resources === "object",
    "habitants ou ressources");
  const ledger = createLedger(domain, state.startedAt, domain.guidance?.projects);
  const recent = new Map(state.events.map((event) => [event.id, event]));
  const recorded = new Set();
  let time = state.startedAt;
  let last = 0;
  let commandsStarted = false;

  function match(entry, type, check) {
    requireDivine(eventId(entry.event) && entry.event > last, "identité causale");
    const event = recent.get(entry.event);
    requireDivine(!event || event.at === entry.at && event.type === type && event.target === entry.source &&
      check(event), "preuve causale");
    last = entry.event;
    recorded.add(last);
  }

  for (const entry of divine.audit) {
    requireDivine(entry && when(entry.at, time), "chronologie");
    if (entry.at > time) {
      ledger.advance(entry.at);
      time = entry.at;
      commandsStarted = false;
    }
    if (entry.kind === "guidance" || entry.kind === "cl-prayer" && domain.guidance?.prayerRules) {
      requireDivine(domain.guidance && domain.guidance.validateAccount(ledger, entry, domain, state, checks),
        "registre J03");
      domain.guidance.account(ledger, entry, domain);
      continue;
    }
    if (entry.kind === "command") {
      requireDivine(exact(entry, ["at", "kind", "key", "action", "amount"]) &&
        typeof entry.key === "string" && (!state.extinction || entry.at < state.extinction.at) &&
        (!domain.guidance || domain.guidance.validCommand(ledger, entry, domain)) && ledger.command(entry),
      "allocation ou maintien");
      commandsStarted = true;
      continue;
    }
    requireDivine(!commandsStarted && time > state.startedAt && typeof entry.source === "string", "ordre des actions");
    switch (entry.kind) {
      case "harvest":
        requireDivine(exact(entry, ["at", "kind", "event", "source"]) && ledger.sources[entry.source]?.type === "shrub",
          "prélèvement");
        match(entry, "harvest", ({ facts }) => facts.amount === 1 && facts.stock === ledger.sources[entry.source].stock - 1);
        ledger.harvest(entry);
        break;
      case "return":
        requireDivine(exact(entry, ["at", "kind", "event", "source", "harvest", "cell"]) &&
          eventId(entry.harvest) && domain.passable(entry.cell), "restitution");
        match(entry, "portion-returned", ({ facts }) => facts.harvest === entry.harvest &&
          facts.original === ledger.portions.get(entry.harvest)?.source);
        ledger.returned(entry);
        break;
      case "consume": {
        requireDivine(exact(entry, ["at", "kind", "event", "actor", "source", "harvest", "before", "received", "grant"]) &&
          ids.has(entry.actor) && gauge(entry.before) && gauge(entry.received) &&
          (entry.harvest === null || eventId(entry.harvest)), "consommation");
        const need = entry.harvest === null ? "water" : "food";
        match(entry, "outcome", (event) => event.actor === entry.actor && event.facts.status === "completed" &&
          event.facts.task === (need === "water" ? "drink" : "eat") && (event.facts.harvest ?? null) === entry.harvest &&
          event.facts.effect?.[need] === entry.received);
        const proof = ledger.consume(entry);
        if (proof) {
          domain.guidance?.recognized?.(ledger, proof.actor);
          const { id, at, actor, source, consumption, ...facts } = proof;
          match({ event: id, at, source }, "divine-recognition", (event) => event.actor === actor &&
            event.because === consumption && same(facts, event.facts));
        }
        break;
      }
      default: requireDivine(false, "action inconnue");
    }
  }
  ledger.advance(state.time);
  requireDivine(same(ledger.projects, divine.projects) && same(ledger.recognitions, divine.recognitions),
    "puissance, fractions ou reconnaissances");
  requireDivine(state.events.every(({ id, type, facts }) =>
    recorded.has(id) || !["harvest", "portion-returned", "divine-recognition"].includes(type) &&
    (type !== "outcome" || facts.status !== "completed" || !["eat", "drink"].includes(facts.task))), "registre incomplet");
  requireDivine(Object.keys(ledger.sources).length === Object.keys(state.resources).length &&
    Object.values(ledger.sources).every(({ id, stock, nextRenewal, cell }) =>
      has(state.resources, id) && state.resources[id].stock === stock &&
      state.resources[id].nextRenewal === nextRenewal && state.resources[id].cell === cell), "stocks, provenance ou échéances");
  const holdings = state.actors.map(({ portion }) => portion).filter(Boolean);
  requireDivine(holdings.length === ledger.portions.size && holdings.every(({ harvest, source }) =>
    ledger.portions.get(harvest)?.source === source), "portions en cours");
  validatePrayers(divine.prayers, state, checks, recent, domain.guidance?.prayerRules);
  domain.guidance?.validate(state, domain, checks, ledger);
  state.divine.projects = ledger.projects;
  state.divine.recognitions = ledger.recognitions;
  ledgers.set(state, ledger);
  const reconstructed = ledger.sources;
  ledger.bind(state.resources);
  return reconstructed;
}

export const mechanics = { initialize, open, validate, eventTypes, keepCriticalRoutes: true };
