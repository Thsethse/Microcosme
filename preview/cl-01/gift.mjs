import { exact } from "../mp05-dev/validation.mjs";
import { costOf, parameters } from "./parameters.mjs";

export const needs = ["food", "water", "energy"];
export const states = ["Danger vital", "Détresse", "Incertitude", "Sécurité", "Sérénité", "Plénitude"];
const recognition = [
  [0, 0, 0, 1, 2, 3],
  [0, 0, 0, 1, 2, 3],
  [0, 0, 0, 0, 1, 2],
  [0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0],
];

// These intervals describe the Don only. Biological priorities stay independent.
export function stateOf(value) {
  return value <= 10 ? 0 : value <= 25 ? 1 : value < 45 ? 2 : value < 65 ? 3 : value < 85 ? 4 : 5;
}

export function giftTerms(settings, level) {
  if (!exact(settings, needs) || !needs.every((need) =>
    Number.isInteger(settings[need]) && settings[need] >= 0 && settings[need] <= 100)) {
    throw new Error("Quantités du Don invalides.");
  }
  const costs = {};
  let cost = 0;
  for (const need of needs) {
    if (!settings[need]) continue;
    costs[need] = costOf(settings[need] * parameters.gift.cost[level]);
    cost += costs[need];
  }
  if (!cost) throw new Error("Ajoutez au moins un point.");
  return { level, duration: null, cost, costs };
}

export function giftResult(before, settings) {
  if (!exact(before, needs)) throw new Error("Jauges initiales invalides.");
  const after = {};
  let amount = 0;
  for (const need of needs) {
    const value = before[need];
    if (!Number.isFinite(value) || value < 0 || value + settings[need] > 100) {
      throw new Error("La jauge ne peut pas recevoir autant de points.");
    }
    after[need] = value + settings[need];
    amount += recognition[stateOf(value)][stateOf(after[need])];
  }
  return { after, amount };
}

export const reservation = (id, need) => need ? `gift:${id}:${need}` : id;
export const heldGift = (order) => Object.keys(order.remainder).reduce((sum, need) => sum + order.costs[need], 0);

const impressions = {
  food: ["la faim me tenaille encore", "mon ventre crie encore famine", "la faim se calme un peu",
    "j’ai de quoi tenir jusqu’au prochain repas", "mon ventre est tranquille", "je n’ai plus faim du tout"],
  water: ["ma gorge brûle encore", "j’ai encore bien soif", "ma gorge est moins sèche",
    "je peux attendre avant de boire", "ma soif s’est apaisée", "ma soif a complètement disparu"],
  energy: ["je tiens à peine debout", "le moindre effort me coûte encore", "je reprends un peu de souffle",
    "j’ai de quoi poursuivre ma route", "mes forces sont revenues", "je déborde d’énergie"],
};
const sameBand = {
  food: ["la faim me tenaille encore", "mon ventre crie encore famine", "j’ai toujours un creux",
    "je peux attendre un peu plus avant de manger", "la faim ne me presse toujours pas", "je n’ai toujours pas faim"],
  water: ["ma gorge brûle encore", "j’ai toujours très soif", "j’ai encore la gorge sèche",
    "je peux attendre un peu plus avant de boire", "la soif ne me presse toujours pas", "je n’ai toujours pas soif"],
  energy: ["je tiens encore à peine debout", "je manque encore de forces", "je ressens encore la fatigue",
    "je peux avancer un peu plus loin", "j’ai encore de bonnes réserves", "je déborde toujours d’énergie"],
};
const openings = ["Je n’en pouvais plus", "J’étais en difficulté", "Je me demandais si j’allais tenir",
  "Je pouvais déjà tenir", "Je me sentais déjà bien", "Je ne manquais de rien"];

export function reaction(order, person) {
  const given = Object.keys(order.costs);
  const initial = Math.min(...given.map((need) => stateOf(order.before[need])));
  const effects = given.map((need) => {
    const final = stateOf(order.after[need]);
    const phrases = final === stateOf(order.before[need]) ? sameBand : impressions;
    return phrases[need][final];
  });
  const last = effects.pop();
  const sentence = effects.length ? effects.join(", ") + " et " + last : last;
  const cautious = order.tracks[person.id]?.appreciation === "neutral" ||
    (!order.tracks[person.id] && person.social.traits.prudence > 85);
  return openings[initial] + (cautious ? ". Pour l’instant, " : ". Maintenant, ") + sentence + (cautious ? "." : " !");
}
