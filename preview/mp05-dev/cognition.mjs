import * as territory from "../mp03-dev/territory.mjs";

import { available, distance, groundAt, neighbors, visibleCells } from "./ecology.mjs";
import { capacity, degree, vitalCritical } from "./biology.mjs";
import { P01 } from "./profile.mjs";

import { walkingDistance } from "./mobility.mjs";

const { size } = territory;

export const labels = Object.freeze({ drink: "Boire", eat: "Manger", rest: "Se reposer",
  explore: "Explorer", wait: "Attendre", gather: "Cueillir", travel: "Se déplacer", dead: "Décédé" });
export const taskNeeds = Object.freeze({ drink: "water", eat: "food", rest: "energy" });
export const needLabels = Object.freeze({ water: "Hydratation", food: "Alimentation",
  energy: "Repos", curiosity: "Curiosité" });

export const emptyMemory = () => ({ terrain: {}, visited: {}, places: {}, effects: {}, categories: {},
  failures: {}, routes: {}, people: {} });

export function perceive(person, world, emit, observePeople, domain = territory) {
  const { passable, kind, witness } = domain;
  const { pos, memory, id } = person;
  const visible = visibleCells(pos, passable);
  const local = new Set([groundAt(pos, passable).id]);
  for (const cell of visible) {
    const feature = kind(world, cell);
    const before = memory.terrain[cell];
    if (before?.feature === feature) continue;
    const seen = { kind: feature === "blocked" ? "blocked" : "land", at: world.time, feature };
    if (before?.feature && cell === witness?.cell && feature !== before.feature) {
      const wasRemoved = world.witnessEvent?.type === "remove-field" && before.feature === "field";
      seen.event = emit({ type: "terrain-revision", actor: id, target: witness.id,
        because: wasRemoved ? world.witnessEvent.id : undefined,
        facts: { cell, before: before.feature, observed: feature } }).id;
    }
    memory.terrain[cell] = seen;
  }
  for (const other of world.people) {
    if (other !== person && visible.has(other.pos)) {
      const known = memory.people[other.id];
      memory.people[other.id] = { firstAt: known?.firstAt ?? world.time, at: world.time, cell: other.pos };
    }
  }
  for (const source of Object.values(world.resources)) {
    if (!visible.has(source.cell)) continue;
    const { id: target, cell, type } = source;
    const status = available(source) || Object.hasOwn(source.reservations, id) ? "available" : "unavailable";
    const old = memory.places[target];
    let event = old?.event;
    local.add(target);
    if (!old || old.status !== status || old.cell !== cell) {
      event = emit({ type: old ? "revision" : "discovery", actor: id, target,
        facts: { cell, type, status }, because: old?.event }).id;
      if (old) delete memory.failures[target];
    }
    memory.places[target] = { cell, type, task: P01.resources[type].task, status,
      firstAt: old?.firstAt ?? world.time, at: world.time, event, discovered: old?.discovered ?? event };
  }
  observePeople?.(person, visible);
  return local;
}

export function forgetExpiredFailures(memory, time) {
  for (const [id, failure] of Object.entries(memory.failures)) {
    if (time - failure.at >= P01.retryMinutes) delete memory.failures[id];
  }
}

export function learn(person, source, effect, result, emit, saturated = false) {
  const need = taskNeeds[source.rule.task];
  if (!effect[need]) return;
  const update = (knowledge, key) => {
    const former = knowledge[key];
    // A clamped effect proves this much, and does not invalidate a larger prior effect.
    const estimate = saturated ? Math.max(effect[need], former?.estimate ?? 0) : effect[need];
    knowledge[key] = { need, estimate, count: (former?.count ?? 0) + 1,
      firstAt: former?.firstAt ?? result.at, at: result.at, source: source.id,
      origin: "experience-directe", result: result.id, event: experience.id };
  };
  const experience = emit({ type: "learning", actor: person.id, target: source.id,
    because: result.id, facts: { need, observed: effect[need], category: source.type } });
  update(person.memory.effects, source.id);
  update(person.memory.categories, source.type);
}

function frontier(person, time, exploratory) {
  const { pos, memory } = person;
  const queue = [pos];
  const steps = new Int16Array(size).fill(-1);
  steps[pos] = 0;
  let best = -Infinity;
  let options = [];
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const cell = queue[cursor];
    const distance = steps[cell];
    if (distance > (exploratory ? 24 : 8)) break;
    const exits = neighbors(cell);
    const unknown = exits.filter((n) => !memory.terrain[n]);
    const visits = memory.visited[cell];
    if (cell !== pos && !memory.failures["case:" + cell] && (!exploratory || unknown.length || !visits)) {
      // Prefer nearby frontier cells, then places seldom visited by this actor.
      const value = 5 * unknown.length - distance * (exploratory ? .35 : .8) -
        (exploratory ? 1.8 * (Math.abs(cell % territory.W - exploratory.anchor % territory.W) +
          Math.abs(Math.floor(cell / territory.W) - Math.floor(exploratory.anchor / territory.W))) : 0) - (visits ? (exploratory ? 12 : 4) : 0) -
        (visits ? Math.max(0, 3 - (time - visits.at) / 30) : 0);
      if (value > best) { best = value; options = []; }
      if (value === best) options.push({ cell, distance, unknown: unknown.length });
    }
    for (const n of exits) {
      if (steps[n] >= 0 || memory.terrain[n]?.kind !== "land") continue;
      steps[n] = distance + 1;
      queue.push(n);
    }
  }
  return options;
}

const certainty = (here, known) => here ? "perçu" : known ? "souvenu" : "supposé";
const scoring = (urgency, efficacy, feasibility, ease) => {
  const factors = { urgency, efficacy, feasibility, ease };
  return Object.entries(P01.weights).reduce((total, [factor, weight]) => total + factors[factor] * weight, 0);
};

function resourceCandidate(person, { id, cell, task, type, firstAt, event, discovered, status, inferredFeasibility }, local, corrective, traces) {
  const { body, pos, memory } = person;
  if (memory.failures[id] || (local.has(id) && status !== "available")) return null;
  const need = taskNeeds[task];
  const urgency = (100 - body[need]) / 100;
  const own = memory.effects[id];
  const category = memory.categories[type];
  const experience = own ?? category;
  const learned = experience?.need === need ? experience : null;
  const expected = task === "rest" ? 30 : task === "drink" ? 24 : 12;
  const efficacy = Math.min(1, Math.min(100 - body[need], learned?.estimate ?? expected) / 40);
  const steps = (corrective ? walkingDistance : distance)(pos, cell);
  const feasibility = local.has(id) ? 1 : status === "available" ? .75 : inferredFeasibility ?? .30;
  const route = memory.routes[id];
  const knownEffort = route?.from === pos ? route.distance ?? route.steps : 0;
  const effort = Math.max(steps, knownEffort);
  const ease = 1 / (1 + effort / (4 * capacity(body)));
  const candidate = { task, need, target: id, cell, score: scoring(urgency, efficacy, feasibility, ease),
    evidence: { knowledge: certainty(local.has(id), event), observed: event ?? null,
      discovered: discovered ?? null, firstAt: firstAt ?? null, effect: learned?.event ?? null,
      effectKind: own ? "instance" : category ? "catégorie supposée" : null,
      estimate: learned?.estimate ?? null, route: route?.event ?? null, status: local.has(id) ? status : "incertain",
      degree: degree(body[need]), factors: { urgency, efficacy, feasibility, ease } } };
  traces?.set(candidate, { route: knownEffort > steps ? route.event : null });
  return candidate;
}

export function candidates(person, local, time, corrective = false, extension, traces, passage, guidance) {
  const { pos, body, memory, portion } = person;
  const ground = groundAt(pos, passage);
  const critical = guidance?.critical(person) ?? vitalCritical(body);
  const list = [];
  for (const [id, source] of Object.entries(memory.places)) {
    if (source.task === "eat" && portion) continue;
    const item = resourceCandidate(person, { ...source, id }, local, corrective, traces);
    if (item) list.push(item);
  }
  list.push(resourceCandidate(person, { ...ground, task: "rest", status: "available" }, local, corrective, traces));
  if (portion) list.push(resourceCandidate(person,
    { id: portion.source, type: "shrub", cell: pos, task: "eat", status: "available" },
    new Set([portion.source]), corrective, traces));

  const usable = list.filter(Boolean);
  extension?.knownOptions(person, local, (known) => {
    const item = resourceCandidate(person, known, local, corrective, traces);
    if (item) {
      const existing = usable.findIndex((entry) => entry.target === item.target);
      if (existing < 0) usable.push(item);
      else usable[existing] = item;
    }
    return item;
  });
  guidance?.resources(person, local, usable, (item) => resourceCandidate(person, item, local, corrective, traces));
  const search = (critical.length ? critical : P01.needs)
    .filter((need) => !usable.some((item) => item.need === need))
    .sort((a, b) => body[a] - body[b])[0];
  const explorationNeed = guidance?.search(person, usable, search) ??
    ((search && body[search] < P01.thresholds[0]) ? search : "curiosity");
  const urgency = explorationNeed === "curiosity" ? .43 : guidance?.searchUrgency(person, explorationNeed) ?? (100 - body[explorationNeed]) / 100;
  for (const route of frontier(person, time, guidance?.exploration(person, explorationNeed))) {
    const efficacy = route.unknown ? .75 : .5;
    const feasibility = 1;
    const ease = 1 / (1 + route.distance / 4);
    usable.push({ task: "explore", need: explorationNeed, target: null, cell: route.cell,
      score: scoring(urgency, efficacy, feasibility, ease),
      evidence: { knowledge: "frontière connue", degree: degree(body[explorationNeed] ?? 100),
        factors: { urgency, efficacy, feasibility, ease }, unknownEdges: route.unknown } });
  }
  const eligible = critical.length ? usable.filter((item) => critical.includes(item.need)) : usable;
  if (!critical.length && extension) eligible.push(...extension.candidates(person, time));
  extension?.adjust(person, eligible);
  const permitted = guidance?.candidates(person, eligible, critical) ?? eligible;
  return permitted.length ? permitted : [{ task: "wait", need: search ?? critical[0] ?? "curiosity",
    target: null, cell: pos, score: 0, evidence: { knowledge: "aucune option connue" } }];
}

const same = (left, right) => left?.task === right.task && left?.target === right.target &&
  left.cell === right.cell && left.evidence?.guide === right.evidence?.guide && Boolean(left.evidence?.sleep) === Boolean(right.evidence?.sleep) && left.evidence?.social?.key === right.evidence?.social?.key;

export function choose(person, local, time, random, corrective = false, extension, observeChoice, passage,
    keepCriticalRoutes = false, guidance) {
  const traces = observeChoice && new WeakMap();
  const list = candidates(person, local, time, corrective, extension, traces, passage, guidance);
  const active = person.intention;
  const critical = guidance?.critical(person) ?? vitalCritical(person.body);
  const goalValid = active && (!critical.length || critical.includes(active.need)) && (guidance?.canContinue(person, active) ?? true);
  // An exploration leg remains a valid choice after its frontier has moved.
  if (goalValid && active.task === "explore" && active.cell !== person.pos &&
      !list.some((item) => same(active, item))) {
    const frontier = list.find((item) => item.task === "explore");
    if (frontier) {
      const continuation = { ...frontier, cell: active.cell, score: frontier.score - 2, evidence: active.evidence };
      traces?.set(continuation, { continuation: true, factors: frontier.evidence.factors });
      list.push(continuation);
    }
  }
  const stability = extension?.stability(person, active) ?? P01.stability;
  const rank = (item) => item.score + (goalValid && same(active, item) ? stability : 0);
  const maximum = Math.max(...list.map(rank));
  const tied = list.filter((item) => Math.abs(rank(item) - maximum) < 1e-10);
  if (goalValid && tied.some((item) => same(active, item))) return null;
  // Seeing a known alternative on the way can reverse the ranking at every
  // junction. Keep a viable critical route for the same need until arrival,
  // a factual loss of access, or a competing vital need changes the choice.
  if (keepCriticalRoutes && goalValid && critical.includes(active.need) &&
      active.action?.phase === "move" && ["eat", "drink"].includes(active.task) &&
      list.some((item) => same(active, item)) && tied.every((item) => item.task === active.task)) return null;
  if (goalValid && guidance?.continueKnown?.(person, active) &&
      list.some((item) => same(active, item)) && tied.every((item) => item.need === active.need)) return null;
  const picked = tied.length > 1 ? tied[Math.floor(random() * tied.length)] : tied[0];
  observeChoice?.(person, picked, traces.get(picked));
  return { ...picked, cause: critical.length ? "privation-critique" : picked.evidence.social ? picked.evidence.social.motive :
    picked.task === "explore" ? "exploration" : "pertinence",
    evidence: { ...picked.evidence, alternatives: list.length, stability: goalValid ? stability : 0 } };
}

export function reasonOf(person) {
  if (person.body.health === 0) return "Décès par privation · " +
    Object.keys(person.death.causes).map((need) => needLabels[need].toLowerCase()).join(" et ");
  const intention = person.intention;
  if (!intention) return person.lastIntention?.outcome ?? "";
  const { evidence, task, need } = intention;
  const source = evidence.effect ? " · effet appris" :
    evidence.knowledge === "souvenu" ? " · lieu mémorisé" :
      evidence.knowledge === "perçu" ? " · ressource observée" : "";
  return `${labels[task]} · ${needLabels[need]}${source}`;
}
