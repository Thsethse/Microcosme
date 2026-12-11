import { P01 } from "../mp05-dev/profile.mjs";
import { taskNeeds } from "../mp05-dev/cognition.mjs";
import { J03 } from "../j03/profile.mjs";
import { night, vital } from "../j03/rest.mjs";
import { walkable } from "../j03/routes.mjs";
import { parameters } from "./parameters.mjs";

export const pressing = (person, need) => person.body[need] <= parameters.prayer.threshold;
export const urgent = (person, need) => vital(person.body).includes(need) ||
  need === "energy" && person.body.energy <= P01.thresholds.at(-1);

export function knownSolutions(person, need, time, routes = null, anchor = person.pos) {
  if (need === "energy") {
    return person.memory.terrain[person.pos]?.kind === "land" && !vital(person.body).length ?
      ["sol:" + person.pos] : [];
  }
  if (need === "food" && person.portion) return [person.portion.source];
  // Stock is a belief from the last observation. Hidden replenishments and
  // hidden depletion become facts only when the resident observes them.
  const available = Object.entries(person.memory.places).filter(([, known]) =>
    taskNeeds[known.task] === need && known.status === "available");
  if (!available.length) return [];
  const reach = routes ?? walkable(person, person.pos);
  const local = night(time) && !vital(person.body).includes(need) ? walkable(person, anchor ?? person.pos, J03.nightRange) : null;
  return available.flatMap(([id, known]) => {
    const failure = person.memory.failures[id];
    return (!failure || time - failure.at >= P01.retryMinutes) && reach.has(known.cell) &&
      (!local || local.has(known.cell)) ? [id] : [];
  });
}

export function engaged(person, need, time, anchor) {
  const intention = person.intention;
  return Boolean(intention?.action && taskNeeds[intention.task] === need &&
    intention.evidence.cl === undefined &&
    (intention.action.phase === "rest" || knownSolutions(person, need, time, null, anchor).includes(intention.target)));
}

export function preferKnown(person, candidates, critical) {
  const usable = candidates.filter((item) => taskNeeds[item.task] === item.need &&
    pressing(person, item.need) && (item.need === "energy" || item.evidence.feasible));
  if (!usable.length) return candidates;
  const needs = new Set(usable.map(({ need }) => need));
  return candidates.filter((item) => usable.includes(item) || critical.includes(item.need) && !needs.has(item.need));
}
