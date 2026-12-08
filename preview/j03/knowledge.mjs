import { capacity, degree } from "../mp05-dev/biology.mjs";
import { traits } from "../mp07-dev/profile.mjs";
import { natural, vital } from "./rest.mjs";

export const categories = Object.freeze({
  material: "Matérielle", technical: "Technique", physical: "Physique", biological: "Biologique",
  food: "Alimentaire", ecological: "Écologique", artistic: "Artistique", spatial: "Spatiale",
  social: "Sociale", spiritual: "Spirituelle",
});
export const properties = Object.freeze({
  position: { label: "Position", category: "spatial" },
  material: { label: "Matière", category: "material" },
  form: { label: "Forme", category: "physical" },
  color: { label: "Couleur", category: "artistic" },
  living: { label: "Vivant", category: "biological" },
  hydration: { label: "Hydratation reçue", category: "physical" },
  nourishment: { label: "Alimentation reçue", category: "food" },
  quality: { label: "Récupération naturelle par heure", category: "ecological" },
  recovery: { label: "Énergie récupérée", category: "biological" },
});
export const skills = Object.freeze({
  drink: "Boire à une source", gather: "Cueillir un fruit", eat: "Manger une portion",
  rest: "Récupérer au repos", social: "Échanger avec un habitant",
});

export function factsOf(domain, object) {
  const { type, cell } = object;
  const position = { position: cell };
  if (type === "tree") return { ...position, material: "Bois", form: "Tronc et ramure", color: "Vert et brun", living: true };
  if (type === "rest") return { ...position, quality: natural(domain, cell) };
  return position;
}
export function catalog(domain, object, world) {
  const facts = factsOf(domain, object);
  if (object.type === "spring") facts.hydration = world?.resources?.[object.id]?.rule.effects.water ?? 40;
  if (object.type === "shrub") facts.nourishment = world?.resources?.[object.id]?.rule.effects.food ?? 20;
  if (object.type === "rest") facts.recovery = world?.guidance?.estimates(object).effective ?? facts.quality;
  return facts;
}
export const keyFor = (subject, property) => subject + "/" + property;

export function exchange(state, from, to, episode, emit) {
  if (episode.kind !== "communication" || state.guidance.people[from.id].sleep || state.guidance.people[to.id].sleep) return;
  const { knowledge: own, sent } = state.guidance.people[from.id];
  const theirs = state.guidance.people[to.id].knowledge;
  const pair = Object.entries(own).find(([key, info]) => info.status === "confirmed" && !sent[to.id]?.[key] &&
    (info.property !== "position" || info.subject.startsWith("repos:") || info.subject.startsWith("arbre-")));
  if (!pair) return;
  const [key, { subject, property, value, event: origin }] = pair;
  (sent[to.id] ??= {})[key] = episode.id;
  if (theirs[key]) return;
  const event = emit({ type: "property-transmitted", actor: to.id, target: subject, because: episode.id,
    facts: { property, value, speaker: from.id, origin } });
  theirs[key] = { subject, property, value, source: "social", status: "reported",
    at: event.at, event: event.id, origin, speaker: from.id, received: null };
  return { type: "propriété", event: event.id };
}

export function profile(person, personal, faith, night) {
  const critical = vital(person.body);
  const journey = person.intention?.action?.phase === "move";
  const unfamiliar = journey && !person.memory.visited[person.intention.cell];
  const alert = Math.min(person.body.water, person.body.food) <= 45 ||
    night && unfamiliar && person.social.traits.prudence >= 50;
  const courage = Boolean(night && unfamiliar && critical.includes(person.intention.need));
  return {
    identity: { name: person.name, origin: person.origin },
    biology: { needs: person.body, sleep: personal.sleep?.place ?? null, sleeping: Boolean(personal.sleep),
      fear: courage ? "Recherche un secours malgré l’inconnu" : alert ? "Inquiétude selon les besoins et le trajet" : "Calme" },
    aptitude: { travel: capacity(person.body), health: degree(person.body.health) },
    knowledge: Object.values(personal.knowledge),
    skills: Object.entries(personal.skills).map(([skill, proof]) => ({ skill, ...proof })),
    traits: Object.entries(traits).map(([key, label]) => ({ label, value: person.social.traits[key] })),
    spirituality: { faith, receptivity: personal.receptivity },
  };
}
