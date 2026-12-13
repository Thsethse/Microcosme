import { giftResult, needs } from "./gift.mjs";
import { clamp } from "../mp05-dev/biology.mjs";
import { P01 } from "../mp05-dev/profile.mjs";
import { distance } from "../mp05-dev/ecology.mjs";
import { receiptChance } from "../j03/interventions.mjs";
import { night, vital } from "../j03/rest.mjs";
import { directionalStep, directions, markerSight, toward } from "./navigation.mjs";
import { activeOrders, dispositionOf, exalted, followingElapsed, judgmentOf, limits, nextEncounter, nextGratitude, practiceLevel, receiptScore, reduce, terms, validKey } from "./register.mjs";
import { engaged, knownSolutions, preferKnown, pressing } from "./autonomy.mjs";
import { capacities, parameters, powers } from "./parameters.mjs";

const epsilon = 1e-8;

export function openInterventions({ state, domain, people, emit, mechanics, rest, personal, object }) {
  const data = state.guidance.cl;
  const corrected = domain.guidance.corrective;
  const balance = mechanics.controls.power;
  const byId = new Map(people.map((person) => [person.id, person]));
  const active = () => activeOrders(data);
  const fromIntention = (intention) => data.orders[intention?.evidence.cl];
  const prayer = (id) => state.divine.prayers.find(({ open }) => open.id === id);
  const multiplier = (order) => 1 + (order?.settings.intensity ?? 0) / 100;

  function record(action, actor, facts, eventful = true) {
    const entry = { kind: "cl-prayer", at: state.time, action, actor, ...facts };
    if (eventful) {
      // Validate and apply before publishing a causal event or changing the pool.
      entry.event = state.nextEvent;
      reduce(data, entry, domain, state, balance().available);
      emit({ type: "cl-" + action, actor, target: null,
        ...((facts.id ?? facts.command?.prayer) ? { because: facts.id ?? facts.command.prayer } : {}), facts: { action, ...facts } });
    } else reduce(data, entry, domain, state, balance().available);
    mechanics.account(entry);
    return entry.event;
  }

  function prayerAvailable(episode) {
    return episode && !episode.close && episode.open.facts.until > state.time && !data.responses[episode.open.id];
  }

  function landmarks(person) {
    return Object.values(personal(person).knowledge).filter((fact) =>
      fact.property === "position" && fact.status === "confirmed" && object(fact.subject)?.active !== false &&
      domain.passable(fact.value)).map((fact) => ({ id: fact.subject, cell: fact.value, event: fact.event }));
  }

  function requirements(person, mode, settings, prayerId) {
    if (!person || person.death || state.extinction) throw new Error("Cet habitant ne peut plus recevoir d’intervention.");
    const episode = prayer(prayerId);
    if (prayerId !== null && (!prayerAvailable(episode) || episode.open.actor !== person.id)) {
      throw new Error("Cette prière n’est plus disponible.");
    }
    const available = balance().available;
    const origin = person.pos;
    const quote = terms(data, domain, person.id, mode, settings, origin);
    const before = quote.costs ? Object.fromEntries(needs.map((need) => [need, person.body[need]])) :
      mode === "gift" ? person.body[settings.need] : null;
    if (quote.costs) giftResult(before, settings);
    if (quote.cost > available || mode === "gift" && !quote.costs &&
        settings.amount > limits(data, person.id, mode, available, before).max) {
      throw new Error("La jauge ou la puissance disponible ne suffit pas.");
    }
    const landmark = mode === "vision" ? landmarks(person).find(({ id }) => id === settings.landmark) : null;
    if (mode === "vision" && !landmark) throw new Error("L’habitant ne connaît pas ce repère.");
    const fact = landmark ? { cell: landmark.cell, event: landmark.event } : null;
    return { terms: quote, origin, before, fact };
  }

  function benefit(order, person, proof) {
    if (order.award !== null || Object.hasOwn(data.proofs, proof.key)) return;
    if (proof.discovery && state.divine.recognitions.some(({ confirmation }) => confirmation === proof.discovery)) return;
    record("benefit", person.id, { id: order.id, proof });
  }

  function release(order, reason, spentNeed) {
    if (order.end) return false;
    const person = byId.get(order.actor);
    if (order.costs) {
      if (reason === "withdrawn") return false;
      for (const need of spentNeed ? [spentNeed] : Object.keys(order.remainder)) {
        record("release", order.actor, { id: order.id, reason, cell: person.pos, need });
      }
      return true;
    }
    const remaining = order.remainder;
    record("release", order.actor, { id: order.id, reason, cell: person.pos });
    if (reason === "withdrawn" && order.mode === "gift") {
      const need = order.settings.need;
      person.body[need] = clamp(person.body[need] - remaining);
    }
    return true;
  }

  function receive(order, person, marker = null) {
    const track = order.tracks[person.id];
    const score = receiptScore(data, domain, order, person.id, people.indexOf(person));
    const accepted = order.mode === "gift" || order.mode === "exaltation" || Boolean(track?.accepted) ||
      receiptChance(domain.data.seed, order.id, person.id) < score.effective;
    record("receive", person.id, { id: order.id, cell: person.pos, marker, accepted,
      judgment: judgmentOf(order, accepted), appreciation: track ? "neutral" : dispositionOf(person, order, accepted) });
    const enabledBy = !track && order.tracks[person.id].enabledBy;
    if (enabledBy) {
      const modifier = data.orders[enabledBy];
      if (!modifier.tracks[person.id]) receive(modifier, person);
    }
    if (order.mode === "vision" && !accepted) release(order, "unreceived");
  }

  function perceive(person) {
    if (rest.sleeping(person) || person.death) return;
    for (const order of active()) {
      if (order.mode === "sign") {
        const viewed = markerSight(person.pos, domain.passable, order.level);
        const track = order.tracks[person.id];
        if (track?.abandoned) continue;
        order.markers.forEach(({ cell }, idx) => {
          if (viewed.has(cell) && !order.tracks[person.id]?.seen.includes(idx)) receive(order, person, idx);
        });
      } else if (order.mode === "vision" && order.actor === person.id && !order.tracks[person.id]) receive(order, person);
    }
  }

  function create(actor, mode, settings, prayerId = null, key) {
    if (!validKey(key) || !powers.includes(mode)) {
      throw new Error("Commande de prière invalide.");
    }
    if (Object.hasOwn(data.requests, key)) {
      const prior = data.orders[data.requests[key]];
      if (prior.actor !== actor || prior.mode !== mode || prior.prayer !== prayerId ||
          JSON.stringify(prior.settings) !== JSON.stringify(settings)) throw new Error("Cette commande a déjà été utilisée.");
      return prior.id;
    }
    const person = byId.get(actor);
    const details = requirements(person, mode, settings, prayerId);
    const id = record("create", actor, { command: { mode, settings: { ...settings }, prayer: prayerId, key }, ...details });
    const order = data.orders[id];
    if (order.costs) {
      Object.assign(person.body, order.after);
      if (!rest.sleeping(person)) receive(order, person);
      if (order.amount) benefit(order, person, { key: "gift:" + id, after: order.after, amount: order.amount });
    } else if (mode === "gift") {
      person.body[settings.need] = clamp(details.before + settings.amount);
      if (!rest.sleeping(person)) receive(order, person);
    } else if (mode === "vision" && !rest.sleeping(person)) receive(order, person);
    else if (mode === "sign") {
      for (const witness of people) perceive(witness);
    }
    return id;
  }

  function regulated(person, before, activity) {
    for (const need of P01.needs) {
      const pending = active().filter((order) => order.mode === "gift" && order.actor === person.id &&
        (order.costs ? order.remainder[need] > 0 : order.settings.need === need));
      if (!pending.length || before[need] <= person.body[need]) continue;
      record("loss", person.id, { need, before: before[need], after: person.body[need], activity }, false);
      for (const order of pending) {
        if (order.costs) {
          if (order.remainder[need] === 0) release(order, "spent", need);
          continue;
        }
        const used = order.settings.amount - order.remainder;
        if (order.before <= parameters.prayer.threshold && used >= parameters.gift.step - epsilon) {
          benefit(order, person, { key: "gift:" + order.id, before: order.before,
            after: clamp(order.before + order.settings.amount), used });
        }
        if (order.remainder === 0) release(order, "spent");
      }
    }
  }

  const perseverance = (person) => clamp(person.social.traits.perseverance *
    multiplier(exalted(data, person.id, "perseverance")));

  function purpose(order, person) {
    if (!corrected || order.actor !== person.id) return "curiosity";
    const need = prayer(order.prayer)?.open.facts.need;
    return need && person.body[need] < parameters.prayer.satisfied ? need : "curiosity";
  }

  function interruption(person, order, critical, nightNow) {
    if (rest.sleeping(person)) return "sleep";
    const need = purpose(order, person);
    if (critical.length && !critical.includes(need)) return "priority";
    if (nightNow && !critical.includes(need)) return "night";
    const anchor = personal(person).anchor;
    if (need !== "curiosity" && (engaged(person, need, state.time, anchor) ||
        pressing(person, need) && knownSolutions(person, need, state.time, null, anchor).length)) return "autonomous";
    return null;
  }

  function advance() {
    for (const order of active()) {
      if (order.until === state.time) {
        release(order, "expired");
        continue;
      }
      for (const [actor, track] of Object.entries(order.tracks)) {
        const person = byId.get(actor);
        if (!["sign", "vision"].includes(order.mode) || !track.accepted || track.abandoned || person.death) continue;
        const { idleMinutes, idlePerPoint, revisitLimit, revisitPerPoints } = parameters.following;
        if (corrected) {
          const reason = interruption(person, order, vital(person.body), night(state.time));
          if (reason) {
            if (!track.suspended) record("suspend", actor, { id: order.id, reason });
            continue;
          }
          if (track.suspended) record("resume", actor, { id: order.id, reason: track.suspended.reason });
        } else if (rest.sleeping(person) || night(state.time) || vital(person.body).length) continue;
        const exceeds = (score) => followingElapsed(track, state.time) > idleMinutes + score * idlePerPoint ||
          Object.values(track.visits).some((count) => count > revisitLimit + Math.floor(score / revisitPerPoints));
        if (!exceeds(person.social.traits.perseverance)) continue;
        if (!exceeds(perseverance(person))) {
          const modifier = exalted(data, actor, "perseverance");
          if (modifier && track.persistedBy !== modifier.id) {
            record("persist", actor, { id: order.id, exaltation: modifier.id });
            if (!modifier.tracks[actor]) receive(modifier, person);
          }
          continue;
        }
        record("abandon", actor, { id: order.id });
        if (order.mode === "vision") release(order, "abandoned");
      }
    }
  }

  function resolveSigns() {
    for (const order of active()) {
      if (order.mode === "sign" && byId.get(order.actor).pos === order.settings.destination) release(order, "arrived");
    }
  }

  function departed(person) {
    for (const order of active()) if (order.actor === person.id) release(order, "death");
  }

  function proposals(person, list, critical, nightNow) {
    if (rest.sleeping(person) || !corrected && (critical.length || nightNow)) return;
    for (const order of active()) {
      const track = order.tracks[person.id];
      if (!track?.accepted || track.abandoned || !["sign", "vision"].includes(order.mode)) continue;
      if (corrected && interruption(person, order, critical, nightNow)) continue;
      const need = purpose(order, person);
      const marker = order.mode === "sign" ? order.markers[track.marker] : null;
      const cell = track.phase === "marker" ? marker.cell : track.phase === "approach" ? order.fact.cell : null;
      const next = cell === null ? directionalStep(person, marker ? marker.heading : order.settings.direction,
        track.previous, track.visits, order.mode === "vision" ? order.level : 0) :
        cell === person.pos ? cell : toward(person, cell);
      if (next === null) continue;
      const { following } = parameters;
      const inclination = (perseverance(person) + person.social.traits.curiosity) / 200;
      const influence = following.influence * inclination;
      const urgency = need === "curiosity" ? 0 : (parameters.prayer.satisfied - person.body[need]) *
        P01.weights.urgency / 100;
      const score = clamp(following.baseline + influence + urgency - (cell === null ? 0 : distance(person.pos, cell) / 3));
      list.push({ task: "explore", need, target: null, cell: next, score,
        evidence: { knowledge: order.mode === "sign" ? "lueur observée" : "repère de la vision",
          guide: track.heard, cl: order.id, influences: { divine: { value: influence, event: track.heard } } } });
    }
  }

  function canContinue(person, intention) {
    const order = fromIntention(intention);
    if (!order) return true;
    return !order.end && !order.tracks[person.id]?.abandoned &&
      (!corrected || !interruption(person, order, vital(person.body), night(state.time)));
  }

  function finished(person, intention, event) {
    const order = fromIntention(intention);
    const track = order?.tracks[person.id];
    if (!track?.accepted || order.end || event.facts.status !== "completed") return;
    if (track.phase === "marker" && order.markers[track.marker].cell === person.pos ||
        track.phase === "approach" && order.fact.cell === person.pos) {
      record("arrive", person.id, { id: order.id, cell: person.pos });
    }
  }

  function walking(person, ability) {
    return ability * multiplier(exalted(data, person.id, "speed"));
  }

  function walked(person, intention, { cost, ability, progress, from, to, moved, prior }) {
    const order = fromIntention(intention);
    if (order && !order.end && !order.tracks[person.id].abandoned) {
      record("walk", person.id, { id: order.id, decision: intention.event, from, to, moved, prior, ability, progress }, false);
      if (order.mode === "vision" && order.tracks[person.id].walked === order.settings.hours * 60) release(order, "completed");
    }
    const speed = exalted(data, person.id, "speed");
    if (!moved) return;
    const key = "stride:" + intention.event + ":" + to;
    if (speed && prior + ability + 1e-10 < cost) {
      if (!speed.tracks[person.id]) receive(speed, person);
      benefit(speed, person, { key, decision: intention.event,
        from, to, base: ability, effective: progress, before: prior, distance: cost });
    }
    const sustainedBy = order?.tracks[person.id]?.persistedBy;
    if (sustainedBy && order.tracks[person.id].lastMove === state.time) {
      benefit(data.orders[sustainedBy], person, { key, decision: intention.event, to, guidance: order.id });
    }
    resolveSigns();
  }

  function discovered(person, subject, property, event, intention) {
    // The usual one-cell exploration concludes before the next perception cycle.
    // Use the last completed leg only at that cycle and only at its actual endpoint.
    const last = person.lastIntention;
    const followed = fromIntention(intention) ? intention : !intention && last?.status === "completed" &&
      last.endedAt === state.time - 1 && last.cell === person.pos ? last : null;
    const order = fromIntention(followed);
    const track = order?.tracks[person.id];
    const justEnded = order?.end && ["arrived", "completed"].includes(order.end.reason) &&
      order.end.at === state.time - 1;
    if (!order || order.end && !justEnded || !track?.steps || track.lastMove !== state.time - 1 ||
        property !== "position" || !["shrub", "spring"].includes(subject.type)) return;
    const evidence = { key: "discovery:" + event.id, decision: followed.event,
      discovery: event.id, subject: subject.id, property };
    const modifier = data.orders[track.enabledBy];
    if (modifier && modifier.award === null) benefit(modifier, person, { ...evidence, guidance: order.id });
    else benefit(order, person, evidence);
  }

  function qualifyResource(person, item, distance) {
    if (!corrected) return;
    const source = person.memory.places[item.target];
    const held = item.need === "food" && person.portion?.source === item.target && item.cell === person.pos;
    const reserved = person.intention?.target === item.target && person.intention.action?.reservation;
    item.evidence.feasible = Boolean(held || reserved || distance !== undefined && source?.status === "available");
  }

  const gratitude = () => nextGratitude(state.divine.recognitions);
  const encounter = () => nextEncounter(data, state.divine.recognitions);
  function acknowledge(id) {
    const current = encounter();
    if (!current || current.amount || current.id !== id) return false;
    record("acknowledge", current.actor, { id }, false);
    return true;
  }
  function collect(recognition) {
    const proof = gratitude();
    if (!proof || proof.id !== recognition || domain.guidance.compositeGift && encounter() !== proof) return false;
    mechanics.account({ kind: "cl-prayer", action: "collect", recognition, at: state.time });
    return true;
  }

  return { perceive, advance, resolveSigns, departed, regulated, proposals, finished, walking, walked, discovered, canContinue,
    qualifyResource,
    prefer: corrected ? preferKnown : null,
    continueKnown: corrected ? (person, active) => active.action && pressing(person, active.need) &&
      (active.evidence.feasible && ["eat", "drink"].includes(active.task) || active.task === "rest") : null,
    search: corrected ? (person, options) => ["water", "food"]
      .filter((need) => pressing(person, need) && !options.some((item) => item.need === need && item.evidence.feasible))
      .sort((a, b) => person.body[a] - person.body[b])[0] ?? "curiosity" : null,
    reconsider: (person) => Boolean(person.intention && !canContinue(person, person.intention)),
    controls: {
      ...(domain.guidance.gratitude ? { gratitude, collect } : {}),
      ...(domain.guidance.compositeGift ? { encounter, acknowledge } : {}),
      create, cancel: (id) => Object.hasOwn(data.orders, id) ? release(data.orders[id], "withdrawn") : false,
      quote: (actor, mode, settings, prayerId = null) => requirements(byId.get(actor), mode, settings, prayerId).terms,
      prayers: () => state.divine.prayers.filter(prayerAvailable),
      response: (id) => data.orders[data.responses[id]] ?? null,
      landmarks: (id) => landmarks(byId.get(id)),
      limits: (id, mode, need) => limits(data, id, mode, balance().available, byId.get(id).body[need]),
      orders: () => Object.values(data.orders),
      markers: (selected) => active().filter(({ mode }) => mode === "sign").flatMap((order) => {
        if (!selected) return order.markers;
        const person = byId.get(selected);
        const sight = person && !rest.sleeping(person) && markerSight(person.pos, domain.passable, order.level);
        return sight ? order.markers.filter(({ cell }) => sight.has(cell)) : [];
      }).map(({ cell, heading }) => {
        const [, dx, dy] = directions.find(([id]) => id === heading) ?? [null, 0, 0];
        return { cell, dx, dy };
      }),
      powerLevel: (mode) => ({ level: practiceLevel(data, mode), count: data.mastery[mode] ?? 0 }),
      capacity: (person, axis) => capacities.includes(axis) ? exalted(data, person.id, axis) ?? null : null,
    },
  };
}
