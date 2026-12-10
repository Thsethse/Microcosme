import { disposition } from "../mp07-dev/profile.mjs";
import { cellWalkingMinutes, P01 } from "../mp05-dev/profile.mjs";
import { capacity } from "../mp05-dev/biology.mjs";
import { distance } from "../mp05-dev/ecology.mjs";
import { blankProject } from "../j02/economy.mjs";
import { factsOf, exchange, keyFor, profile } from "./knowledge.mjs";
import { eventTypes, interventions } from "./interventions.mjs";
import { J03 } from "./profile.mjs";
import { night, restRules, vital } from "./rest.mjs";
import { knownStep, walkable } from "./routes.mjs";
import { validate, validateAccount, validCommand } from "./validation.mjs";

const personalState = (seed, person, index) => ({
  receptivity: disposition(["J03", seed, person.id, index, "receptivity"]),
  anchor: null, sleep: null, knowledge: {}, sent: {}, skills: {}, beacons: {}, hints: {}, status: null,
});
const isSleeping = (state, person) => Boolean(state.guidance.people[person.id].sleep);

function initialize(state, domain) {
  state.guidance = { people: Object.fromEntries(state.actors.map((person, index) =>
    [person.id, personalState(domain.data.seed, person, index)])), places: {}, orders: {}, beacons: {}, lastResolution: null };
}

function account(ledger, entry) {
  const { projects, reservations, recognitions } = ledger;
  switch (entry.action) {
    case "place":
      for (const axis of ["recovery", "reception"]) projects[entry.place + "/" + axis] = blankProject();
      break;
    case "invalidate":
      for (const [key, project] of Object.entries(projects)) {
        if (key.startsWith(entry.place + "/") || key.startsWith("balise:" + entry.place + ":")) {
          project.allocation = 0;
          project.active = false;
        }
      }
      break;
    case "beacon":
      projects[entry.key + "/beacon"] = blankProject();
      break;
    case "reserve":
      reservations.set(entry.id, J03[entry.mode].reserve);
      break;
    case "release":
      reservations.delete(entry.id);
      break;
    case "award":
      recognitions.push(entry.proof);
      break;
  }
}

function exchanges(state, person, nearby) {
  const { knowledge: own, sent } = state.guidance.people[person.id];
  return Object.entries(nearby).flatMap(([peer, seen]) => {
    const other = state.guidance.people[peer];
    if (seen.dead || other.sleep || distance(person.pos, seen.cell) > 3) return [];
    const strangers = Object.entries(own).some(([key, info]) => info.status === "confirmed" &&
      (info.property !== "position" || info.subject.startsWith("arbre-") || info.subject.startsWith("repos:")) &&
      !sent[peer]?.[key]);
    return strangers ? [{ kind: "communication", peer, cell: seen.cell, motive: "transmettre une propriété observée" }] : [];
  });
}

export function openGuidance(env, extend) {
  const { state, domain, people, emit, mechanics } = env;
  const data = state.guidance;
  const personal = (person) => data.people[person.id];
  const objects = [...domain.sites, ...domain.trees];
  const staticObjects = new Map(objects.map((item) => [item.id, item]));
  const object = (id) => Object.hasOwn(data.places, id) ? data.places[id] : staticObjects.get(id);
  const knownRoutes = new Map();
  function routes(person) {
    const cached = knownRoutes.get(person.id);
    if (cached?.at === state.time && cached.pos === person.pos) return cached.map;
    const map = walkable(person, person.pos);
    knownRoutes.set(person.id, { at: state.time, pos: person.pos, map });
    return map;
  }

  function award(person, subject, cause, proof) {
    if (state.divine.recognitions.some(({ key }) => key === proof.key)) return;
    const facts = { ...proof, amount: 1 };
    const entry = emit({ type: "guidance-recognition", actor: person.id, target: subject.id,
      because: cause.id, facts });
    mechanics.account({ kind: "guidance", action: "award", proof: {
      id: entry.id, at: entry.at, actor: person.id, source: subject.id, confirmation: cause.id, ...facts,
    } });
  }

  function learn(person, subject, property, source, cause, measured, followed) {
    const knowledge = personal(person).knowledge;
    const key = keyFor(subject.id, property);
    const previous = knowledge[key];
    const value = measured ?? factsOf(domain, subject)[property];
    if (value === undefined || previous?.status === "confirmed") return null;
    const event = emit({ type: "property-discovered", actor: person.id, target: subject.id,
      because: cause?.id ?? previous?.event, facts: { property, value, source, cell: person.pos } });
    knowledge[key] = { subject: subject.id, property, value, source, status: "confirmed",
      at: event.at, event: event.id, origin: cause?.id ?? null,
      received: previous?.status === "reported" ? previous.event : null, speaker: previous?.speaker ?? null };
    intervention.discovered(person, subject, property, event, followed);
    extra?.discovered(person, subject, property, event, followed);
    return event;
  }

  function createPlace(person, cell) {
    const id = "repos:" + cell;
    const event = emit({ type: "rest-created", actor: person.id, target: id,
      because: person.intention.event, facts: { cell } });
    const place = { id, cell, type: "rest", active: true, at: event.at, event: event.id, invalidated: null };
    data.places[id] = place;
    mechanics.account({ kind: "guidance", action: "place", place: id, cell, event: event.id, actor: person.id });
    return place;
  }

  const rest = restRules({ ...env, learn, award, createPlace });
  const context = { ...env, object, personal, rest, award };
  const intervention = interventions(context);
  const extra = extend?.(context);

  function perceive(person, visible) {
    if (rest.sleeping(person)) {
      intervention.perceive(person, visible);
      return;
    }
    for (const subject of [...objects, ...Object.values(data.places)]) {
      if (!visible.has(subject.cell)) continue;
      if (subject.active === false) {
        for (const fact of Object.values(personal(person).knowledge)) {
          if (fact.subject !== subject.id || fact.status === "obsolete") continue;
          const event = emit({ type: "property-obsolete", actor: person.id, target: subject.id,
            because: subject.invalidated, facts: { property: fact.property, previous: fact.event } });
          Object.assign(fact, { status: "obsolete", at: event.at, origin: fact.event, event: event.id });
        }
        continue;
      }
      // A trunk can block a ray without blocking observation of its endpoint.
      for (const property of Object.keys(factsOf(domain, subject))) learn(person, subject, property, "observation");
    }
    intervention.perceive(person, visible);
    extra?.perceive(person);
  }

  function resourceOptions(person, local, list) {
    const map = routes(person);
    const before = list.filter(({ need }) => need === "water" || need === "food");
    // When a route is known, compare its actual length and anticipate need on arrival.
    for (const item of before) {
      const known = map.get(item.cell);
      const travel = (known ?? distance(person.pos, item.cell)) * cellWalkingMinutes / capacity(person.body);
      const index = item.need === "water" ? 0 : 1;
      const loss = -travel * P01.hourly[item.need] * P01.activity.travel[index] / 60;
      const urgency = P01.weights.urgency * loss / 100;
      extra?.qualifyResource(person, item, known);
      item.score = Math.min(100, item.score + urgency - travel / 24 - (known === undefined ? 4 : 0));
      if (known === undefined && vital(person.body).includes(item.need)) {
        list.splice(list.indexOf(item), 1);
      }
    }
  }

  function candidates(person, original, critical) {
    const nightNow = night(state.time);
    const list = original.filter((item) => {
      if (critical.length && !critical.includes(item.need)) return false;
      if (nightNow && !critical.includes(item.need)) {
        return item.task !== "explore" && rest.limit(person).has(item.cell);
      }
      if (item.task === "explore" && critical.includes(item.need)) {
        return !original.some((option) => option.need === item.need && option.task !== "explore");
      }
      return true;
    });
    if (!critical.length) list.push(...rest.options(person));
    intervention.proposals(person, list, critical.length > 0, nightNow);
    const permitted = extra?.prefer?.(person, list, critical) ?? list;
    extra?.proposals(person, permitted, critical, nightNow);
    for (const item of permitted) {
      if (item.task === "explore" && !item.evidence.guide) {
        item.score = Math.min(100, item.score + person.social.traits.curiosity / 20);
      }
      // Existing P01 scores can become slightly negative for badly placed options.
      item.score = Math.max(0, item.score);
    }
    return permitted;
  }

  function skill(person, name, event) {
    const actions = personal(person).skills;
    actions[name] ??= { at: event.at, event: event.id };
  }

  return {
    ...intervention,
    critical: (person) => vital(person.body),
    candidates, resources: resourceOptions, continueKnown: extra?.continueKnown,
    search(person, options, fallback) {
      const critical = vital(person.body);
      if (critical.length) return critical.includes(fallback) ? fallback : "curiosity";
      if (extra?.search) return extra.search(person, options, fallback);
      if (fallback === "water" || !options.some((item) => item.need === "water") &&
          !person.memory.places["source-1"] && !person.memory.places["source-2"]) return "water";
      if (fallback === "food" || !options.some((item) => item.need === "food") &&
          person.body.food <= P01.initial.food) return "food";
      return "curiosity";
    },
    searchUrgency: (person, need) => Math.min(1, (100 - person.body[need]) / 100 + .26),
    exploration: (_, need) => need === "water" || need === "food" ? { anchor: domain.data.sanctuary } : null,
    perceive,
    advance() { rest.advance(); intervention.advance(); extra?.advance(); },
    resolveSigns() { intervention.resolveSigns(); extra?.resolveSigns(); },
    departed(person) { intervention.departed(person); extra?.departed(person); },
    regulated: extra?.regulated,
    walking: extra?.walking,
    walked: extra?.walked,
    arrived: rest.arrived, restEffects: rest.effect, rested: rest.rested, wake: rest.wake, wakeReason: rest.wakeReason,
    nextStep(person) {
      const { cell, need, task, evidence } = person.intention;
      if (!night(state.time)) {
        return domain.guidance.corrective && evidence.feasible && ["eat", "drink"].includes(task) ?
          knownStep(person, cell, () => true) : undefined;
      }
      if (!vital(person.body).includes(need)) return knownStep(person, cell, (next) => rest.limit(person).has(next));
      if (task === "explore" || routes(person).has(cell)) return knownStep(person, cell, () => true);
      return undefined;
    },
    sleeping: rest.sleeping, allowStep: rest.allowStep,
    canContinue: (person, choice) => rest.canContinue(person, choice) && (extra?.canContinue(person, choice) ?? true),
    reconsider: (person) => rest.reconsider(person) || extra?.reconsider(person),
    finished(person, intention, event) {
      rest.finished(person, intention, event);
      intervention.finished(person, intention, event);
      extra?.finished(person, intention, event);
      if (event.facts.status === "completed" &&
          (intention.task === "rest" && event.facts.effect?.energy > 0 || intention.task === "social")) {
        skill(person, intention.task, event);
      }
    },
    harvested(person, event) { skill(person, "gather", event); },
    consumed(person, source, event, before) {
      const subject = object(source.id);
      const need = source.type === "spring" ? "water" : "food";
      skill(person, source.type === "spring" ? "drink" : "eat", event);
      const received = event.facts.effect[need];
      if (subject && received > 0) learn(person, subject, need === "water" ? "hydration" : "nourishment",
        "experience", event, received, person.lastIntention);
    },
    controls: {
      create: intervention.create, cancel: intervention.cancel,
      objects: () => [...objects, ...Object.values(data.places)],
      estimates: rest.estimates,
      profile: (person) => profile(person, personal(person), mechanics.controls.faith(person.id), night(state.time)),
      status: (person) => personal(person).status,
      pending: () => Object.values(data.orders),
      beacons: () => Object.values(data.beacons),
      lastResolution: () => data.lastResolution,
      night: () => night(state.time),
      ...(extra ? { prayerWorkshop: extra.controls } : {}),
    },
  };
}

export const guidance = { initialize, open: openGuidance, projects: J03.projects, isSleeping, exchanges, exchange,
  account, validateAccount, validCommand, validate, eventTypes };
