import { capacity, clamp } from "../mp05-dev/biology.mjs";
import { neighbors } from "../mp05-dev/ecology.mjs";
import { walkable, walkingLeg } from "./routes.mjs";
import { cellWalkingMinutes, P01 } from "../mp05-dev/profile.mjs";
import { J03 } from "./profile.mjs";

const { rest, nightRange } = J03;
export const minuteOfDay = (time) => time % P01.minutesPerDay;
export const night = (time) => minuteOfDay(time) < J03.day || minuteOfDay(time) >= J03.night;
export const vital = (body) => ["water", "food"].filter((need) => body[need] <= J03.critical);
export const natural = (domain, cell) => rest.base +
  ("cf".includes(domain.data.tiles[cell]) ? rest.cover : 0) +
  (neighbors(cell).some((near) => domain.data.tiles[near] === "t") ? rest.tree : 0);

export function restRules({ state, domain, people, emit, mechanics, finish, learn, award, createPlace }) {
  const personal = (person) => state.guidance.people[person.id];
  const placeAt = (cell) => state.guidance.places["repos:" + cell];
  const started = (person) => personal(person).sleep;
  const sleeping = (person) => Boolean(started(person));
  const active = (place, branch) => place?.active && state.divine.projects[place.id + "/" + branch]?.active;
  const estimates = (place) => ({ natural: natural(domain, place.cell),
    effective: natural(domain, place.cell) + (active(place, "recovery") ? rest.recovery : 0),
    reception: active(place, "reception") ? rest.receptivity : 0 });
  const dawn = () => minuteOfDay(state.time) === J03.day;
  const dusk = () => minuteOfDay(state.time) === J03.night;
  const sheltered = (person) => minuteOfDay(state.time) >=
    J03.anticipation - J03.prudenceLead * person.social.traits.prudence / 100;
  const overnight = (person) => night(state.time) && vital(person.body).length === 0;
  const anchors = new Map();

  function limit(person) {
    const cell = personal(person).anchor ?? person.pos;
    const cached = anchors.get(person.id);
    // Perception mutates terrain in place. Local reach can change each minute.
    if (cached?.at === state.time && cached.cell === cell) return cached.routes;
    const routes = walkable(person, cell, nightRange);
    anchors.set(person.id, { at: state.time, cell, routes });
    return routes;
  }

  function advance() {
    if (dusk() || dawn()) for (const person of people) personal(person).anchor = dusk() ? person.pos : null;
    for (const place of Object.values(state.guidance.places)) {
      if (!place.active || domain.passable(place.cell)) continue;
      const event = emit({ type: "rest-invalidated", actor: null, target: place.id,
        because: place.event, facts: { cell: place.cell } });
      place.active = false;
      place.invalidated = event.id;
      mechanics.account({ kind: "guidance", action: "invalidate", place: place.id, cell: place.cell, event: event.id });
      for (const person of people) {
        if (started(person)?.place === place.id) finish(person, "interrupted", "Lieu devenu impraticable");
      }
    }
  }

  function arrived(person) {
    const voluntary = person.intention.evidence.sleep && overnight(person);
    const emergency = !night(state.time) && person.body.energy <= J03.critical && !vital(person.body).length;
    if (!voluntary && !emergency) return;
    const cell = person.pos;
    const place = voluntary ? placeAt(cell) ?? createPlace(person, cell) : null;
    if (place?.active === false) return;
    const event = emit({ type: "sleep-start", actor: person.id, target: place?.id ?? null, because: person.intention.event,
      facts: { cell, voluntary: Boolean(voluntary) } });
    mechanics.account({ kind: "guidance", action: "sleep", actor: person.id, place: place?.id ?? null,
      cell, event: event.id, decision: person.intention.event });
    if (voluntary) personal(person).anchor = cell;
    personal(person).sleep = { place: place?.id ?? null, event: event.id, at: state.time, extra: 0 };
    if (place) {
      learn(person, place, "position", "experience", event);
      learn(person, place, "quality", "experience", event);
    }
  }

  function effect(person) {
    const place = placeAt(person.pos);
    return { energy: natural(domain, person.pos) +
      (started(person)?.place && active(place, "recovery") ? rest.recovery : 0) };
  }

  function rested(person, before, gained) {
    const session = started(person);
    if (session?.place && active(placeAt(person.pos), "recovery")) {
      session.extra += Math.max(0, gained - (clamp(before + natural(domain, person.pos) / 60) - before));
    }
  }

  function finished(person, intention, outcome) {
    const session = started(person);
    if (!session) return;
    const place = placeAt(intention.cell);
    const event = emit({ type: "sleep-end", actor: person.id, target: session.place, because: outcome.id,
      facts: { start: session.event, minutes: outcome.at - session.at, extra: session.extra, reason: outcome.facts.outcome } });
    mechanics.account({ kind: "guidance", action: "wake", actor: person.id, place: session.place,
      event: event.id, sleep: session.event, outcome: outcome.id, extra: session.extra, reason: outcome.facts.outcome });
    personal(person).sleep = null;
    if (session.place && outcome.facts.effect?.energy > 0) learn(person, place, "recovery", "experience", event,
      outcome.facts.effect.energy);
    if (session.place && session.extra + 1e-8 >= rest.benefit) award(person, place, event,
      { type: "recovery", key: "sleep:" + session.event, cause: session.event, extra: session.extra });
  }

  function options(person) {
    const isNight = night(state.time);
    if (!isNight && !sheltered(person)) return [];
    const routes = walkable(person, person.pos, isNight ? nightRange : 7);
    const staying = personal(person).anchor ?? person.pos;
    const trait = person.social.traits.prudence / 100;
    const { body, pos, memory } = person;
    const options = [];
    for (const [cell, steps] of routes) {
      if (isNight && !limit(person).has(cell) || !isNight && cell === pos) continue;
      if (!domain.passable(cell) || memory.failures["sol:" + cell]) continue;
      const travel = steps * cellWalkingMinutes / capacity(body);
      if (["water", "food"].some((need, index) => body[need] +
          travel * P01.hourly[need] * P01.activity.travel[index] / 60 <= J03.critical)) continue;
      const known = personal(person).knowledge["repos:" + cell + "/quality"];
      const estimatedCover = memory.terrain[cell]?.kind === "land" && memory.terrain[cell]?.feature !== "home" ?
        ("cf".includes(domain.data.tiles[cell]) ? rest.cover : 0) : 0;
      const estimatedTrees = neighbors(cell).some((near) => memory.terrain[near] && domain.data.tiles[near] === "t") ? rest.tree : 0;
      const quality = known && known.status !== "obsolete" ? known.value : rest.base + estimatedCover + estimatedTrees;
      const familiarity = memory.visited[cell] ? 1 + trait * 2 : 0;
      const score = (isNight ? 88 : 46 + (100 - body.energy) / 4) + (quality - rest.base) *
        (1 + trait / 2) + familiarity - steps * (2 + trait) + (cell === staying ? 1 : 0);
      options.push({ task: "rest", need: "energy", target: "sol:" + cell, cell, score: Math.min(100, score),
        evidence: { knowledge: known ? "qualité mémorisée" : "sol connu", sleep: isNight } });
    }
    return options;
  }

  return { advance, arrived, effect, rested, finished, sleeping, options, limit, estimates,
    wake: (person) => sleeping(person) && (vital(person.body).length > 0 ||
      (started(person).place ? !night(state.time) : person.body.energy >= P01.initial.energy - 1e-10)),
    wakeReason: (person) => vital(person.body).length ? "Réveil pour un besoin vital" :
      started(person).place ? "Réveil au lever du jour" : "Repos de secours effectué",
    reconsider: (person) => dawn() || dusk() || night(state.time) &&
      person.intention && !vital(person.body).length && !limit(person).has(person.intention.cell),
    canContinue: (person, choice) => !night(state.time) || vital(person.body).includes(choice.need) ||
      choice.task !== "explore" && limit(person).has(choice.cell),
    allowStep: (person, next) => !night(state.time) || vital(person.body).includes(person.intention.need) ||
      [...walkingLeg(person.pos, next).flanks, next].every((cell) => limit(person).has(cell)),
  };
}
