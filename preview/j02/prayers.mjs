import { P01 } from "../mp05-dev/profile.mjs";
import { taskNeeds } from "../mp05-dev/cognition.mjs";

export const prayerNeeds = P01.needs;
export const prayerDelay = 360;
export const prayerThreshold = 45;
export const satisfied = 70;
const difficultyKinds = ["Portion indisponible", "Indisponibilité observée", "Passage impraticable",
  "Lieu d’interaction inaccessible", "Prélèvement impossible", "Portion d’eau indisponible"];

export const isDifficulty = ({ target, facts }) => Boolean(target) && facts.need === taskNeeds[facts.task] &&
  facts.status === "failed" && difficultyKinds.includes(facts.outcome);

export function openPrayers(state, emit, rules) {
  const { prayers } = state.divine;
  const { threshold, delay, satisfied: target } = rules?.parameters ??
    { threshold: prayerThreshold, delay: prayerDelay, satisfied };
  const latest = new Map();
  const difficulties = new Map();
  const successes = new Map();
  const keyOf = (actor, need) => actor + "/" + need;
  for (const prayer of prayers) latest.set(keyOf(prayer.open.actor, prayer.open.facts.need), prayer);

  function finished(person, event) {
    const need = taskNeeds[event.facts.task];
    if (!need) return;
    const key = keyOf(person.id, need);
    if (isDifficulty(event)) difficulties.set(key, event);
    if (event.facts.status === "completed" && event.facts.effect?.[need] > 0) successes.set(key, event);
  }

  function settle() {
    for (const person of state.actors) {
      for (const need of prayerNeeds) {
        const key = keyOf(person.id, need);
        const prayer = latest.get(key);
        const value = person.body[need];
        if (prayer && !prayer.close) {
          const success = successes.get(key);
          const resolved = value >= target && (prayer.open.facts.value < target || success);
          const expired = rules && state.time >= prayer.open.facts.until;
          const autonomous = rules?.autonomous?.(state, person, need);
          if (person.death || resolved || expired || autonomous) {
            prayer.close = emit({ type: "prayer-closed", actor: person.id, target: null, because: prayer.open.id,
              facts: { need, value, reason: person.death ? "death" : resolved ? "satisfied" : expired ? "expired" : "autonomous",
                resolution: person.death?.event ?? (resolved ? success?.id ?? null : expired ? null : autonomous || null) } });
          }
          continue;
        }
        if (person.death || (prayer && state.time - prayer.close.at < delay)) continue;
        const difficulty = difficulties.get(key);
        if (!difficulty && value > threshold || rules && value >= target) continue;
        const context = rules?.describe(state, person, need, value, difficulty);
        if (rules && !context) continue;
        const open = emit({ type: "prayer", actor: person.id, target: difficulty?.target ?? null,
          ...(difficulty ? { because: difficulty.id } : {}),
          facts: { need, value, reason: difficulty ? "difficulty" : "need", ...(context ?? {}) } });
        const episode = { open, close: null };
        latest.set(key, episode);
        prayers.push(episode);
      }
    }
    difficulties.clear();
    successes.clear();
  }

  return { finished, settle };
}
