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

export function openPrayers(state, emit) {
  const { prayers } = state.divine;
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
          const resolved = value >= satisfied && (prayer.open.facts.value < satisfied || success);
          if (person.death || resolved) {
            prayer.close = emit({ type: "prayer-closed", actor: person.id, target: null, because: prayer.open.id,
              facts: { need, value, reason: person.death ? "death" : "satisfied",
                resolution: person.death?.event ?? success?.id ?? null } });
          }
          continue;
        }
        if (person.death || (prayer && state.time - prayer.close.at < prayerDelay)) continue;
        const difficulty = difficulties.get(key);
        if (!difficulty && value > prayerThreshold) continue;
        const open = emit({ type: "prayer", actor: person.id, target: difficulty?.target ?? null,
          ...(difficulty ? { because: difficulty.id } : {}),
          facts: { need, value, reason: difficulty ? "difficulty" : "need" } });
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
