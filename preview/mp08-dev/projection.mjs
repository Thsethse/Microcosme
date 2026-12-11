import { labels, needLabels } from "../mp05-dev/cognition.mjs";
import { position } from "../mp03-dev/territory.mjs";
import { elementName, moment } from "../mp06-dev/projection.mjs";
import { traits } from "../mp07-dev/profile.mjs";
import { families, participants } from "./history.mjs";

export const roles = { initiator: "A pris l’initiative", recipient: "A reçu la proposition", beneficiary: "A bénéficié de l’action" };
export const acquisitionNames = { effect: "Effet appris sur place", category: "Effet appris pour cette catégorie",
  familiarity: "Familiarité", trust: "Confiance", affinity: "Affinité", attachment: "Attachement",
  disposition: "Disposition", preference: "Préférence acquise", strategy: "Stratégie acquise" };
export const factors = { effet: "Effet expérimenté", observation: "Lieu connu ou perçu",
  transmission: "Information reçue", trajet: "Distance d’un trajet mémorisé", disposition: "Disposition",
  relation: "Relation selon l’habitant", strategie: "Stratégie acquise", preference: "Préférence acquise",
  confiance: "Confiance envers la source" };

export const personOf = (world, id) => world?.state.people.find((person) => person.id === id);
export const nameOf = (world, id) => personOf(world, id)?.name ?? "Habitant inconnu";
export const dateOf = (entry) => entry.from !== undefined && entry.from !== entry.at ?
  `${moment(entry.from)} → ${moment(entry.at)}` : moment(entry.at);
export const needOf = (key) => needLabels[key] ?? "Besoin non précisé";
const needs = { water: "soif", food: "faim", energy: "fatigue", curiosity: "curiosité" };
const needWords = (keys) => (keys ?? "").split(",").filter(Boolean).map((key) => needs[key] ?? needOf(key)).join(" et ");
export const placeOf = (cell) => {
  const { x, y } = position(cell);
  return `Case ${x}, ${y}`;
};

export function resourceOf(world, id, type) {
  if (!id) return "Lieu non précisé";
  const resource = world?.state.resources[id];
  return elementName({ id, type: type ?? resource?.type ?? (id.startsWith("sol:") ? "ground" : "") }) ?? "Lieu";
}

const purposes = { drink: "boire", eat: "manger", rest: "se reposer", explore: "explorer les environs", wait: "attendre" };
const socialActions = {
  contact: (peer) => `entrer en contact avec ${peer}`,
  communication: (peer) => `indiquer un lieu à ${peer}`,
  solicitation: (peer) => `demander un renseignement à ${peer}`,
  help: (peer) => `accompagner ${peer} vers un lieu qui pourrait lui servir`,
  share: (peer) => `offrir un fruit à ${peer}`,
  company: (peer) => `passer du temps avec ${peer}`,
};

export function intentionOf(facts, world, target) {
  const proposal = facts.evidence?.social;
  if (proposal) {
    const peer = nameOf(world, proposal.peer);
    return proposal.answer || proposal.episode ? `répondre à ${peer}` :
      socialActions[proposal.kind]?.(peer) ?? `aller vers ${peer}`;
  }
  const action = purposes[facts.task] ?? labels[facts.task]?.toLowerCase();
  if (target && ["drink", "eat"].includes(facts.task)) {
    const place = resourceOf(world, target);
    if (place !== "Lieu") return `${action} à cet endroit · ${place}`;
  }
  return action;
}

export function motive(event) {
  const { type, facts } = event;
  if (type === "social-request") return facts.motive;
  if (type !== "decision") return null;
  if (facts.cause === "privation-critique") return `Besoin vital devenu critique · ${needs[facts.need] ?? "privation"}.`;
  if (facts.evidence?.social) return facts.evidence.social.motive;
  if (facts.cause === "exploration") return "Explorer aux limites du terrain déjà connu.";
  if (facts.task === "wait" && facts.evidence?.knowledge === "aucune option connue") {
    return `Aucune possibilité connue pour répondre à ce besoin (${needOf(facts.need).toLowerCase()}).`;
  }
  if (["drink", "eat", "rest"].includes(facts.task)) return `Le besoin de ${purposes[facts.task]} a orienté le choix.`;
  return null;
}

export function eventStage({ type, facts }) {
  if (type === "decision") return "Intention";
  if (type === "social-request") return "Tentative";
  if (["social-response", "social-execution", "harvest", "social-transfer", "social-transmission"].includes(type)) return "Action";
  if (type === "outcome" || type === "social-result") {
    return ({ completed: "Résultat", failed: "Échec", interrupted: "Interruption",
      refused: "Refus", deferred: "Report" })[facts.status] ?? "Résultat";
  }
  return "Fait observé";
}

function socialResult(event, world) {
  const { facts, actor, target } = event;
  const name = nameOf(world, actor);
  const peer = nameOf(world, target);
  const { effect } = facts;
  const beneficiary = effect?.beneficiary && nameOf(world, effect.beneficiary);
  switch (effect?.type) {
    case "information": return `${beneficiary} reçoit un renseignement sur un lieu`;
    case "portion": return `${beneficiary} reçoit un fruit`;
    case "accès": return `${name} accompagne ${beneficiary} jusqu’à un lieu utile`;
    case "compagnie": return `${name} passe du temps avec ${peer}`;
    case "trajet": return `${name} et ${peer} font le trajet ensemble`;
  }
  if (facts.status === "refused") return `${peer} refuse la proposition de ${name}`;
  if (facts.status === "deferred") return `${peer} reporte la proposition de ${name}`;
  if (facts.status !== "completed") return `${name} et ${peer} · ${eventStage(event)} de l’échange`;
  return facts.kind === "contact" ? `${name} entre en contact avec ${peer}` :
    `${name} et ${peer} terminent l’échange`;
}

export function titleOf(event, world) {
  const { type, actor, target, facts } = event;
  const name = actor && nameOf(world, actor);
  const peer = () => nameOf(world, target);
  const place = () => resourceOf(world, facts.resource ?? target, facts.type ?? facts.category);
  switch (type) {
    case "first-breath": return "Premier souffle des six fondateurs";
    case "extinction": return "Tous les habitants sont décédés";
    case "death": return `${name} meurt après une privation` +
      (Object.keys(facts.causes ?? {}).length ? ` · ${needWords(Object.keys(facts.causes).join(","))}` : "");
    case "critical": return `${name} est en danger · ${needWords(facts.now)}`;
    case "recovery": return `${name} sort d’un état critique`;
    case "discovery": return `${name} découvre un lieu · ${place()}`;
    case "revision": return `${name} constate que l’état d’un lieu a changé · ${place()}`;
    case "terrain-revision": return `${name} observe un changement du terrain`;
    case "learning": return `${name} apprend l’effet d’un lieu · ${place()}`;
    case "experiment": return `${name} éprouve pour la première fois l’effet du lieu · ${place()}`;
    case "confirmation": return `${name} constate de nouveau cet effet · ${place()}`;
    case "remove-field": return "Le champ témoin a été retiré";
    case "renewal": return `Des fruits sont de nouveau disponibles · ${place()}`;
    case "harvest": return facts.stock === 0 ? `${name} cueille le dernier fruit · ${place()}` :
      `${name} cueille un fruit · ${place()}`;
    case "prayer": return `${name} prie · ${needWords(facts.need)}`;
    case "prayer-closed": return `${name} · prière clôturée · ${needWords(facts.need)}`;
    case "rest-created": return `${name} crée un lieu de repos en dormant`;
    case "sleep-start": return `${name} s’endort`;
    case "sleep-end": return `${name} se réveille · ${facts.reason}`;
    case "property-discovered": return `${name} confirme une propriété · ${place()}`;
    case "property-transmitted": return `${name} reçoit une information d’un habitant · ${place()}`;
    case "cl-create": return `${name} · Intervention composée`;
    case "cl-receive": return `${name} · ${facts.accepted ? "Manifestation reçue" : "Manifestation non interprétée"}`;
    case "cl-arrive": return `${name} rejoint le point de départ de l’indication`;
    case "cl-suspend": return `${name} interrompt le guidage`;
    case "cl-resume": return `${name} peut reprendre le guidage`;
    case "cl-abandon": return `${name} cesse de suivre l’indication`;
    case "cl-benefit": return `${name} éprouve un bénéfice · +1 puissance`;
    case "cl-release": return `${name} · Intervention terminée`;
    case "guidance-attempt": return `${name} · ${facts.accepted ? "Indication reçue" : "Manifestation non interprétée"}`;
    case "guidance-recognition": return `${name} reconnaît un bénéfice · +1 puissance`;
    case "divine-recognition": return `${name} reconnaît une intervention · ${place()} · +1 puissance`;
    case "recognition": return `${name} repère ${peer()} pour la première fois`;
    case "social-introduction": return `${name} se présente à ${peer()}`;
    case "social-death-seen": return `${name} constate le décès de ${peer()}`;
    case "social-transmission": return `${name} indique un lieu à ${peer()} · ${place()}`;
    case "social-transfer": return `${name} remet un fruit à ${peer()}`;
    case "social-request": {
      const request = ({
        contact: "propose de faire connaissance à", communication: "propose un renseignement à",
        solicitation: "demande un renseignement à", help: "propose d’accompagner",
        share: "propose un fruit à", company: "propose de passer du temps avec",
      })[facts.kind];
      return request ? `${name} ${request} ${peer()}` : `${name} sollicite ${peer()}`;
    }
    case "social-response": return `${name} ${({ accepted: "accepte", refused: "refuse", deferred: "reporte" })[facts.answer] ??
      "répond à"} la proposition de ${peer()}`;
    case "social-execution": return `${name} commence l’échange avec ${peer()}`;
    case "social-result": return socialResult(event, world);
    case "decision": return `${name} choisit de ${intentionOf(facts, world, target) ?? "changer d’activité"}`;
    case "outcome": {
      if (facts.status === "completed") {
        const action = ({ drink: "boit", eat: "mange un fruit", rest: "termine son repos",
          explore: "atteint le lieu à explorer", wait: "termine son attente" })[facts.task];
        if (action) return `${name} ${action}`;
      }
      const action = intentionOf(facts, world, null);
      return action ? `${name} · ${eventStage(event)} · ${action}` : `${name} · ${facts.outcome ?? eventStage(event)}`;
    }
    case "reservation": return `${name} réserve une portion`;
    case "portion-returned": return "Un fruit est de nouveau accessible";
    default: return "Fait conservé";
  }
}

export function effectOf(effect, world) {
  if (!effect) return [];
  const receiver = effect.beneficiary && nameOf(world, effect.beneficiary);
  const place = () => resourceOf(world, effect.resource);
  switch (effect.type) {
    case "information": return [`${receiver} dispose désormais d’un renseignement sur ce lieu · ${place()}.`];
    case "portion": return [`${receiver} a reçu un fruit.`];
    case "accès": return [`${receiver} a atteint un lieu où la ressource était accessible · ${place()}.`];
    case "compagnie": return [`Les deux habitants sont restés ensemble ${effect.minutes} min.`];
    case "trajet": return ["Les deux habitants ont parcouru un trajet ensemble."];
    case undefined: return Object.entries({ water: "L’habitant s’est réhydraté.", food: "L’habitant s’est nourri.",
      energy: "L’habitant a récupéré de l’énergie." }).filter(([key]) => effect[key] > 0).map(([, line]) => line);
    default: return [];
  }
}

export function changeOf(change, world) {
  const { kind, actor, key, before, after } = change;
  if (before === after) return null;
  const name = nameOf(world, actor);
  const peer = () => nameOf(world, key);
  const up = after > before;
  switch (kind) {
    case "familiarity": return `${peer()} devient ${up ? "plus" : "moins"} familier à ${name}.`;
    case "trust": return `La confiance de ${name} envers ${peer()} ${up ? "augmente" : "diminue"}.`;
    case "affinity": return `L’affinité de ${name} pour ${peer()} ${up ? "augmente" : "diminue"}.`;
    case "attachment": return `L’attachement de ${name} à ${peer()} ${up ? "augmente" : "diminue"}.`;
    case "effect": case "category": return before === null ? `${name} retient une première estimation de cet effet.` :
      `${name} revoit ${up ? "à la hausse" : "à la baisse"} l’effet qu’il attend.`;
    case "disposition": return `Chez ${name}, la disposition « ${traits[key] ?? key} » ${up ? "se renforce" : "s’atténue"}.`;
    case "preference": return `${name} révise sa préférence pour ${purposes[key] || "ce lieu"}.`;
    case "strategy": return `${name} révise sa manière d’aborder ce type d’échange.`;
    default: return null;
  }
}

export function consequencesOf(entry, world) {
  const { type, actor, target, facts, acquisitions = [] } = entry;
  const effects = effectOf(facts.effect, world);
  if (type === "social-transmission") effects.push(`${nameOf(world, target)} dispose d’un renseignement reçu de ${nameOf(world, actor)}. Sa vérification sur place reste distincte.`);
  if (type === "recognition") effects.push("Le visage est désormais reconnu. Le nom reste à apprendre lors de cette première reconnaissance.");
  if (type === "social-introduction") effects.push(`${nameOf(world, target)} apprend le nom de ${nameOf(world, actor)}.`);
  if (type === "harvest" && facts.stock === 0) effects.push("Il ne reste aucun fruit à cet endroit à cet instant.");
  if (type === "renewal" && facts.stock > 0) effects.push(`${facts.stock} fruit${facts.stock > 1 ? "s sont disponibles" : " est disponible"} après le renouvellement.`);
  return [...new Set([...effects, ...acquisitions.map((change) => changeOf(change, world)).filter(Boolean)])];
}

export function eventPlace(event, world, history) {
  const { facts, type, target, because } = event;
  const resource = facts.resource ?? facts.effect?.resource ?? facts.content?.resource ?? facts.source ?? target;
  const current = world.state.resources[resource];
  const experience = ["experiment", "learning", "confirmation"].includes(type) ? history.get(because) : null;
  const onSite = ["decision", "discovery", "revision", "renewal", "social-transmission", "harvest"].includes(type) ||
    facts.effect?.type === "accès" || Boolean(experience);
  const cell = facts.cell ?? experience?.facts.cell ?? current?.cell;
  if (!Number.isInteger(cell)) return null;
  const localResource = onSite && current?.cell === cell ? resource : null;
  const description = localResource || onSite && (facts.type || facts.category) ?
    `${resourceOf(world, resource, facts.type ?? facts.category)} · ${placeOf(cell)}` : placeOf(cell);
  return { cell, label: description, resource: localResource };
}

export function perspective(entries, { person, peer, scope, importance, period }, world) {
  const ids = new Set(world.state.people.map(({ id }) => id));
  return entries.filter((entry) => {
    const subjects = participants(entry, ids);
    const family = families(entry);
    if (person && !subjects.includes(person) || peer && !subjects.includes(peer)) return false;
    const relational = family.includes("sociale") || family.includes("relationnelle") || entry.type === "social-death-seen";
    if (scope === "relations" && (subjects.length < 2 || !relational)) return false;
    if (scope === "collectif" && subjects.length < 2 && !family.includes("environnementale") &&
      !["extinction", "first-breath", "death"].includes(entry.type)) return false;
    if (scope === "milieu" && !family.includes("environnementale")) return false;
    return (!importance || entry.importance === importance) && (!period || entry.at >= world.state.time - period);
  });
}

export function transformations(entries, world, selection) {
  const moments = [];
  const seen = new Set();
  for (const entry of entries) {
    const { type, target, actor, facts, acquisitions = [] } = entry;
    const relational = acquisitions.filter(({ kind, actor: owner }) =>
      ["trust", "affinity", "attachment"].includes(kind) && (!selection.person || owner === selection.person));
    const key = relational.length ? ["relation", ...relational.map(({ actor, key, kind }) => [actor, key, kind])] :
      ["first-breath", "death", "extinction", "critical", "recovery", "learning", "recognition", "social-introduction",
        "social-transmission", "social-transfer", "terrain-revision", "remove-field", "renewal"].includes(type) ||
      type === "harvest" && facts.stock === 0 || type === "social-result" && facts.effect?.type === "accès" ?
        [type, actor, target, facts.need ?? facts.now] : null;
    if (!key) continue;
    const signature = JSON.stringify(key);
    if (seen.has(signature)) continue;
    seen.add(signature);
    const changes = relational.length ? relational.map((change) => changeOf(change, world)).filter(Boolean) :
      consequencesOf(entry, world);
    moments.push({ entry, changes });
    if (moments.length === 4) break;
  }
  return moments;
}
