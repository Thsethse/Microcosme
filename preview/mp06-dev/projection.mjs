import { kind, position, resources as inherited, inside } from "../mp03-dev/territory.mjs";
import { capacity, degree } from "../mp05-dev/biology.mjs";
import { labels, needLabels } from "../mp05-dev/cognition.mjs";
import { available, groundAt, visibleCells } from "../mp05-dev/ecology.mjs";
import { cellWalkingMinutes, P01 } from "../mp05-dev/profile.mjs";
import { O01 } from "./profile.mjs";

const moment = (time) => {
  const hour = String(Math.floor(time / 60) % 24).padStart(2, "0");
  const minute = String(time % 60).padStart(2, "0");
  return `J${Math.floor(time / P01.minutesPerDay) + 1} · ${hour} h ${minute}`;
};
export { moment };
export const precise = (value) => value.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
export const daylightPhase = (hour) => hour < 6 || hour >= 21 ? "Nuit" :
  hour < 8 ? "Aube" : hour < 18 ? "Jour" : "Crépuscule";

export function lightAt(minute) {
  const hour = minute % P01.minutesPerDay / 60;
  const transition = (phase) => {
    const t = Math.max(0, Math.min(1, phase));
    return t * t * (3 - 2 * t);
  };
  return transition((hour - 6) / 2) * transition((21 - hour) / 3);
}

export function forestLighting(minute) {
  const daylight = lightAt(minute);
  const hour = minute % P01.minutesPerDay / 60;
  const twilight = 4 * daylight * (1 - daylight);
  const night = [26, 42, 75];
  const glow = hour < 12 ? [155, 94, 59] : [131, 72, 81];
  return {
    color: night.map((channel, i) => Math.round(channel + twilight * (glow[i] - channel))),
    opacity: .31 * (1 - daylight) + .05 * twilight,
    minimap: .77 + .23 * daylight,
  };
}

export function perception(world, person) {
  const seen = world.observe(person.id);
  if (!seen) return null;
  return { ...seen, cells: [...(world.visibleCells?.(seen.cell) ?? visibleCells(seen.cell))], current: seen.at === world.state.time && !person.death };
}

export function spatialKnowledge(people, followed) {
  const members = followed ? people.filter((p) => p.id === followed) : people;
  const cells = new Set();
  for (const { memory } of members) {
    for (const cell of Object.keys(memory.terrain)) cells.add(Number(cell));
  }
  return cells;
}

export function elementName(element) {
  if (element.id.startsWith("fruit-depose:")) return "Fruit déposé";
  return ({ spring: "Source d’eau", shrub: "Arbuste fruitier", ground: "Sol de repos",
    field: "Champ", tree: "Bois", terrain: "Terrain" })[element.type];
}

const inheritedAt = new Map(inherited.map((source) => [source.cell, source]));

export function worldElements(state, cell) {
  if (!inside(cell)) return [];
  const sources = Object.values(state.resources).filter((entry) => entry.cell === cell);
  const old = inheritedAt.get(cell);
  if (old) sources.push({ id: old.id, type: old.kind, cell, stock: state.stock[old.id], inherited: true });
  const ground = groundAt(cell);
  if (!sources.length) sources.push(ground ?? { id: "terrain:" + cell, type: "terrain", cell, terrain: kind(state, cell) });
  return sources;
}

export function objectiveResource(element) {
  const { rule } = element;
  const { x, y } = position(element.cell);
  const summary = [["Position", `(${x}, ${y})`]];
  if (element.inherited) return [...summary, ["Stock actuel", String(element.stock)],
    ["Renouvellement MP05", "Non simulé pour cet élément"]];
  if (!rule) return [...summary, ["Interaction", "Terrain impraticable"]];
  if (rule.mode === "flow") summary.push(["Capacité", "Flux non limitant"]);
  if (rule.mode === "stock") {
    const reserved = Object.keys(element.reservations).length;
    summary.push(["Stock actuel", `${element.stock} / ${rule.maxStock}`],
      ["Portions disponibles", String(element.stock - reserved)],
      ["Réservations en cours", String(reserved)],
      ["Renouvellement", rule.renewalMinutes ? `+${rule.renewalAmount} / ${rule.renewalMinutes / 60} h simulées` : "Aucun"]);
    if (element.nextRenewal !== null) {
      summary.push(["Prochaine échéance", moment(element.nextRenewal) +
        (element.stock === rule.maxStock ? " · plafond actuellement atteint" : "")]);
    }
  }
  if (rule.gather) summary.push(["Prélèvement", `${rule.gather} min simulées`]);
  if (rule.duration) summary.push(["Consommation", `${rule.duration} min simulées`]);
  const effects = rule.effects ?? rule.effectsPerHour;
  if (effects) summary.push(["Effet potentiel", Object.entries(effects)
    .map(([need, gain]) => `+${gain} ${needLabels[need].toLowerCase()}`).join(", ") +
    (rule.effectsPerHour ? " / h effective" : " par portion")]);
  if (rule.mode === "stock") summary.push(["Accès", available(element) ? "Portion disponible sur place" : "Portion indisponible"]);
  return summary;
}

export function individualResource(element, person, seen, events) {
  if (!person) return [];
  const place = person.memory.places[element.id];
  const effect = person.memory.effects[element.id];
  const terrain = person.memory.terrain[element.cell];
  const confirmedHere = seen?.current && (seen.resources.includes(element.id) ||
    ((element.inherited || element.type === "terrain") && seen.cells.includes(element.cell)));
  const summary = [["Perception", confirmedHere ? `Attestée à ${moment(seen.at)}` :
    seen?.current ? "Hors du relevé sensoriel" : "Relevé actuel indisponible"]];
  if (place) {
    const availability = place.status === "available" ? "disponible" : "indisponible";
    summary.push(["Dernière observation", `${moment(place.at)} · ${availability}` +
      (confirmedHere ? " au moment du relevé" : " alors, disponibilité actuelle incertaine")]);
  } else summary.push(["Mémoire", terrain ? "Case connue, aucune observation conservée de cet élément" : "Lieu inconnu de cet habitant"]);
  if (effect) summary.push(["Effet appris", `${needLabels[effect.need]} · estimation ${precise(effect.estimate)} · expérience directe à ${moment(effect.at)}`]);
  else if (place && person.memory.categories[element.type]) {
    const category = person.memory.categories[element.type];
    summary.push(["Hypothèse de catégorie", `Estimation ${precise(category.estimate)} issue d’une expérience de cette catégorie`]);
  }
  const reuse = events.findLast((event) => event.actor === person.id && event.target === element.id &&
    event.type === "decision" && event.facts.evidence?.effect);
  if (reuse) summary.push(["Réutilisation attestée", `${moment(reuse.at)} · expérience nº ${reuse.facts.evidence.effect}`]);
  const result = events.findLast((event) => event.actor === person.id && event.target === element.id &&
    event.type === "outcome" && event.facts.effect && Object.values(event.facts.effect).some((amount) => amount > 0));
  if (result) summary.push(["Effet effectivement obtenu", `${moment(result.at)} · ` + Object.entries(result.facts.effect)
    .map(([need, amount]) => `+${precise(amount)} ${needLabels[need].toLowerCase()}`).join(", ")]);
  return summary;
}

const objectives = { drink: "Se procurer de l’eau", eat: "Se nourrir", rest: "Récupérer",
  explore: "Explorer", wait: "Attendre" };

export function intentionTitle(intention) {
  if (!intention) return "Aucune intention active";
  if (intention.task === "explore" && intention.need !== "curiosity") {
    return ({ water: "Chercher de l’eau", food: "Chercher de la nourriture", energy: "Chercher un lieu de repos" })[intention.need];
  }
  return objectives[intention.task];
}

export const meaningful = (event) => ["learning", "discovery", "revision", "terrain-revision", "death"].includes(event.type) ||
  event.type === "outcome" && !(event.facts.status === "completed" &&
    ["explore", "wait"].includes(event.facts.task));

export function eventLabel(event) {
  if (event.type === "outcome") return event.facts.outcome;
  if (event.type === "harvest") return "Fruit cueilli";
  if (event.type === "decision") return "Une expérience guide sa décision";
  if (event.type === "experiment") return "Première expérience directe";
  if (event.type === "confirmation") return "Effet déjà connu confirmé";
  if (event.type === "learning") return `Effet appris · ${needLabels[event.facts.need].toLowerCase()}`;
  if (event.type === "discovery") return "Ressource découverte";
  if (event.type === "death") return "Décès par privation";
  return "Observation révisée";
}

export function ambientEvent(event) {
  if (event.type === "discovery") {
    const name = elementName({ id: event.target, type: event.facts.type });
    return name ? `Découverte · ${name.toLowerCase()}` : "Ressource découverte";
  }
  if (event.type === "learning" || event.type === "terrain-revision") return eventLabel(event);
  if (event.type === "outcome" && event.facts.status === "failed") return eventLabel(event);
  return null;
}

export function criticalNotice(person) {
  if (person.death) {
    return { short: "décès", detail: "Décès par privation · " + Object.keys(person.death.causes)
      .map((key) => needLabels[key].toLowerCase()).join(", ") };
  }
  const terms = { water: "soif", food: "faim", energy: "énergie", health: "santé" };
  const low = Object.keys(terms).filter((key) => person.body[key] < P01.thresholds.at(-1));
  if (!low.length) return null;
  const short = low.map((key) => terms[key]).join(" et ") + (low.length > 1 ? " critiques" : " critique");
  return { short, detail: low.map((key) => `${key === "energy" ? "Énergie" : needLabels[key] ?? "Santé"} · ${precise(person.body[key])} / 100`).join(" · ") };
}

export function resultText(event) {
  if (event.type === "harvest") return "Un fruit cueilli";
  const { task, status, effect } = event.facts;
  if (task === "rest" && effect?.energy > 0) return `A repris des forces (+${precise(effect.energy)})`;
  if (status === "failed") return event.facts.outcome;
  if (status === "interrupted") return "A interrompu son action";
  if (task === "drink" && effect?.water > 0) return `A bu de l’eau (+${precise(effect.water)} en hydratation)`;
  if (task === "eat" && effect?.food > 0) return `A mangé un fruit (+${precise(effect.food)})`;
  return event.facts.outcome;
}

export function chronicle(person) {
  const lines = person.chronicle ?? [];
  return lines.slice().reverse().map((event) => ({
    id: event.id, title: eventLabel(event), at: event.at,
    detail: event.type === "discovery" ? `A découvert · ${elementName({ id: event.target, type: event.facts.type })}` :
      event.type === "decision" ? `${eventLabel(event)} · ${intentionTitle(event.facts)}` :
      event.type === "outcome" ? resultText(event) : undefined,
  }));
}

export function explain(person, world, events) {
  const choice = person.intention;
  const phase = choice?.action?.phase;
  const action = person.death ? labels.dead : (phase === "consume" ? labels[choice.task] :
    labels[phase === "move" ? "travel" : phase]) ?? "Aucune action en cours";
  const current = choice ?? person.lastIntention;
  const decision = current && events.find((e) => e.id === current.event && e.type === "decision" && e.actor === person.id);
  const previous = decision?.because && events.find((e) => e.id === decision.because && e.type === "outcome" && e.actor === person.id);
  const source = choice && world.state.resources[choice.target];
  const elapsed = choice?.action?.elapsed;
  const duration = phase === "gather" ? source?.rule.gather : phase === "consume" ? source?.rule.duration : null;
  const progress = duration && Number.isFinite(elapsed) ? { elapsed, duration } : null;
  const causal = [];
  if (current) {
    const evidence = current.evidence;
    const { x, y } = position(current.cell);
    const target = current.target ? world.state.resources[current.target] : null;
    causal.push(["Cible au moment du choix", (target ? elementName(target) + " " : "") + `(${x}, ${y})`]);
    const knowledge = {
      perçu: "Élément perçu au moment du choix",
      souvenu: "Lieu connu de mémoire, hors du relevé sensoriel au moment du choix",
      supposé: "Une possibilité estimée par l’habitant",
      "frontière connue": "Limite du terrain déjà découvert",
      "aucune option connue": "Aucun lieu connu répondant au besoin",
    };
    causal.push(["Information mobilisée", (knowledge[evidence.knowledge] ?? "Origine non disponible") +
      (evidence.status === "incertain" ? " · disponibilité alors incertaine" : "") +
      (evidence.firstAt != null ? ` · lieu découvert à ${moment(evidence.firstAt)}` : "")]);
    if (evidence.unknownEdges) causal.push(["Repérage", "Des cases restent à découvrir près de la cible."]);
    if (evidence.effect) {
      const learned = events.find((e) => e.id === evidence.effect && ["learning", "confirmation"].includes(e.type) && e.actor === person.id);
      causal.push(["Expérience réutilisée", `Nº ${evidence.effect} · ${evidence.effectKind} · estimation ${precise(evidence.estimate)}` +
        (learned ? ` · ${moment(learned.at)}, issue du résultat nº ${learned.because}` : " · détail ancien indisponible")]);
    } else causal.push(["Expérience réutilisée", "Aucun effet appris référencé dans cette décision"]);
    if (evidence.stability) causal.push(["Continuité considérée", `Bonus de stabilité de ${evidence.stability} points applicable à l’intention précédente`]);
    if (evidence.route) causal.push(["Trajet mémorisé utilisé", `Résultat nº ${evidence.route}`]);
    if (previous) causal.push(["Réorientation attestée", previous.facts.outcome + " · résultat nº " + previous.id]);
    else if (decision?.because) causal.push(["Transition précédente", "Détail de la cause ancien indisponible"]);
    if (evidence.factors) {
      for (const [key, label] of Object.entries({ urgency: "Urgence", efficacy: "Efficacité estimée",
        feasibility: "Faisabilité estimée", ease: "Facilité du trajet" })) {
        causal.push([label, `${Math.round(evidence.factors[key] * 100)} % de l’échelle de décision`]);
      }
    }
  }
  const recent = events.filter((event) => event.actor === person.id && meaningful(event)).slice(-O01.recentLimit).reverse()
    .map((event) => ({ id: event.id, title: eventLabel(event), at: event.at }));
  const critical = [...P01.needs, "health"].filter((key) => person.body[key] < P01.thresholds.at(-1))
    .map((key) => key === "energy" ? "Énergie" : needLabels[key] ?? "Santé");
  const motive = current?.evidence?.knowledge === "aucune option connue" ?
    `Aucune option connue pour ${(needLabels[current.need] ?? "ce besoin").toLowerCase()} à ${moment(current.at)}` : current ? `${needLabels[current.need]}${current.need !== "curiosity" && current.evidence.degree ?
    " · " + current.evidence.degree : ""} à ${moment(current.at)}${current.cause === "privation-critique" ? " · priorité vitale" : ""}` : "Cause non disponible";
  const intention = intentionTitle(choice);
  const outcome = events.findLast((event) => event.actor === person.id &&
    (event.type === "harvest" || event.type === "outcome" &&
      !["explore", "wait"].includes(event.facts.task) &&
      (event.facts.status !== "interrupted" || event.facts.effect?.energy > 0)));
  const result = outcome && world.state.time - outcome.at <= O01.fadeMinutes ?
    { id: outcome.id, text: resultText(outcome) } : null;
  const latest = recent[0];
  const transient = latest && world.state.time - latest.at <= O01.fadeMinutes ? latest.title : null;
  const signal = person.death ? { type: "critical", text: labels.dead } : critical.length ?
    { type: "critical", text: `${critical.join(", ")} · critique` } : transient ?
      { type: "event", text: transient } : choice ? { type: "intent", text: intention } : null;
  const actionOutcome = previous ?? events.findLast((event) => event.actor === person.id && event.type === "outcome" &&
    event.id === person.lastIntention?.result);
  const change = previous && previous.facts.need !== current.need ? "Changement d’objectif" :
    previous ? "Réorientation dans le même objectif" : null;
  return { intention, action, motive, causal, progress, recent, signal, result, phase,
    change, actionOutcome: actionOutcome ? {
      label: actionOutcome.facts.status === "failed" ? "Action échouée" :
        actionOutcome.facts.status === "interrupted" ? "Action interrompue" : "Action achevée",
      text: actionOutcome.facts.outcome,
    } : null,
    family: choice?.task, last: person.lastIntention?.outcome ?? null,
    ...(phase === "rest" ? { restElapsed: elapsed } : {}) };
}

export function bodySummary(person) {
  const { body, intention } = person;
  const phase = intention?.action?.phase;
  const trend = !person.death && phase === "rest" && body.energy < 100 ? "Reprend des forces tant que le repos se poursuit." : null;
  return {
    reserves: P01.needs.map((key) => [key === "energy" ? "Énergie" : needLabels[key], `${precise(body[key])} / 100 · ${degree(body[key])}`])
      .concat([["Santé", `${precise(body.health)} / 100`]]),
    gauges: P01.needs.map((key) => ({ name: key === "energy" ? "Énergie" : needLabels[key], value: body[key],
      text: ({ satisfait: "Bonne réserve", léger: "Besoin léger", significatif: "Besoin marqué",
        pressant: "Besoin pressant", critique: "Besoin critique" })[degree(body[key])] }))
      .concat({ name: "Santé", value: body.health,
        text: person.death ? "Décédé" : body.health === 100 ? "En bonne santé" :
          body.health < P01.thresholds.at(-1) ? "État critique" : "Santé fragilisée" }),
    ability: capacity(body),
    reach: P01.sightWalkingMinutes / cellWalkingMinutes,
    trend,
  };
}
