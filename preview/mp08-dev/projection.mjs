import { labels, needLabels } from "../mp05-dev/cognition.mjs";
import { position } from "../mp03-dev/territory.mjs";
import { elementName, moment } from "../mp06-dev/projection.mjs";
import { families as socialFamilies } from "../mp07-dev/profile.mjs";
import { families, participants } from "./history.mjs";

export const roles = { initiator: "initiateur", recipient: "destinataire", beneficiary: "bénéficiaire" };
export const acquisitionNames = { effect: "Effet appris sur place", category: "Effet appris pour cette catégorie",
  familiarity: "Familiarité", trust: "Confiance", affinity: "Affinité", attachment: "Attachement",
  disposition: "Disposition", preference: "Préférence acquise", strategy: "Stratégie acquise" };
export const factors = { effet: "Effet expérimenté", observation: "Lieu connu ou perçu",
  transmission: "Information reçue", trajet: "Distance d’un trajet mémorisé", disposition: "Disposition",
  relation: "Relation orientée", strategie: "Stratégie acquise", preference: "Préférence acquise",
  confiance: "Confiance envers la source" };

export const personOf = (world, id) => world?.state.people.find((person) => person.id === id);
export const nameOf = (world, id) => personOf(world, id)?.name ?? "Habitant inconnu";
export const dateOf = (entry) => entry.from !== undefined && entry.from !== entry.at ?
  `${moment(entry.from)} → ${moment(entry.at)}` : moment(entry.at);
export const needOf = (key) => needLabels[key] ?? "Besoin non précisé";
export const needsOf = (keys) => keys.split(",").filter(Boolean).map(needOf).join(" et ");
export const placeOf = (cell) => {
  const { x, y } = position(cell);
  return `Case ${x}, ${y}`;
};

export function resourceOf(world, id, type) {
  if (!id) return "Lieu non précisé";
  const resource = world?.state.resources[id];
  return elementName(resource ?? { id, type: type ?? (id.startsWith("sol:") ? "ground" : "") }) ?? "Lieu";
}

export function motive(event) {
  if (event.type === "social-request") return event.facts.motive;
  if (event.type !== "decision") return null;
  const { facts } = event;
  if (facts.cause === "privation-critique") return `Priorité vitale · ${needOf(facts.need)}`;
  if (facts.evidence?.social) return facts.evidence.social.motive;
  if (facts.cause === "exploration") return "Explorer un lieu aux limites du terrain connu";
  if (facts.task === "wait") return `Aucune option connue pour ${needOf(facts.need).toLowerCase()}`;
  return ({ drink: "Répondre au besoin de boire", eat: "Répondre au besoin de manger",
    rest: "Répondre au besoin de repos" })[facts.task] ?? null;
}

export function titleOf(event, world) {
  const { type, actor, target, facts } = event;
  const name = actor && nameOf(world, actor);
  const peer = () => nameOf(world, target);
  const place = () => resourceOf(world, facts.resource ?? target, facts.type ?? facts.category);
  switch (type) {
    case "first-breath": return "Premier souffle des six fondateurs";
    case "extinction": return "Tous les habitants sont décédés";
    case "death": return `${name} est décédé · privation · ${needsOf(Object.keys(facts.causes).join(",")).toLowerCase()}`;
    case "critical": return `${name} atteint un seuil critique · ${needsOf(facts.now)}`;
    case "recovery": return `${name} quitte le seuil critique · ${needsOf(facts.before)}`;
    case "discovery": return `${name} découvre un lieu · ${place()}`;
    case "revision": return `${name} revoit l’état d’un lieu · ${place()}`;
    case "terrain-revision": return `${name} observe un changement du terrain`;
    case "learning": return `${name} apprend l’effet d’un lieu · ${place()}`;
    case "experiment": return `${name} fait une première expérience de ce lieu · ${place()}`;
    case "confirmation": return `${name} constate de nouveau un effet · ${place()}`;
    case "remove-field": return "Le champ témoin a été retiré";
    case "renewal": return `${place()} · des fruits sont de nouveau disponibles`;
    case "harvest": return facts.stock === 0 ? `${name} prélève le dernier fruit · ${place()}` :
      `${name} prélève un fruit · ${place()}`;
    case "recognition": return `${name} reconnaît ${peer()} pour la première fois`;
    case "social-introduction": return `${name} se présente à ${peer()}`;
    case "social-death-seen": return `${name} constate le décès de ${peer()}`;
    case "social-transmission": return `${name} indique un lieu à ${peer()} · ${place()}`;
    case "social-transfer": return `${name} remet un fruit à ${peer()}`;
    case "social-request": return `${name} sollicite ${peer()} · ${socialFamilies[facts.kind]}`;
    case "social-response": return `${name} répond à ${peer()} · ${responseOf(facts.answer)}`;
    case "social-execution": return `${name} engage l’interaction avec ${peer()}`;
    case "social-result": return `${name} et ${peer()} · ${socialFamilies[facts.kind]} · ${facts.outcome}`;
    case "decision": return `${name} décide · ${facts.evidence?.social ? socialFamilies[facts.evidence.social.kind] : labels[facts.task]}`;
    case "outcome": return `${name} · ${facts.outcome}`;
    case "reservation": return `${name} réserve une portion`;
    case "portion-returned": return "Une portion est remise à disposition";
    default: return "Fait enregistré";
  }
}

function responseOf(answer) {
  return ({ accepted: "acceptation", refused: "refus", deferred: "réponse différée" })[answer] ?? "Réponse inconnue";
}

export function eventPlace(event, world, history) {
  const resource = event.facts.resource ?? event.target;
  const source = world.state.resources[resource];
  const experience = ["experiment", "learning", "confirmation"].includes(event.type) ?
    history.get(event.because) : null;
  const cell = event.facts.cell ?? experience?.facts.cell ?? source?.cell;
  if (!Number.isInteger(cell)) return null;
  return { cell, label: source ? `${resourceOf(world, resource)} · ${placeOf(cell)}` : placeOf(cell), resource };
}

export function perspective(entries, { person, peer, scope, importance, period }, world) {
  const ids = new Set(world.state.people.map(({ id }) => id));
  return entries.filter((entry) => {
    const subjects = participants(entry, ids);
    const family = families(entry);
    if (person && !subjects.includes(person) || peer && !subjects.includes(peer)) return false;
    if (scope === "relations" && (subjects.length < 2 || !family.some((value) => ["sociale", "relationnelle"].includes(value)))) return false;
    if (scope === "collectif" && subjects.length < 2 && !family.includes("environnementale") &&
      !["extinction", "first-breath"].includes(entry.type)) return false;
    if (scope === "milieu" && !family.includes("environnementale")) return false;
    return (!importance || entry.importance === importance) && (!period || entry.at >= world.state.time - period);
  });
}
