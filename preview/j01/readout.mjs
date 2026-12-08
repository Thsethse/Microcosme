import { P01 } from "../mp05-dev/profile.mjs";
import { needLabels } from "../mp05-dev/cognition.mjs";
import { bodySummary, criticalNotice, explain, individualResource, moment, objectiveResource, perception, precise } from "../mp06-dev/projection.mjs";
import { explain as explainSocial } from "../mp07-dev/observation.mjs";
import { quality, traits } from "../mp07-dev/profile.mjs";
import { titleOf } from "../mp08-dev/projection.mjs";
import { resourceName } from "./map.mjs";
import { founderResident } from "./story.mjs";

export function node(tag, value, className) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  if (className) element.className = className;
  return element;
}

export function button(label, action, className, value) {
  const item = node("button", label, className);
  item.type = "button";
  item.dataset.act = action;
  if (value !== undefined) item.dataset.value = value;
  return item;
}

function list(items, empty) {
  if (!items.length) return node("p", empty);
  const ul = node("ul");
  ul.append(...items.map((item) => node("li", item)));
  return ul;
}

function detail(title, content) {
  const element = node("details");
  element.append(node("summary", title), content);
  return element;
}

export function pairs(items) {
  const result = node("dl");
  for (const [label, value] of items) {
    if (label && value) result.append(node("dt", label), node("dd", value));
  }
  return result;
}

const traitList = (values) => list(Object.entries(traits).map(([key, label]) => `${label} · ${quality(values[key])}`));
const aptitudes = (ability, reach) => list([
  `Capacité de déplacement · ${Math.round(ability * 100)} % de l’allure de référence`,
  `Portée de perception · jusqu’à ${reach} cases en terrain dégagé`,
]);

export function founderProfile(founder, slot, drawings) {
  const head = node("div", undefined, "profile-top");
  const description = node("div");
  description.append(node("h3", "Avant le premier souffle"), node("p", "Les besoins vitaux et les capacités de départ sont communs aux six fondateurs."));
  head.append(drawings.draw(founderResident(founder), "portrait"), description);
  const actions = node("div", undefined, "dialog-actions");
  actions.append(button("Régénérer ce fondateur", "reroll", "quiet", slot), button("Revenir au groupe", "close-dialog", "primary"));
  const body = bodySummary({ body: P01.initial });
  return [head, detail("Traits", traitList(founder.traits)),
    detail("Aptitudes", aptitudes(body.ability, body.reach)),
    detail("Savoirs et savoir-faire", pairs([["Savoirs", "Aucun lieu observé ou appris."],
      ["Savoir-faire", "Aucune expérience pratique acquise."]])), actions];
}

export function currentAction(person, world) {
  const events = world.autonomy.events;
  if (person.death) {
    const { detail } = criticalNotice(person);
    return { action: "Décédé", motive: detail, causal: [], signal: { type: "critical" } };
  }
  const sleep = world.autonomy.guidance?.people[person.id].sleep;
  if (sleep) return { action: "Dort", motive: sleep.place ? "Sommeil sur un lieu de repos" : "Repos de secours",
    family: "rest", causal: [] };
  const biological = explain(person, world, events);
  const info = explainSocial(person, world, biological);
  if (!person.intention && info.family !== "social") {
    return { ...info, action: "Aucune action en cours", motive: person.lastIntention ?
      "Dernier résultat · " + person.lastIntention.outcome : "Aucune décision enregistrée" };
  }
  const action = info.phase === "move" || info.family === "social" ?
    [info.action ?? criticalNotice(person)?.detail, info.intention].filter(Boolean).join(" · ") :
    info.phase ? info.action : info.intention ?? info.action;
  return { ...info, action };
}

function gauges(summary) {
  const wrap = node("div", undefined, "gauges");
  for (const { name, value, text } of summary.gauges) {
    const label = node("div", undefined, "gauge");
    const meter = node("meter");
    meter.max = 100;
    meter.value = value;
    meter.setAttribute("aria-label", `${name} · ${text}`);
    label.append(node("b", Math.round(value)), node("span", name), meter);
    wrap.append(label);
  }
  return wrap;
}

const learnedName = { spring: "Sources d’eau", shrub: "Arbustes nourriciers", ground: "Repos au sol" };
function knowledgeOf(person, world) {
  const locations = Object.entries(person.memory.places).map(([key, place]) =>
    `${resourceName(world.state.resources[key])} · ${place.status === "available" ? "disponible" : "épuisé"} lors du relevé · ${moment(place.at)}`);
  const reports = Object.entries(person.social.knowledge).map(([key, entry]) => {
    const source = world.state.people.find(({ id }) => id === entry.speaker);
    return `${resourceName(world.state.resources[key])} · renseignement reçu de ${source.name}${entry.confirmation ? ", vérifié sur place" : ""}`;
  });
  return list([...locations, ...reports], "Aucun lieu de ressource connu.");
}

function practiceOf(person) {
  const effects = Object.entries(person.memory.categories).map(([type, entry]) =>
    `${learnedName[type]} · effet estimé sur ${needLabels[entry.need].toLowerCase()} +${precise(entry.estimate)}${type === "ground" ? " par heure de repos" : " par portion"} · ${entry.count} expérience(s)`);
  const routes = Object.entries(person.memory.routes).map(([id, entry]) =>
    `${id.startsWith("sol:") ? "Trajet vers un lieu de repos" : "Trajet vers une ressource"} · ${precise(entry.distance ?? entry.steps)} cases parcourues à ${moment(entry.at)}`);
  const social = Object.keys(person.social.strategies).length;
  return list([...effects, ...routes, ...(social ? [`${social} stratégie(s) sociale(s) ajustée(s) par l’expérience`] : [])],
    "Aucune expérience pratique acquise.");
}

function relationsOf(person) {
  const relations = Object.entries(person.social.relations).map(([id, link]) => {
    const identity = person.social.identities[id];
    return `${identity.name ?? "Habitant reconnu, nom à découvrir"}${identity.deathSeen ? " · décès observé" : ""} · familiarité ${link.familiarity}, confiance ${link.trust}, affinité ${link.affinity}, attachement ${link.attachment}`;
  });
  return list(relations, "Aucune relation reconnue.");
}

export function personProfile(person, session, drawings) {
  const { world, history } = session;
  const summary = bodySummary(person);
  const info = currentAction(person, world);
  const overview = node("div", undefined, "profile-top");
  const description = node("div");
  description.append(node("h3", info.action), node("p", info.motive));
  if (info.result?.text) description.append(node("p", info.result.text));
  else if (info.actionOutcome?.text && person.intention) description.append(node("p", info.actionOutcome.text));
  overview.append(drawings.draw(person.resident, "portrait"), description);
  const events = history.journal().filter((event) => event.actor === person.id ||
    event.facts.participants?.includes(person.id) || event.facts.roles?.recipient === person.id).slice(0, 20);
  return [overview, gauges(summary),
    ...(info.causal.length ? [detail("Détails de la décision", pairs(info.causal))] : []),
    detail("Aptitudes", aptitudes(summary.ability, summary.reach)),
    ...(!world.guidance ? [detail("Savoirs", knowledgeOf(person, world)), detail("Savoir-faire", practiceOf(person))] : []),
    detail("Traits", traitList(person.social.traits)),
    detail("Relations", relationsOf(person)),
    detail("Histoire personnelle", list(events.map((event) =>
      `${moment(event.at)} · ${titleOf(event, world)}${event.count > 1 ? ` (×${event.count})` : ""}`), "Aucun événement conservé.")),
  ];
}

const terrainNames = { g: "Sol praticable", c: "Clairière", f: "Sol boisé",
  t: "Arbre", r: "Rocher", o: "Sanctuaire", w: "Étendue d’eau" };

export function inspectionOf(cell, session, person) {
  const { world, territory } = session;
  const sources = Object.values(world.state.resources).filter((source) => source.cell === cell &&
    (source.stock > 0 || !source.id.startsWith("fruit-depose:")));
  const tile = territory.data.tiles[cell];
  const title = sources[0] ? resourceName(sources[0]) : terrainNames[tile];
  const walkable = territory.passable(cell);
  const description = walkable ? tile === "o" ? "Lieu du premier souffle" : "Passage et repos possibles" : "Passage impraticable";
  const seen = person && perception(world, person);
  const perspective = person ? detail(`Ce que sait ${person.name}`, sources.length ?
    pairs(sources.flatMap((source) => individualResource(source, person, seen, world.autonomy.events))) :
    node("p", person.memory.terrain[cell] ? "Terrain déjà observé." : "Terrain encore inconnu.")) : null;
  const primary = sources.map((source) => {
    const free = source.stock - Object.keys(source.reservations).length;
    const label = source.type === "spring" ? "portion(s) d’eau" : "fruit(s)";
    return node("small", `${resourceName(source)} · ${source.stock}/${source.rule.maxStock} ${label} · ${free} disponible(s)`);
  });
  return { title, content: [node("small", "État du territoire"), ...(primary.length ? primary : [node("small", description)]),
    ...(sources.length ? [detail("Accès et renouvellement", pairs(sources.flatMap(objectiveResource)))] : []),
    ...(perspective ? [perspective] : [])] };
}
