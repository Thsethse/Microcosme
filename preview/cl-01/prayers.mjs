import { P01 } from "../mp05-dev/profile.mjs";
import { vital } from "../j03/rest.mjs";
import { changeFaith } from "./register.mjs";
import { engaged, knownSolutions, pressing, urgent } from "./autonomy.mjs";
import { parameters, prayerMinutes } from "./parameters.mjs";

const sources = (person, need) => Object.keys(person.memory.places).filter((key) => {
  const known = person.memory.places[key];
  return known.status === "available" &&
    (need === "water" && key.startsWith("source-") || need === "food" && key.startsWith("arbuste-") ||
      need === "energy" && key.startsWith("sol:"));
});

const initialFaith = parameters.faith.initial;
export const faith = (state, id) => state.guidance.cl.faith[id] ?? initialFaith;

export const prayerRules = {
  parameters: parameters.prayer,
  fields: ["until", "faith", "situation", "known", "urgency"],
  faith,
  recognized: (state, actor) => changeFaith(state.guidance.cl, actor, parameters.faith.experience.beneficial),
  describe(state, person, need, value, difficulty) {
    const currentFaith = faith(state, person.id);
    const known = sources(person, need);
    return { until: state.time + prayerMinutes(currentFaith), faith: currentFaith,
      situation: difficulty ? "failure" : known.length ? "need" : "ignorance",
      known, urgency: vital(person.body).includes(need) || value <= P01.thresholds.at(-1) };
  },
  validate(open, state) {
    const { need, value, until, faith, situation, known, urgency } = open.facts;
    return Number.isInteger(faith) && faith >= 0 && faith <= 100 && until === open.at + prayerMinutes(faith) &&
      Array.isArray(known) && new Set(known).size === known.length && known.every((source) => typeof source === "string" &&
        (Object.hasOwn(state.resources, source) || need === "energy" && /^sol:\d+$/.test(source))) &&
      situation === (open.facts.reason === "difficulty" ? "failure" : known.length ? "need" : "ignorance") &&
      urgency === (value <= (need === "energy" ? P01.thresholds.at(-1) : P01.thresholds.at(-2)));
  },
};

export const correctivePrayers = {
  ...prayerRules,
  fields: [...prayerRules.fields, "attempt"],
  describe(state, person, need, value, difficulty) {
    if (!pressing(person, need) && !urgent(person, need)) return null;
    const anchor = state.guidance.people[person.id].anchor;
    const known = knownSolutions(person, need, state.time, null, anchor);
    const danger = urgent(person, need);
    if (!danger && (known.length || engaged(person, need, state.time, anchor))) return null;
    const previous = person.lastIntention;
    const recent = previous?.need === need && state.time - previous.endedAt < P01.retryMinutes;
    const searched = recent && previous.task === "explore" && previous.travelled > 0 && !previous.evidence.cl;
    const failed = recent && previous.status === "failed";
    const blocked = failed && ["Passage impraticable", "Lieu d’interaction inaccessible"].includes(previous.outcome);
    if (!danger && !searched && !failed && !difficulty) return null;
    const currentFaith = faith(state, person.id);
    return { until: state.time + prayerMinutes(currentFaith), faith: currentFaith, known, urgency: danger,
      situation: danger ? "urgency" : searched ? "exhausted" : blocked ? "incapacity" : "failure",
      attempt: recent ? previous.result : difficulty?.id ?? null };
  },
  autonomous(state, person, need) {
    const anchor = state.guidance.people[person.id].anchor;
    return !person.death && !urgent(person, need) && engaged(person, need, state.time, anchor) ? person.intention.event : null;
  },
  validate(open, state, checks) {
    const { need, value, until, faith, situation, known, urgency, attempt } = open.facts;
    const threshold = need === "energy" ? P01.thresholds.at(-1) : P01.thresholds.at(-2);
    const evidence = state.events.find(({ id }) => id === attempt);
    return Number.isInteger(faith) && faith >= 0 && faith <= 100 && until === open.at + prayerMinutes(faith) &&
      value <= parameters.prayer.threshold && urgency === (value <= threshold) && Array.isArray(known) &&
      new Set(known).size === known.length && known.every((source) => typeof source === "string" &&
        (Object.hasOwn(state.resources, source) || need === "energy" && /^sol:\d+$/.test(source))) &&
      (urgency ? situation === "urgency" : ["failure", "exhausted", "incapacity"].includes(situation) && !known.length && attempt !== null) &&
      (attempt === null || checks.eventId(attempt) && attempt < open.id &&
        (!evidence || evidence.type === "outcome" && evidence.actor === open.actor && evidence.facts.need === need &&
          (urgency || (situation === "exhausted" ? evidence.facts.task === "explore" : evidence.facts.status === "failed"))));
  },
};

export const subjects = Object.freeze({ water: "Soif", food: "Faim", energy: "Fatigue" });
const felt = { water: "J’ai soif", food: "J’ai faim", energy: "Je suis à bout de forces" };
const ask = { water: "M’aideras-tu à me désaltérer ?", food: "M’aideras-tu à trouver de quoi manger ?",
  energy: "M’aideras-tu à reprendre des forces ?" };

export function prayerText(person, prayer) {
  const { need, situation, urgency } = prayer.open.facts;
  const traits = person.social.traits;
  let problem = felt[need];
  if (situation === "failure") problem += ". Ce que je viens d’essayer n’a pas fonctionné.";
  else if (situation === "incapacity") problem += ". Le passage que j’ai essayé ne m’a pas permis d’atteindre le lieu.";
  else if (situation === "exhausted") problem += ". J’ai cherché et je n’ai pas encore trouvé de solution.";
  else if (situation === "urgency") problem += prayer.open.facts.known.length ?
    ". Je connais un secours possible, mais la situation presse." : ". Je ne connais aucun secours à ma portée.";
  else if (situation === "ignorance") problem += ". Je ne connais pas d’endroit où trouver du secours.";
  else problem += ". Je connais un endroit qui pourrait m’aider.";
  return [problem, urgency ? "Je n’ai plus beaucoup de temps. " + ask[need] :
    traits.prudence > 60 ? "Si tu peux me guider, j’avancerai avec prudence. " + ask[need] :
      traits.perseverance > 65 ? "Je veux encore essayer. " + ask[need] : ask[need]];
}
