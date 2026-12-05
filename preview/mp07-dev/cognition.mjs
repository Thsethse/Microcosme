import { distance } from "../mp05-dev/ecology.mjs";
import { P01 } from "../mp05-dev/profile.mjs";
import { vitalCritical } from "../mp05-dev/biology.mjs";
import { bounded, level, P01S } from "./profile.mjs";

const { influence, motivation } = P01S;
const trait = (person, key, limit = influence.traits) => bounded((person.social.traits[key] - 50) * limit / 50, limit);

function contribution(value, event) {
  return { value, event: event ?? null };
}

function rank(candidate, parts) {
  const relevant = Object.fromEntries(Object.entries(parts).filter(([, factor]) => factor?.value));
  const distinct = Object.values(relevant);
  candidate.evidence.influences = relevant;
  candidate.score = level(candidate.score + bounded(distinct.reduce((sum, { value }) => sum + value, 0), influence.total));
}

function linkFactor(person, id, dimension, weight) {
  const link = person.social.relations[id];
  return contribution(bounded((link?.[dimension] ?? 0) * weight, influence.relations), link?.causes[dimension]);
}

function traitFactor(person, key, limit) {
  return contribution(trait(person, key, limit), person.social.changes[key]);
}

function offer(kind, peer, cell, motive, extra = {}) {
  return { kind, peer, cell, motive, ...extra };
}

function bestReport(person, peer, type, time) {
  const previous = person.social.knowledgeSent?.[peer] ?? {};
  return Object.entries(person.memory.places)
    .filter(([id, place]) => place.status === "available" && (!type || place.type === type) &&
      previous[id] !== place.event && time - place.at <= P01S.retry)
    .sort(([, a], [, b]) => b.at - a.at)[0];
}

export function approaches(person, local, time) {
  const offers = [];
  if (person.body.water < motivation.ownReserve || person.body.food < motivation.ownReserve) return offers;
  for (const [peer, seen] of Object.entries(local)) {
    if (seen.dead) continue;
    const link = person.social.relations[peer];
    const { cell, manifest } = seen;
    const journey = distance(person.pos, cell);
    if (journey > motivation.unfamiliarDistance) continue;
    const report = bestReport(person, peer, null, time);
    if (!person.social.identities[peer]?.name) offers.push(offer("contact", peer, cell, "faire connaissance"));
    if (report) offers.push(offer("communication", peer, cell, "transmettre un lieu observé",
      { resource: report[0], observed: report[1].event }));
    if (person.portion && person.body.food >= motivation.shareReserve && manifest === "food") {
      offers.push(offer("share", peer, cell, "offrir une portion à une personne qui manifeste sa faim"));
    }
    const difficulty = ["water", "food"].find((need) => person.body[need] < motivation.usefulNeed &&
      !Object.values(person.memory.places).some((place) => P01.resources[place.type].task ===
        (need === "water" ? "drink" : "eat") && place.status === "available"));
    if (difficulty) offers.push(offer("solicitation", peer, cell, "demander un lieu utile", { need: difficulty }));
    if (manifest) {
      const known = bestReport(person, peer, manifest === "water" ? "spring" : "shrub", time);
      if (known && distance(cell, known[1].cell) <= motivation.guideDistance) offers.push(offer("help", peer, cell, "accompagner vers un lieu observé",
        { resource: known[0], observed: known[1].event, destination: known[1].cell, need: manifest }));
    }
    if (link?.familiarity >= motivation.companionFamiliarity) {
      const destination = Object.entries(person.memory.terrain).find(([at, fact]) => fact.kind === "land" &&
        distance(cell, Number(at)) === 1 && distance(person.pos, Number(at)) <= 2)?.[0];
      offers.push(offer("company", peer, cell, "chercher de la compagnie",
        { ...(destination ? { destination: Number(destination) } : {}) }));
    }
  }
  // An attested relationship permits a cautious return to the last observed cell.
  for (const [peer, link] of Object.entries(person.social.relations)) {
    if (local[peer] || person.social.identities[peer]?.deathSeen || link.attachment < motivation.searchAttachment) continue;
    const last = person.memory.people[peer];
    if (last && time - last.at < P01S.retry && distance(person.pos, last.cell) <= 3) {
      offers.push(offer("company", peer, last.cell, "chercher un proche au dernier lieu observé", { remembered: last.at }));
    }
  }
  return offers;
}

export function response(person, episode) {
  const { kind, initiator, content } = episode;
  const { body, portion, intention, social } = person;
  const ownRisk = Math.min(body.food, body.water);
  if (vitalCritical(body).length) return { answer: "deferred" };
  if (intention?.action?.phase === "consume" || ownRisk < motivation.interruptibleReserve && kind !== "help" && kind !== "share") {
    return { answer: "deferred" };
  }
  const link = social.relations[initiator];
  const refusal = kind === "share" && (portion || body.food >= motivation.shareRefusal) ||
    kind === "company" && social.traits.sociability + (link?.affinity ?? 0) < motivation.companyRefusal ||
    ["help", "communication"].includes(kind) && (link?.trust ?? 0) < motivation.trustRefusal;
  if (refusal) return { answer: "refused" };
  if (kind === "solicitation") {
    const report = bestReport(person, initiator, content.need === "water" ? "spring" : "shrub", episode.requestedAt);
    if (!report || social.traits.altruism < motivation.effortRefusal) return { answer: "refused" };
    return { answer: "accepted", resource: report[0], observed: report[1].event };
  }
  return { answer: "accepted" };
}

export function socialCandidate(person, data, phase = "approach") {
  const { kind, peer, cell } = data;
  const need = "company";
  const evidence = { knowledge: phase === "response" ? "sollicitation entendue" :
    data.remembered !== undefined ? "dernière rencontre" : "personne perçue",
    social: { ...data, key: phase === "response" ? "answer:" + data.episode : kind + ":" + peer } };
  const discomfort = Math.max(0, motivation.comfort - Math.min(person.body.water, person.body.food, person.body.energy));
  const cost = discomfort * motivation.discomfortCost + distance(person.pos, cell) * motivation.distanceCost;
  const usefulResponse = phase === "response" && data.answer === "accepted" &&
    ["help", "share"].includes(kind) && data.benefit && person.body[data.benefit] < motivation.usefulNeed ? motivation.usefulResponse : 0;
  const proposal = { task: "social", need, target: peer, cell,
    score: (phase === "response" ? motivation.answer : motivation[kind]) - cost + usefulResponse,
    evidence };
  if (usefulResponse) evidence.directBenefit = data.benefit;
  const dimension = kind === "company" ? (data.remembered !== undefined ? "attachment" : "affinity") :
    kind === "help" || kind === "share" ? "attachment" :
      kind === "contact" ? "familiarity" : "trust";
  const factor = kind === "help" || kind === "share" ? "altruism" :
    kind === "communication" || kind === "solicitation" ? "curiosity" : "sociability";
  const strategy = person.social.strategies[kind];
  rank(proposal, {
    disposition: traitFactor(person, factor),
    relation: linkFactor(person, peer, dimension, dimension === "attachment" ? 1 : .6),
    strategie: contribution(strategy?.value, strategy?.event),
  });
  return proposal;
}

export function adjust(person, options) {
  for (const option of options) {
    if (option.task === "social") continue;
    const { cells, places, tasks } = { cells: person.memory.terrain, ...person.social.preferences };
    const unfamiliar = option.task === "explore" && option.evidence.unknownEdges > 0;
    const risk = option.evidence.status === "incertain" || option.evidence.knowledge === "transmis, non confirmé";
    const preference = option.task === "rest" || option.task === "explore" ? places[option.cell] : tasks[option.task];
    const appropriate = option.need === "curiosity" || risk;
    rank(option, {
      disposition: unfamiliar && cells[option.cell] ? traitFactor(person, "curiosity", 6) :
        risk ? { ...traitFactor(person, "prudence", 6), value: -trait(person, "prudence", 6) } : null,
      preference: appropriate ? contribution(preference?.value, preference?.event) : null,
      confiance: option.evidence.transmission ? linkFactor(person, option.evidence.speaker, "trust", .35) : null,
    });
  }
}

export function knownOptions(person, local, add) {
  for (const [id, report] of Object.entries(person.social.knowledge)) {
    const own = person.memory.places[id];
    if (report.confirmation || own?.at >= report.observedAt || local.has(id) || person.portion && report.type === "shrub") continue;
    const item = add({ id, cell: report.cell, type: report.type, task: P01.resources[report.type].task,
      status: "unavailable", inferredFeasibility: motivation.reportedFeasibility });
    if (!item) continue;
    item.evidence = { ...item.evidence, knowledge: "transmis, non confirmé",
      transmission: report.event, speaker: report.speaker, origin: report.origin, observedAt: report.observedAt };
  }
}

export function stability(person, active) {
  if (!active) return P01.stability;
  return P01.stability + trait(person, "perseverance", 4);
}
