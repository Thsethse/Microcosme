import { giftResult, giftTerms, reservation } from "./gift.mjs";
import { clamp } from "../mp05-dev/biology.mjs";
import { P01 } from "../mp05-dev/profile.mjs";
import { blockingCell, legMinutes, walkingLeg } from "../mp05-dev/mobility.mjs";
import { exact, requireValid } from "../mp05-dev/validation.mjs";
import { keyFor } from "../j03/knowledge.mjs";
import { receiptChance } from "../j03/interventions.mjs";
import { disposition } from "../mp07-dev/profile.mjs";
import { capacities, costOf, levelOf, parameters, powers } from "./parameters.mjs";
import { directions, markerPath, markerSight } from "./navigation.mjs";

const { faith, sign, vision, gift, exaltation } = parameters;
const epsilon = 1e-8;
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const check = (condition) => requireValid(condition, "CL-01 · registre des prières");
const range = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
const gauge = (n) => Number.isFinite(n) && n >= 0 && n <= 100;
export const validKey = (key) => typeof key === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(key) &&
  !Object.hasOwn(Object.prototype, key);
export const emptyRegister = () => ({ orders: {}, faith: {}, mastery: {}, responses: {}, requests: {}, proofs: {} });
export const activeOrders = (data) => Object.values(data.orders).filter((order) => order.end === null);
export const practiceLevel = (data, mode) => levelOf(data.mastery[mode] ?? 0);
export const exalted = (data, actor, capacity) =>
  activeOrders(data).find((order) => order.actor === actor && order.mode === "exaltation" &&
    order.settings.capacity === capacity);

export function limits(data, actor, mode, available, value) {
  const level = practiceLevel(data, mode);
  if (mode === "gift") return { min: gift.step, max: Math.min(Math.floor(100 - value + epsilon),
    Math.floor(available / gift.cost[level] + epsilon)) };
  if (mode === "vision") return { min: vision.minHours, max: vision.maxHours + (level >= 3 ? vision.durationBonus : 0),
    hourly: vision.costPerHour - (level >= 3 ? vision.discount : 0) };
  if (mode === "exaltation") return { min: exaltation.minHours,
    max: exaltation.maxHours + (level >= 2 ? exaltation.durationBonus : 0),
    step: exaltation.step, intensity: exaltation.maxIntensity + (level >= 1 ? exaltation.intensityBonus : 0) };
  return {};
}

export function terms(data, domain, actor, mode, settings, origin) {
  const level = practiceLevel(data, mode);
  const bounds = limits(data, actor, mode, Infinity, 0);
  if (mode === "sign") {
    const { destination } = settings;
    check(exact(settings, ["destination"]) && domain.passable(destination) && domain.passable(origin));
    const path = markerPath(origin, destination, domain.passable, level);
    check(path);
    return { level, duration: (sign.hours + (level >= 1 ? sign.durationBonus : 0)) * 60,
      cost: Math.max(sign.minimum, sign.perMarker * path.markers.length), ...path };
  }
  if (mode === "vision") {
    const { landmark, direction, hours } = settings;
    check(exact(settings, ["landmark", "direction", "hours"]) && typeof landmark === "string" &&
      directions.some(([id]) => id === direction) && range(hours, bounds.min, bounds.max));
    return { level, duration: vision.expiresHours * 60, cost: costOf(bounds.hourly * hours) };
  }
  if (mode === "gift") {
    if (domain.guidance?.compositeGift) return giftTerms(settings, level);
    const { need, amount } = settings;
    check(exact(settings, ["need", "amount"]) && P01.needs.includes(need) && range(amount, gift.step, 100));
    return { level, duration: null, cost: costOf(amount * gift.cost[level]) };
  }
  const { capacity, intensity, hours } = settings;
  check(mode === "exaltation" && exact(settings, ["capacity", "intensity", "hours"]) &&
    capacities.includes(capacity) && range(intensity, bounds.step, bounds.intensity) && intensity % bounds.step === 0 &&
    range(hours, bounds.min, bounds.max) && !exalted(data, actor, capacity));
  return { level, duration: hours * 60,
    cost: costOf(exaltation.costPerStepHour * intensity / bounds.step * hours * (level >= 3 ? exaltation.discount : 1)) };
}

export function changeFaith(data, actor, amount) {
  if (amount) data.faith[actor] = clamp((data.faith[actor] ?? faith.initial) + amount);
}

export function receiptScore(data, domain, order, actor, index) {
  const normal = disposition(["J03", domain.data.seed, actor, index, "receptivity"]);
  const boost = exalted(data, actor, "receptivity");
  const clarity = order.mode === "sign" && order.level >= 2 ? sign.clarityBonus :
    order.mode === "vision" && order.level >= 1 ? vision.clarityBonus : 0;
  return { base: clamp(normal + clarity), effective: clamp(normal * (1 + (boost?.settings.intensity ?? 0) / 100) + clarity),
    exaltation: boost?.id ?? null };
}

export function followingElapsed(track, at) {
  return at - track.lastProgress - (track.paused ?? 0) - (track.suspended ? at - track.suspended.at : 0);
}

function progressAt(track, at) {
  track.lastProgress = at;
  if (Object.hasOwn(track, "paused")) {
    track.paused = 0;
    if (track.suspended) track.suspended.at = at;
  }
}

export function judgmentOf(order, accepted) {
  if (!accepted) return "opaque";
  return order.mode === "gift" || order.mode === "exaltation" ? "effect" : "to-explore";
}

export function dispositionOf(person, order, accepted) {
  if (!accepted) return "difficult";
  if (order.mode === "gift") return person.social.traits.prudence > 85 ? "neutral" : "favorable";
  if (order.mode === "exaltation") return "neutral";
  if (person.social.traits.curiosity >= 50 || person.social.traits.perseverance >= 60) return "favorable";
  return "neutral";
}

export function reduce(data, entry, domain, state, available) {
  const { action, at, event, actor, id } = entry;
  const person = state.actors.find((item) => item.id === actor);
  const order = Object.hasOwn(data.orders, id) ? data.orders[id] : null;
  const actorAlive = person && !(person.death?.at < at);
  const track = actor && order?.tracks[actor];
  const fields = (...names) => exact(entry, ["kind", "at", "action", ...names]);
  if (action === "create") {
    const { command, origin, terms: supplied, fact, before } = entry;
    check(fields("event", "actor", "command", "origin", "terms", "fact", "before") &&
      actorAlive && (!state.extinction || at < state.extinction.at) && exact(command, ["mode", "settings", "prayer", "key"]) &&
      powers.includes(command.mode) && validKey(command.key) &&
      !Object.hasOwn(data.requests, command.key) && !Object.hasOwn(data.orders, event) && domain.passable(origin));
    const { mode, settings, prayer, key } = command;
    const measured = terms(data, domain, actor, mode, settings, origin);
    check(same(measured, supplied) && available >= measured.cost);
    if (prayer !== null) {
      const current = state.divine.prayers.find(({ open }) => open.id === prayer);
      check(current?.open.actor === actor && current.open.at <= at && current.open.facts.until > at &&
        (!current.close || current.close.id > event) && !Object.hasOwn(data.responses, prayer));
    }
    if (mode === "vision") {
      const known = state.guidance.people[actor].knowledge[keyFor(settings.landmark, "position")];
      check(exact(fact, ["cell", "event"]) && domain.passable(fact.cell) && range(fact.event, 1, event - 1) &&
        known?.value === fact.cell && known.status !== "obsolete" && known.event === fact.event && known.at <= at);
    } else check(fact === null);
    const composite = mode === "gift" && domain.guidance.compositeGift;
    const result = composite ? giftResult(before, settings) : null;
    if (!composite) check(mode === "gift" ? gauge(before) && before + settings.amount <= 100 + epsilon : before === null);
    if (prayer !== null) data.responses[prayer] = event;
    data.requests[key] = event;
    data.orders[event] = { id: event, actor, mode, settings, prayer, at, origin, ...measured,
      until: measured.duration === null ? null : at + measured.duration, fact, before,
      remainder: composite ? Object.fromEntries(Object.keys(measured.costs).map((need) => [need, settings[need]])) :
        mode === "gift" ? settings.amount : null, tracks: {}, end: null, award: null,
      ...(composite ? { ...result, pendingReceipt: result.amount === 0 } : {}) };
    return;
  }
  if (action === "acknowledge") {
    check(fields("actor", "id") && order?.pendingReceipt && actor === order.actor && at >= order.at &&
      nextReceipt(data)?.id === id);
    order.pendingReceipt = false;
    return;
  }
  if (action === "loss") {
    const { need, before, after, activity } = entry;
    check(fields("actor", "need", "before", "after", "activity") && actorAlive && P01.needs.includes(need) &&
      gauge(before) && gauge(after) && before > after &&
      Object.hasOwn(P01.activity, activity) &&
      Math.abs(after - clamp(before + P01.hourly[need] * P01.activity[activity][P01.needs.indexOf(need)] / 60)) < epsilon);
    let loss = before - after;
    for (const gift of activeOrders(data)) {
      if (gift.mode !== "gift" || gift.actor !== actor) continue;
      const left = gift.costs ? gift.remainder[need] : gift.settings.need === need ? gift.remainder : 0;
      if (!left) continue;
      const used = Math.min(loss, left);
      const remaining = left - used < epsilon ? 0 : left - used;
      if (gift.costs) gift.remainder[need] = remaining;
      else gift.remainder = remaining;
      loss -= used;
      if (loss <= 0) break;
    }
    return;
  }
  check(order && order.at <= at && (order.end === null || action === "benefit" &&
    (order.mode === "exaltation" || ["arrived", "completed"].includes(order.end.reason) && order.end.at === at - 1)));
  if (action === "receive") {
    const { cell, marker, accepted, judgment, appreciation } = entry;
    check(fields("event", "id", "actor", "cell", "marker", "accepted", "judgment", "appreciation") && actorAlive && domain.passable(cell));
    const index = state.actors.indexOf(person);
    const signal = order.mode === "sign";
    const indirect = signal || order.mode === "vision";
    if (signal) {
      check(range(marker, 0, order.markers.length - 1) &&
        markerSight(cell, domain.passable, order.level).has(order.markers[marker].cell) && !track?.seen.includes(marker));
    } else check(actor === order.actor && marker === null && !track);
    const score = receiptScore(data, domain, order, actor, index);
    const received = !indirect || (signal && track?.accepted) ||
      receiptChance(domain.data.seed, id, actor) < score.effective;
    check(accepted === Boolean(received) && judgment === judgmentOf(order, accepted) &&
      appreciation === (track ? "neutral" : dispositionOf(person, order, accepted)));
    const enabledBy = indirect && accepted && receiptChance(domain.data.seed, id, actor) >= score.base ?
      score.exaltation : null;
    const memory = track ?? { heard: event, accepted, judgment, appreciation, enabledBy, seen: [], marker: null, phase: order.mode === "vision" ? "approach" :
      signal ? "marker" : "effect", walked: 0, visits: {}, previous: null, lastMove: null, steps: 0,
      lastProgress: at, abandoned: false, outcome: null, persistedBy: null, leg: null,
      ...(domain.guidance.corrective ? { paused: 0, suspended: null, resumed: null } : {}) };
    if (signal) {
      memory.seen.push(marker);
      if (accepted && (memory.marker === null || marker > memory.marker)) {
        memory.marker = marker;
        memory.phase = "marker";
        progressAt(memory, at);
      }
    }
    order.tracks[actor] = memory;
    if (!track) changeFaith(data, actor, faith.reception[appreciation]);
    return;
  }
  if (action === "arrive") {
    const { cell } = entry;
    check(fields("event", "id", "actor", "cell") && track?.accepted && !track.abandoned &&
      (order.mode === "sign" && track.phase === "marker" && order.markers[track.marker].cell === cell ||
        order.mode === "vision" && track.phase === "approach" && order.fact.cell === cell));
    track.phase = "direction";
    progressAt(track, at);
    return;
  }
  if (action === "walk") {
    const { decision, from, to, moved, prior, ability, progress } = entry;
    const leg = walkingLeg(from, to);
    const speed = exalted(data, actor, "speed");
    check(fields("id", "actor", "decision", "from", "to", "moved", "prior", "ability", "progress") &&
      track?.accepted && !track.abandoned && range(decision, track.heard + 1, state.nextEvent - 1) &&
      domain.passable(from) && leg && blockingCell(leg, domain.passable) === undefined && P01.capacity.includes(ability) &&
      progress === ability * (1 + (speed?.settings.intensity ?? 0) / 100) &&
      (decision === track.leg?.decision ? track.leg.from === from && track.leg.to === to &&
        !track.leg.moved && track.leg.elapsed === prior : prior === 0 && (track.leg === null || decision > track.leg.decision)) &&
      moved === (prior + progress + 1e-10 >= legMinutes(from, to)) &&
      (track.lastMove === null || at > track.lastMove));
    check(order.mode !== "vision" || track.phase !== "direction" || track.walked < order.settings.hours * 60);
    track.lastMove = at;
    track.leg = { decision, from, to, elapsed: prior + progress, moved };
    if (track.phase === "direction" && order.mode === "vision") track.walked++;
    if (moved) {
      track.previous = from;
      track.visits[to] = (track.visits[to] ?? 0) + 1;
      track.steps++;
      progressAt(track, at);
    }
    return;
  }
  if (action === "suspend" || action === "resume") {
    const { reason } = entry;
    check(domain.guidance.corrective && fields("event", "id", "actor", "reason") &&
      ["sign", "vision"].includes(order.mode) && track?.accepted && !track.abandoned &&
      ["night", "sleep", "priority", "autonomous"].includes(reason));
    if (action === "suspend") {
      check(!track.suspended);
      track.suspended = { at, reason, event };
    } else {
      check(track.suspended?.reason === reason && at >= track.suspended.at);
      track.paused += at - track.suspended.at;
      track.suspended = null;
      track.resumed = event;
    }
    return;
  }
  if (action === "persist") {
    const { exaltation: modifier } = entry;
    const boost = exalted(data, actor, "perseverance");
    const { idleMinutes, idlePerPoint, revisitLimit, revisitPerPoints } = parameters.following;
    const base = person?.social.traits.perseverance;
    const effective = clamp(base * (1 + (boost?.settings.intensity ?? 0) / 100));
    const exceeds = (score) => followingElapsed(track, at) > idleMinutes + idlePerPoint * score ||
      Object.values(track.visits).some((count) => count > revisitLimit + Math.floor(score / revisitPerPoints));
    check(fields("event", "id", "actor", "exaltation") && boost?.id === modifier &&
      track?.accepted && !track.abandoned && track.persistedBy !== modifier && exceeds(base) && !exceeds(effective));
    track.persistedBy = modifier;
    return;
  }
  if (action === "abandon") {
    check(fields("event", "id", "actor") && track?.accepted && !track.abandoned && !track.suspended &&
      ["vision", "sign"].includes(order.mode) && at > track.lastProgress);
    track.abandoned = true;
    if (order.mode === "sign" && track.steps > 0 && !track.outcome) changeFaith(data, actor, faith.experience.adverse);
    return;
  }
  if (action === "benefit") {
    const { proof } = entry;
    check(fields("event", "id", "actor", "proof") && actorAlive && order.award === null &&
      typeof proof?.key === "string" && !Object.hasOwn(data.proofs, proof.key));
    if (order.costs) {
      check(actor === order.actor && at === order.at && order.amount > 0 &&
        same(proof, { key: "gift:" + id, after: order.after, amount: order.amount }));
    } else if (order.mode === "gift") {
      check(exact(proof, ["key", "before", "after", "used"]) && actor === order.actor && proof.before === order.before &&
        proof.before <= parameters.prayer.threshold && proof.after === clamp(proof.before + order.settings.amount) &&
        proof.after > proof.before && proof.key === "gift:" + id && at > order.at &&
        proof.used === order.settings.amount - order.remainder && proof.used >= 1 - epsilon);
    } else if (order.mode === "exaltation") {
      const { capacity } = order.settings;
      check(actor === order.actor);
      if (capacity === "speed") {
        check(exact(proof, ["key", "decision", "from", "to", "base", "effective", "before", "distance"]) &&
          proof.key === "stride:" + proof.decision + ":" + proof.to &&
          range(proof.decision, 1, event - 1) && domain.passable(proof.from) && domain.passable(proof.to) &&
          P01.capacity.includes(proof.base) && proof.effective === proof.base * (1 + order.settings.intensity / 100) &&
          proof.before + proof.base + 1e-10 < proof.distance && proof.before + proof.effective + 1e-10 >= proof.distance);
      } else {
        const guided = data.orders[proof.guidance];
        const guidedTrack = guided?.tracks[actor];
        check(guidedTrack?.accepted && guidedTrack.steps > 0 && range(proof.decision, guidedTrack.heard + 1, event - 1));
        if (capacity === "receptivity") {
          check(exact(proof, ["key", "decision", "discovery", "subject", "property", "guidance"]) &&
            guidedTrack.enabledBy === id && guidedTrack.lastMove === at - 1 &&
            guidedTrack.leg?.moved && guidedTrack.leg.decision === proof.decision &&
            range(proof.discovery, proof.decision + 1, event - 1) &&
            proof.key === "discovery:" + proof.discovery && proof.property === "position" &&
            ["source-", "arbuste-"].some((prefix) => proof.subject?.startsWith(prefix)));
        } else {
          check(exact(proof, ["key", "decision", "to", "guidance"]) && guidedTrack.persistedBy === id &&
            proof.key === "stride:" + proof.decision + ":" + proof.to && guidedTrack.visits[proof.to] > 0 &&
            guidedTrack.lastMove === at && domain.passable(proof.to));
        }
      }
    } else {
      check(exact(proof, ["key", "decision", "discovery", "subject", "property"]) &&
        track?.accepted && track.steps > 0 && track.lastMove === at - 1 &&
        track.leg?.moved && track.leg.decision === proof.decision && range(proof.decision, track.heard + 1, proof.discovery - 1) &&
        range(proof.discovery, 1, event - 1) && ["source-", "arbuste-"].some((prefix) => proof.subject?.startsWith(prefix)) &&
        proof.property === "position" && proof.key === "discovery:" + proof.discovery);
    }
    order.award = event;
    if (track) track.outcome = event;
    data.proofs[proof.key] = event;
    data.mastery[order.mode] = (data.mastery[order.mode] ?? 0) + 1;
    changeFaith(data, actor, faith.experience.beneficial);
    return;
  }
  if (action === "release") {
    const { reason, cell } = entry;
    if (order.costs) {
      const { need } = entry;
      check(fields("event", "id", "actor", "reason", "cell", "need") && actor === order.actor &&
        Object.hasOwn(order.remainder, need) && (reason === "death" && person.death?.at === at ||
          reason === "spent" && order.remainder[need] === 0));
      delete order.remainder[need];
      if (!Object.keys(order.remainder).length) order.end = { at, reason, event };
      return;
    }
    check(fields("event", "id", "actor", "reason", "cell") && actor === order.actor &&
      (reason === "withdrawn" || reason === "expired" && at === order.until ||
        reason === "death" && person.death?.at === at ||
        reason === "spent" && order.mode === "gift" && order.remainder === 0 ||
        reason === "arrived" && order.mode === "sign" && cell === order.settings.destination ||
        reason === "completed" && order.mode === "vision" && track?.walked === order.settings.hours * 60 ||
        reason === "abandoned" && order.mode === "vision" && track?.abandoned ||
        reason === "unreceived" && order.mode === "vision" && track?.accepted === false));
    if (order.mode === "gift") order.remainder = 0;
    order.end = { at, reason, event };
    if (order.mode === "vision" && ["abandoned", "expired"].includes(reason) && track?.accepted && track.steps > 0 && !order.award) {
      changeFaith(data, actor, faith.experience.adverse);
    }
    return;
  }
  check(false);
}

const nextReceipt = (data) => Object.values(data.orders).find((order) => order.pendingReceipt);
export const nextGratitude = (recognitions) => recognitions.find((proof) => proof.collectedAt === null);

export function nextEncounter(data, recognitions) {
  const proof = nextGratitude(recognitions);
  const receipt = nextReceipt(data);
  if (!receipt || proof && proof.id < receipt.id) return proof;
  return { id: receipt.id, intervention: receipt.id, actor: receipt.actor, amount: 0 };
}

export function account(ledger, entry, domain) {
  if (entry.action === "collect") {
    // Live and replayed transactions must settle the same outstanding proof.
    const proof = nextGratitude(ledger.recognitions);
    check(domain.guidance.gratitude && exact(entry, ["kind", "at", "action", "recognition"]) &&
      proof && proof.id === entry.recognition && entry.at >= proof.at);
    proof.collectedAt = entry.at;
    return;
  }
  if (entry.action === "create") {
    if (entry.terms.costs) {
      for (const [need, cost] of Object.entries(entry.terms.costs)) {
        ledger.reservations.set(reservation(entry.event, need), cost);
      }
    } else ledger.reservations.set(entry.event, entry.terms.cost);
  }
  if (entry.action === "release") ledger.reservations.delete(reservation(entry.id, entry.need));
  if (entry.action === "benefit") ledger.recognitions.push({ id: entry.event, at: entry.at, actor: entry.actor,
    source: "prière", intervention: entry.id, ...entry.proof, amount: entry.proof.amount ?? parameters.recognition,
    ...(domain.guidance.gratitude ? { collectedAt: null } : {}) });
}

const replays = new WeakMap();
export function replay(ledger) {
  if (!replays.has(ledger)) replays.set(ledger, { data: emptyRegister(), event: 0, events: new Set(), losses: new Set() });
  return replays.get(ledger);
}

export function validateAccount(ledger, entry, domain, state, checks) {
  // Collection is checked by account() against the journal in replay order.
  // It adds no simulation event, preserving the deterministic event sequence.
  const saved = replay(ledger);
  if (domain.guidance.compositeGift && ["acknowledge", "collect"].includes(entry.action)) {
    const current = nextEncounter(saved.data, ledger.recognitions);
    check(current && (entry.action === "collect" ? current.amount > 0 && current.id === entry.recognition :
      current.amount === 0 && current.id === entry.id));
  }
  if (entry.action === "collect") return domain.guidance.gratitude === true;
  if (entry.event !== undefined) {
    check(checks.eventId(entry.event) && entry.event > saved.event);
    const event = state.events.find(({ id }) => id === entry.event);
    const { kind, at, event: id, actor, ...facts } = entry;
    check(!event || event.at === at && event.actor === actor && event.type === "cl-" + entry.action && event.target === null &&
      (event.because ?? null) === (entry.id ?? entry.command?.prayer ?? null) && same(event.facts, facts));
    saved.event = entry.event;
    saved.events.add(id);
  }
  if (entry.action === "walk") {
    const decision = state.events.find(({ id }) => id === entry.decision);
    check(!decision || decision.actor === entry.actor && decision.type === "decision" &&
      decision.facts.evidence.cl === entry.id && decision.facts.cell === entry.to && decision.at < entry.at);
  }
  if (entry.action === "loss") {
    const key = [entry.at, entry.actor, entry.need].join("/");
    check(!saved.losses.has(key));
    saved.losses.add(key);
  }
  if (entry.action === "release") check(ledger.reservations.has(reservation(entry.id, entry.need)));
  if (entry.action === "benefit" && entry.proof?.discovery) {
    const source = state.events.find(({ id }) => id === entry.proof.discovery);
    check((!source || source.actor === entry.actor && source.type === "property-discovered" &&
      source.target === entry.proof.subject && source.facts.property === entry.proof.property) &&
      !ledger.recognitions.some(({ confirmation }) => confirmation === entry.proof.discovery));
  }
  reduce(saved.data, entry, domain, state, ledger.balance().available);
  return true;
}

export function validateState(state, ledger) {
  const saved = replay(ledger);
  // A Don is applied synchronously. Check the entire causal sequence, including
  // receipts that have since fallen out of the short event history.
  const asleep = new Set();
  const last = new Map();
  for (const [index, entry] of state.divine.audit.entries()) {
    if (entry.kind === "guidance" && entry.action === "sleep") asleep.add(entry.actor);
    if (entry.kind === "guidance" && entry.action === "wake") asleep.delete(entry.actor);
    if (entry.kind !== "cl-prayer" || entry.action !== "create") continue;
    const order = saved.data.orders[entry.event];
    if (!order.costs) continue;
    const prior = last.get(order.actor);
    if (prior?.at === order.at) check(same(prior.after, order.before));
    last.set(order.actor, order);
    let cursor = index;
    const following = (action) => {
      const row = state.divine.audit[++cursor];
      check(row?.kind === "cl-prayer" && row.id === order.id && row.at === order.at &&
        row.actor === order.actor && row.action === action && row.event === order.id + cursor - index);
    };
    if (!asleep.has(order.actor)) following("receive");
    else check(!order.tracks[order.actor]);
    if (order.amount) following("benefit");
    check((order.award !== null) === (order.amount > 0));
    for (const [need, cost] of Object.entries(order.costs)) {
      const held = ledger.reservations.get(reservation(order.id, need));
      check(Object.hasOwn(order.remainder, need) ? order.remainder[need] > 0 && held === cost : held === undefined);
    }
  }
  check(same(state.guidance.cl, saved.data) &&
    state.events.every((event) => !event.type.startsWith("cl-") || saved.events.has(event.id)) &&
    activeOrders(saved.data).every((order) => (order.until === null || order.until > state.time) &&
      !state.actors.find(({ id }) => order.actor === id).death &&
      (order.costs ? Object.keys(order.remainder).length > 0 : ledger.reservations.get(order.id) === order.cost &&
        (order.mode !== "gift" || order.remainder > 0))));
  for (const person of state.actors) {
    const recent = last.get(person.id);
    if (recent?.at === state.time) {
      for (const [need, value] of Object.entries(recent.after)) check(person.body[need] === value);
    }
    const pending = activeOrders(saved.data).filter((order) => order.mode === "gift" && order.actor === person.id);
    for (const need of P01.needs) check(person.body[need] + epsilon >= pending.reduce((sum, order) =>
      sum + (order.costs ? order.remainder[need] ?? 0 : order.settings.need === need ? order.remainder : 0), 0));
    const evidence = person.intention?.evidence;
    if (!evidence?.cl) continue;
    const order = saved.data.orders[evidence.cl];
    check(order?.tracks[person.id]?.heard === evidence.guide && person.intention.task === "explore");
  }
}

export const eventTypes = ["create", "release", "receive", "arrive", "suspend", "resume", "persist", "abandon", "benefit"].map((kind) => "cl-" + kind);
