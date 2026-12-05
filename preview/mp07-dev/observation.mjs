import { criticalNotice, elementName, moment } from "../mp06-dev/projection.mjs";
import { families, quality, traits } from "./profile.mjs";
import { position } from "../mp03-dev/territory.mjs";

export const preferenceKey = "microcosme-mp07-r01-observation:";
const glyph = { contact: "◌", communication: "≋", solicitation: "?", help: "+", share: "↔", company: "∙∙" };
const relations = { familiarity: "Familiarité", trust: "Confiance", affinity: "Affinité", attachment: "Attachement" };
const roleLabels = { initiator: "initiateur", recipient: "destinataire", beneficiary: "bénéficiaire", guide: "accompagnateur" };
const factorLabels = { disposition: "Disposition", relation: "Relation orientée", strategie: "Stratégie acquise",
  preference: "Préférence acquise", confiance: "Confiance envers la source" };

const nameOf = (world, id) => world.state.people.find((person) => person.id === id)?.name ?? "Personne inconnue";
const stages = { waiting: "En attente de réponse", execution: "Interaction en cours", coordination: "Trajet vers le lieu convenu" };

function episodeOf(world, person) {
  const running = world.autonomy.social.episodes;
  return running[person.intention?.socialEpisode] ?? Object.values(running).find((episode) => episode.recipient === person.id);
}

export function notice(id, world) {
  const actor = world.state.people.find((person) => person.id === id);
  if (!actor || criticalNotice(actor)) return null;
  const episode = episodeOf(world, actor);
  if (!episode || episode.initiator !== id) return null;
  const partner = world.state.people.find((person) => person.id === episode.recipient);
  if (!partner || criticalNotice(partner)) return null;
  return { text: `${glyph[episode.kind]} ${families[episode.kind]} · ${partner.name}` };
}

function resultOf(person, world) {
  return world.autonomy.events.findLast(({ type, facts, at }) => type === "social-result" &&
    (facts.roles.initiator === person.id || facts.roles.recipient === person.id) &&
    world.state.time - at <= 10);
}

export function explain(person, world, info) {
  const current = person.intention ?? person.lastIntention;
  const evidence = current?.evidence;
  const factors = Object.entries(evidence?.influences ?? {}).map(([key, { value, event }]) =>
    [factorLabels[key], `${value >= 0 ? "+" : ""}${Math.round(value * 10) / 10} points` +
      (event ? ` · acquis issu de l’événement nº ${event}` : "")]);
  if (evidence?.directBenefit) factors.unshift(["Bénéfice attendu", evidence.directBenefit === "water" ? "Accès à l’eau" : "Accès à la nourriture"]);
  if (evidence?.transmission) factors.unshift(["Information mobilisée",
    `Information reçue de ${nameOf(world, evidence.speaker)} · non confirmée lors du choix · nº ${evidence.transmission}`]);
  const episode = episodeOf(world, person);
  const recent = resultOf(person, world);
  if (!evidence?.social && !episode) return { ...info, causal: [...info.causal, ...factors],
    ...(recent ? { actionOutcome: { label: families[recent.facts.kind], text: recent.facts.outcome } } : {}) };
  const proposal = evidence?.social;
  const kind = episode?.kind ?? proposal.kind;
  const partner = episode ? (episode.initiator === person.id ? episode.recipient : episode.initiator) : proposal.peer;
  const title = `${families[kind]} avec ${nameOf(world, partner)}`;
  const roles = episode ? { initiator: episode.initiator, recipient: episode.recipient,
    ...(episode.kind === "help" ? { guide: episode.initiator, beneficiary: episode.recipient } : {}),
    ...(episode.kind === "share" ? { beneficiary: episode.recipient } : {}),
    ...(episode.kind === "solicitation" ? { beneficiary: episode.initiator } : {}),
  } : null;
  const critical = criticalNotice(person);
  return {
    ...info,
    intention: person.intention?.task === "social" || episode ? title : info.intention,
    family: critical ? null : "social", glyph: glyph[kind],
    motive: proposal?.motive ?? episode.motive,
    action: critical ? critical.text : episode ? stages[episode.stage] : person.intention ? "Approche du lieu de contact" : info.action,
    phase: critical ? null : episode ? "social" : info.phase,
    progress: null,
    causal: [
      ...(proposal ? [["Information mobilisée", evidence.knowledge]] : []),
      ...(roles ? Object.entries(roles).map(([role, id]) => [roleLabels[role], nameOf(world, id)]) : []),
      ...factors,
    ],
    ...(recent ? { actionOutcome: { label: "Résultat social", text: recent.facts.outcome } } : {}),
  };
}

function node(tag, value) {
  const result = document.createElement(tag);
  if (value) result.textContent = value;
  return result;
}

function section(title, content) {
  const element = node("section");
  element.append(node("h4", title), ...content);
  return element;
}

function detail(title, content) {
  const element = node("details");
  element.append(node("summary", title), ...content);
  return element;
}

const list = (items) => {
  const element = node("ul");
  element.append(...items.map((item) => node("li", item)));
  return element;
};

function relationSummary(link) {
  const favorable = link.affinity > 0;
  if (link.attachment >= 12) return "Proche";
  if (link.trust >= 8 && favorable) return "Ami";
  if (favorable && link.familiarity >= 8) return "Compagnon";
  return "Connaissance";
}

const appraisal = (value) => value === 0 ? "neutre" : value < 0 ?
  "défavorable, " + quality(-value) : "favorable, " + quality(value);

function relationships(person, world) {
  const links = Object.entries(person.social.relations).map(([id, link]) => {
    const other = world.state.people.find((actor) => actor.id === id);
    const knownName = person.social.identities[id]?.name;
    const label = knownName ?? (other ? `${other.name} · reconnu, nom non appris` : "Individu reconnu");
    const values = Object.entries(relations).map(([key, name]) =>
      `${name} · ${["trust", "affinity"].includes(key) ? appraisal(link[key]) : quality(link[key])}`);
    const numbers = Object.entries(relations).map(([key, name]) =>
      `${name} · ${link[key]}` + (link.causes[key] ? ` · événement nº ${link.causes[key]}` : ""));
    return detail(`${person.name} → ${label} · ${relationSummary(link)}${other?.death ? " · défunt" : ""}`,
      [list(values), detail("Valeurs et événements", [list(numbers)])]);
  });
  return links.length ? links : [node("p", "Aucun lien reconnu.")];
}

function memories(person, world) {
  const items = person.social.memories.toReversed().map((entry) => {
    const change = Object.entries(entry.changes).map(([key, value]) => `${relations[key]} ${value > 0 ? "+" : ""}${value}`);
    const who = nameOf(world, entry.peer);
    return detail(`${moment(entry.at)} · ${families[entry.kind]} · ${who} · ${entry.role}`, [
      node("p", `${entry.importance} · ${entry.appraisal} · événement nº ${entry.event}`),
      node("p", entry.effect?.resource ? `${entry.effect.type} · ${elementName(world.state.resources[entry.effect.resource])}` : entry.context),
      ...(change.length ? [list(change)] : []),
    ]);
  });
  return items.length ? items : [node("p", "Aucune expérience sociale significative conservée.")];
}

export function topic(tab, person, world) {
  const panel = document.getElementById("person-social");
  panel.hidden = tab === "etat";
  if (panel.hidden) return;
  if (tab === "aptitudes") {
    const qualitative = Object.entries(traits).map(([key, label]) => `${label} · ${quality(person.social.traits[key])}`);
    const numbers = Object.entries(traits).map(([key, label]) =>
      `${label} · ${person.social.traits[key]} / 100 · au premier souffle ${person.social.initial[key]}`);
    panel.replaceChildren(section("Dispositions", [list(qualitative), detail("Valeurs des dispositions", [list(numbers)])]));
  } else if (tab === "savoir") {
    const identities = Object.entries(person.social.identities).map(([id, entry]) =>
      `${entry.name ?? "Individu reconnu, nom inconnu"} · première reconnaissance ${moment(entry.firstAt)}` +
      (entry.name ? ` · présenté lors de l’échange nº ${entry.introduction}` : ""));
    const reports = Object.entries(person.social.knowledge).map(([id, entry]) => {
      const { x, y } = position(entry.cell);
      return `${elementName(world.state.resources[id])} (${x}, ${y}) · reçu de ${nameOf(world, entry.speaker)} · ` +
        (entry.confirmation ? `${entry.confirmation.status === "available" ? "confirmé" : "révisé"} sur place à ${moment(entry.confirmation.at)}` :
          "information non confirmée");
    });
    panel.replaceChildren(section("Habitants reconnus", identities.length ? [list(identities)] : [node("p", "Aucune reconnaissance.")]),
      section("Lieux indiqués par d’autres habitants", reports.length ? [list(reports)] : [node("p", "Aucune information reçue.")]));
  } else {
    panel.replaceChildren(section("Relations orientées", relationships(person, world)),
      section("Expériences sociales", memories(person, world)));
  }
}
