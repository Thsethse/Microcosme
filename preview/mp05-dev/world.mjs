import * as territory from "../mp03-dev/territory.mjs";
import * as material from "../v1/material-world.js";
import { cellWalkingMinutes, P01 } from "./profile.mjs";
import { capacity, clamp, regulate, satisfy, vitalCritical } from "./biology.mjs";
import { available, canReach, groundAt, initialResources, makeResource, renew, visibleCells } from "./ecology.mjs";
import { choose, emptyMemory, forgetExpiredFailures, learn, perceive, taskNeeds } from "./cognition.mjs";

import { blockingCell, legMinutes, nextStep, walkingLeg } from "./mobility.mjs";
import { recordExperience, rememberMilestone } from "./experience.mjs";

const { rng } = material.default ?? globalThis.MaterialWorld;
const activeLimit = 120;

export function initialAutonomy(base, fresh, domain = territory) {
  const time = ((base.day - 1) * 24 + base.hour) * 60;
  const state = {
    version: 1, profile: P01.id, time, startedAt: time, rngState: base.rngState,
    stock: { ...base.stock }, resources: initialResources(time, domain.sites, domain.passable),
    nextEvent: 1, events: [], witnessEvent: null, extinction: null,
    actors: base.people.map((person) => {
      const memory = emptyMemory();
      if (!fresh) {
        for (const [cell, knowledge] of Object.entries(person.memory.terrain)) {
          memory.terrain[cell] = { at: knowledge.observedAt * 60,
            kind: knowledge.kind === "blocked" ? "blocked" : "land", feature: knowledge.kind };
        }
        for (const cell of person.memory.visited) memory.visited[cell] = { at: time };
      }
      const body = { ...P01.initial, deprivation: { water: 0, food: 0 } };
      if (!fresh) {
        body.energy = person.energy;
        body.food = clamp(100 - person.hunger);
      }
      return { id: person.id, pos: person.pos, body, memory, intention: null,
        lastIntention: null, portion: null, death: null, nextDecision: time, critical: "" };
    }),
  };
  domain.mechanics?.initialize(state, domain);
  domain.guidance?.initialize(state, domain);
  return state;
}

export function openAutonomy(base, state, onEvent, corrective = false, createExtension, history, domain = territory) {
  const { passable } = domain;
  const people = state.actors.map((actor, i) => {
    const { resident, name, origin } = base.people[i];
    return Object.defineProperties(actor, {
      resident: { value: resident }, name: { value: name }, origin: { value: origin },
      position: { get: () => territory.position(actor.pos) },
    });
  });
  const result = {
    people, resources: state.resources, stock: state.stock,
    get time() { return state.time; },
    get day() { return Math.floor(state.time / P01.minutesPerDay) + 1; },
    get hour() { return Math.floor(state.time / 60) % 24; },
    get minute() { return state.time % 60; },
    get witnessEvent() { return state.witnessEvent ?? base.witnessEvent; },
  };
  const ordered = [...people].sort((a, b) => a.id.localeCompare(b.id));
  const peopleById = new Map(people.map((person) => [person.id, person]));
  const sensed = new Map();
  let observations;
  const extension = createExtension?.({ state, people: ordered, peopleById, emit, finish, planMovement, history, passable, guidance: domain.guidance });

  const mechanics = domain.mechanics?.open(state, emit, history, domain);
  const guidance = domain.guidance?.open({ state, domain, people, emit, finish, mechanics });

  function emit(data) {
    const entry = { id: state.nextEvent++, at: state.time, ...data };
    state.events.push(entry);
    if (state.events.length > activeLimit) state.events.shift();
    if (corrective && entry.actor) rememberMilestone(peopleById.get(entry.actor), entry);
    onEvent?.(structuredClone(entry));
    return entry;
  }

  const observeEffect = corrective ? recordExperience : learn;

  function sourceOf(intention) {
    return intention.task === "rest" ? groundAt(intention.cell, passable) : state.resources[intention.target];
  }

  function release(person, intention) {
    const source = state.resources[intention.target];
    if (source) delete source.reservations[person.id];
  }

  function finish(person, status, outcome, details = {}) {
    const intention = person.intention;
    if (!intention) return null;
    const source = sourceOf(intention);
    release(person, intention);
    const rest = intention.action?.phase === "rest" ? intention.action : null;
    const recovery = rest ? { effect: { energy: rest.gained }, duration: rest.elapsed } : {};
    const entry = emit({ type: "outcome", actor: person.id, target: intention.target,
      because: intention.event, facts: { task: intention.task, need: intention.need, status, outcome,
        cell: person.pos, ...recovery, ...details } });
    person.lastIntention = { ...intention, status, outcome, endedAt: state.time, result: entry.id };
    person.intention = null;
    if (status === "failed" && intention.task !== "social") {
      const key = intention.target ?? "case:" + intention.cell;
      person.memory.failures[key] = { at: state.time, event: entry.id, outcome };
    }
    if (status === "completed" && intention.target && intention.travelled > 0 && intention.task !== "social") {
      person.memory.routes[intention.target] = { from: intention.from, steps: intention.travelled,
        at: state.time, event: entry.id, ...(corrective ? { distance: intention.distance ?? intention.travelled } : {}) };
    }
    if (rest?.gained > 0) {
      // Learn the observed recovery rate from real time spent resting.
      const { gained, elapsed } = rest;
      const actual = gained * 60 / elapsed;
      observeEffect(person, source, { energy: actual }, entry, emit, person.body.energy === 100, history?.acquired);
    }
    guidance?.finished(person, intention, entry);
    extension?.finished(person, intention, entry);
    mechanics?.finished(person, entry);
    return entry;
  }

  function losePortion(person, death) {
    const held = person.portion;
    if (!held) return;
    const source = state.resources[held.source];
    let place = source.id;
    if (source.cell === person.pos && source.stock < source.rule.maxStock) {
      source.stock++;
    } else {
      place = "fruit-depose:" + held.harvest;
      state.resources[place] = makeResource({ id: place, type: source.type, cell: person.pos,
        properties: { ...source.rule, initialStock: 1, maxStock: 1, renewalMinutes: 0, renewalAmount: 0 } }, state.time, passable);
    }
    person.portion = null;
    const returned = emit({ type: "portion-returned", actor: person.id, target: place,
      because: death.id, facts: { harvest: held.harvest, original: source.id } });
    mechanics?.returned(held, returned);
  }

  function die(person) {
    const causes = Object.fromEntries(Object.entries(person.body.deprivation)
      .filter(([, damage]) => damage > 0));
    const death = emit({ type: "death", actor: person.id, target: null,
      because: person.intention?.event, facts: { causes, cell: person.pos } });
    person.death = { at: death.at, event: death.id, causes };
    finish(person, "interrupted", "Décès", { death: death.id });
    losePortion(person, death);
    guidance?.departed(person);
    extension?.departed(person);
    if (people.every((actor) => actor.death)) {
      state.extinction = emit({ type: "extinction", actor: null, target: null,
        because: death.id, facts: { deaths: people.map((actor) => actor.death.event) } });
    }
  }

  function actBio(person) {
    const intention = person.intention;
    const action = intention?.action;
    const ability = capacity(person.body);
    const phase = action?.phase;
    const ground = phase === "rest" ? groundAt(person.pos, passable) : null;
    const activity = phase === "move" ? "travel" : phase === "gather" ? "gather" : phase === "rest" ? "rest" : "idle";
    const restEffects = ground && (guidance?.restEffects(person) ?? ground.rule.effectsPerHour);
    const energyBefore = person.body.energy;
    const before = guidance?.regulated ? { ...person.body } : null;
    const gained = regulate(person.body, activity, restEffects ?? undefined);
    if (before) guidance.regulated(person, before, activity);
    if (ground) guidance?.rested(person, energyBefore, gained);
    if (phase === "rest") {
      action.gained += gained;
      action.elapsed++;
    }
    if (person.body.health === 0) die(person);
    else if (ground && guidance?.wake(person)) finish(person, "completed", guidance.wakeReason(person));
    else if (phase === "rest" && !guidance?.sleeping(person) && person.body.energy >= P01.initial.energy - 1e-10) {
      finish(person, "completed", "Repos effectué");
    }
    return ability;
  }

  function arrived(person) {
    const intention = person.intention;
    if (extension && intention.task === "social") return extension.arrived(person);
    if (intention.task === "explore" || intention.task === "wait") {
      finish(person, "completed", intention.task === "wait" ? "Attente terminée" : "Lieu exploré");
      return;
    }
    const source = sourceOf(intention);
    const held = intention.task === "eat" ? person.portion : null;
    if (!held && !canReach(source, person.pos, passable)) {
      finish(person, "failed", "Lieu d’interaction inaccessible");
      return;
    }
    if (intention.task === "rest") {
      intention.action = { phase: "rest", elapsed: 0, gained: 0 };
      guidance?.arrived(person);
    }
    else if (held || source.rule.mode === "flow") intention.action = { phase: "consume", elapsed: 0 };
    else if (available(source)) {
      const reservation = emit({ type: "reservation", actor: person.id, target: source.id,
        because: intention.event, facts: { cell: source.cell } });
      source.reservations[person.id] = reservation.id;
      const phase = intention.task === "drink" ? "consume" : "gather";
      intention.action = { phase, elapsed: 0, reservation: reservation.id };
    } else finish(person, "failed", "Portion indisponible", { contested: source.stock > 0 });
  }

  function planMovement(person) {
    const { intention } = person;
    if (person.pos === intention.cell) return arrived(person);
    const plan = corrective ? nextStep : territory.next;
    const known = guidance?.nextStep(person);
    const next = known === undefined ? plan(person.pos, intention.cell, person.memory.terrain) : known;
    const obstacle = next === null ? null : corrective ? blockingCell(walkingLeg(person.pos, next), passable) :
      passable(next) ? undefined : next;
    if (next !== null && guidance && !guidance.allowStep(person, next)) {
      return finish(person, "interrupted", "Déplacement reporté pendant la nuit");
    }
    if (obstacle !== undefined) {
      if (obstacle !== null) person.memory.terrain[obstacle] = { kind: "blocked", at: state.time, feature: "blocked" };
      return finish(person, "failed", "Passage impraticable", { obstacle });
    }
    intention.action = { phase: "move", next, elapsed: intention.action?.elapsed ?? 0 };
  }

  function select(person, local) {
    if (guidance?.sleeping(person)) return;
    const urgency = (guidance?.critical(person) ?? vitalCritical(person.body)).join(",");
    if (history && urgency !== person.critical) history.critical(person, urgency, state.time);
    const nextDecision = person.nextDecision <= state.time;
    const old = person.intention;
    const noticed = old?.target && local.has(old.target) && !person.portion &&
      old.action?.phase === "move" && person.memory.places[old.target]?.status === "unavailable";
    if (noticed) finish(person, "failed", "Indisponibilité observée");
    const immediate = urgency !== person.critical;
    person.critical = urgency;
    if (person.intention && !nextDecision && !immediate && !guidance?.reconsider(person)) return;
    forgetExpiredFailures(person.memory, state.time);
    person.nextDecision = state.time + P01.decisionMinutes;
    const picked = choose(person, local, state.time, () => rng(state), corrective, extension, history?.choice, passable,
      domain.mechanics?.keepCriticalRoutes, guidance);
    if (!picked) return;
    const previous = person.intention;
    const interrupted = previous ? finish(person, "interrupted",
      immediate && urgency ? "Priorité vitale" : "Intention réévaluée") : null;
    const entry = emit({ type: "decision", actor: person.id, target: picked.target,
      because: interrupted?.id, facts: { task: picked.task, need: picked.need, cell: picked.cell,
        score: picked.score, cause: picked.cause, evidence: picked.evidence } });
    person.intention = { ...picked, status: "chosen", at: state.time, event: entry.id, from: person.pos,
      travelled: 0, action: null, ...(corrective ? { distance: 0 } : {}) };
    extension?.selected(person);
    guidance?.selected(person);
  }

  function takePortion(person, source, action) {
    if (!canReach(source, person.pos, passable) || source.reservations[person.id] !== action.reservation || source.stock < 1) {
      return finish(person, "failed", "Prélèvement impossible");
    }
    delete source.reservations[person.id];
    source.stock--;
    const harvested = emit({ type: "harvest", actor: person.id, target: source.id,
      because: action.reservation, facts: { amount: 1, cell: person.pos, stock: source.stock } });
    person.portion = { source: source.id, harvest: harvested.id, at: state.time };
    mechanics?.harvested(harvested);
    guidance?.harvested(person, harvested);
    delete person.memory.failures[source.id];
    person.intention.action = { phase: "consume", elapsed: 0 };
  }

  function consume(person, source) {
    const intention = person.intention;
    const eating = intention.task === "eat";
    if (eating ? person.portion?.source !== source?.id : !canReach(source, person.pos, passable)) {
      return finish(person, "failed", "Portion ou accès invalide");
    }
    if (!eating && source.rule.mode === "stock") {
      const { reservation } = intention.action;
      if (source.reservations[person.id] !== reservation || source.stock < 1) {
        return finish(person, "failed", "Portion d’eau indisponible");
      }
      source.stock--;
    }
    const harvested = eating ? person.portion.harvest : undefined;
    if (eating) person.portion = null;
    const need = taskNeeds[intention.task];
    const before = person.body[need];
    const effect = satisfy(person.body, mechanics?.effects(source, harvested) ?? source.rule.effects);
    const outcome = finish(person, "completed", eating ? "Fruit consommé" : "Eau bue",
      { ...(eating ? { harvest: harvested } : {}), effect });
    mechanics?.consumed(outcome, before, need);
    observeEffect(person, source, effect, outcome, emit, person.body[need] === 100, history?.acquired);
    guidance?.consumed(person, source, outcome, before);
  }

  function act(person, ability, previous) {
    const intention = person.intention;
    if (!intention) return;
    const action = intention.action;
    if (!action) {
      intention.status = "active";
      planMovement(person);
      return;
    }
    // A selected intention never inherits elapsed time from a superseded action.
    if (action !== previous) return;
    switch (action.phase) {
      case "move": {
        if (guidance && !guidance.allowStep(person, action.next)) {
          finish(person, "interrupted", "Déplacement reporté pendant la nuit");
          break;
        }
        const cost = corrective ? legMinutes(person.pos, action.next) : cellWalkingMinutes;
        const progress = guidance?.walking?.(person, ability) ?? ability;
        const prior = action.elapsed;
        const from = person.pos;
        const to = action.next;
        action.elapsed += progress;
        const moved = action.elapsed + 1e-10 >= cost;
        if (moved) {
          if (corrective) intention.distance = (intention.distance ?? intention.travelled) + cost / cellWalkingMinutes;
          person.pos = to;
          person.memory.visited[to] = { at: state.time };
          intention.travelled++;
          action.elapsed = Math.max(0, action.elapsed - cost);
        }
        guidance?.walked?.(person, intention, { cost, ability, progress, from, to, moved, prior });
        if (!moved) return;
        planMovement(person);
        break;
      }
      case "gather": {
        const source = sourceOf(intention);
        action.elapsed++;
        if (action.elapsed >= source.rule.gather) takePortion(person, source, action);
        break;
      }
      case "consume": {
        const source = sourceOf(intention);
        if (++action.elapsed >= source.rule.duration) consume(person, source);
        break;
      }
      case "social":
        extension.act(person);
        break;
    }
  }

  function step() {
    state.time++;
    if (mechanics) mechanics.advance();
    else renew(state.resources, state.time, history?.renewal);
    guidance?.advance();
    const living = ordered.filter((person) => !person.death);
    const previous = new Map();
    const abilities = new Map();
    for (const person of living) {
      previous.set(person, person.intention?.action);
      abilities.set(person, actBio(person));
    }
    for (const person of living) {
      if (!person.death && (state.time % P01.perceptionMinutes === 0 || !sensed.has(person))) {
        const local = guidance?.sleeping(person) ? new Set() :
          perceive(person, result, emit, extension?.perceive, domain);
        guidance?.perceive(person, visibleCells(person.pos, passable), local);
        sensed.set(person, local);
        observations?.set(person.id, { at: state.time, cell: person.pos, local });
      }
    }
    guidance?.resolveSigns();
    extension?.advance();
    // Complete every observation before an interrupted intention releases its claim.
    for (const person of living) {
      if (!person.death) select(person, sensed.get(person));
    }
    // Rotate per minute over the stable identities, not over array/DOM order.
    const offset = (state.time - state.startedAt) % ordered.length;
    for (let i = 0; i < ordered.length; i++) {
      const person = ordered[(i + offset) % ordered.length];
      if (!person.death) act(person, abilities.get(person), previous.get(person));
    }
    mechanics?.settle();
  }

  function removeField() {
    if (!domain.witness) return 0;
    const { id, cell } = domain.witness;
    const amount = state.stock[id];
    if (!amount) return 0;
    state.stock[id] = 0;
    state.witnessEvent = emit({ type: "remove-field", actor: null, target: id,
      facts: { amount, cell } });
    return amount;
  }

  return {
    state: result, autonomy: state, step, removeField, ...(mechanics ? { divine: mechanics.controls } : {}),
    ...(guidance ? { guidance: guidance.controls } : {}),
    visibleCells(from) { return visibleCells(from, passable); },
    observe(id) {
      observations ??= new Map();
      const entry = observations.get(id);
      return entry && { at: entry.at, cell: entry.cell, resources: [...entry.local] };
    },
  };
}

export function displayPosition(person) {
  const action = person.intention?.action;
  if (action?.phase !== "move") return person.position;
  const from = person.position;
  const to = territory.position(action.next);
  const fraction = Math.min(1, action.elapsed / legMinutes(person.pos, action.next));
  return { ...from, x: from.x + (to.x - from.x) * fraction, y: from.y + (to.y - from.y) * fraction };
}
