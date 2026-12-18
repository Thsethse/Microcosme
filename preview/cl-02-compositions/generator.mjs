import { stream, requireValid, round } from "../cl-02-morphologie/contract.mjs";
import { generate } from "../cl-02-morphologie/generator.mjs";
import { realize } from "../cl-02-morphologie/geometry.mjs";
import { profiles } from "../cl-02-morphologie/profiles.mjs";
import { decode, limits, places } from "./contract.mjs";
import { accessCheck, distance, fits, opening, related, terrain, validateInitial } from "./spatial.mjs";

const pick = (random, n) => Math.floor(random() * n);
const lerp = (a, b, t) => a + (b - a) * t;
const scale = { tree: 1.09, ground: .8, shrub: 1.28, rock: .49, spring: 2.15 };

// Une petite série d'individus L01 par profil, instanciés à plusieurs poses.
// Aucune altération du modèle pour faire entrer son emprise dans une case.
function specimens(seed, sources) {
  const cache = new Map();
  let cost = 0;
  return (profile, slot, ref) => {
    const source = ref && sources.get(ref);
    requireValid(!ref || source?.model.profile === profile, "Référence de spécimen incompatible.");
    const key = ref || profile + slot;
    if (!cache.has(key)) {
      const random = stream("spécimen", seed, key);
      const model = source?.model ?? generate(profile, pick(random, 2 ** 32));
      const context = source?.context ?? { scale: round(scale[model.family] * (.82 + .25 * random())) };
      const individual = realize(model, source?.seed ?? pick(random, 2 ** 32), source?.amplitude ?? .75, context);
      cost += individual.metrics.cost;
      requireValid(cost <= limits.forms, "Budget global de formes dépassé.");
      cache.set(key, { model, individual });
    }
    return cache.get(key);
  };
}

// Strates de tirage uniquement. Les contraintes et les voisins sont communs
// à toute la fenêtre, y compris au contact des strates.
function targets(def, site) {
  const { rules, params } = def;
  const count = rules.from ? 5 : 1;
  return Array.from({ length: count }, (_, i) => {
    const left = Math.round(i * site.width / count), right = Math.round((i + 1) * site.width / count);
    const area = (right - left) * site.height, t = count === 1 ? 0 : i / (count - 1);
    const from = places[rules.from] ?? rules, to = places[rules.to] ?? rules;
    const trees = Math.round(area * lerp(from.trees, to.trees, t) * params.density / 100);
    const floor = Math.round(area * lerp(from.floor, to.floor, t) * params.density / 100);
    const weight = lerp(params.conifers, rules.to ? to.conifers : params.conifers, t);
    return { left, right, area, t, trees, floor, weight };
  });
}

function preferences(site, random) {
  const centers = Array.from({ length: 5 }, () => site.cells[pick(random, site.cells.length)]);
  const slope = random() * .6 - .3, phase = random() * 6;
  return site.cells.map(p => {
    const cluster = Math.min(...centers.map(c => distance(c, p)));
    const line = Math.abs(p.y - site.height * .45 - (p.x - site.width / 2) * slope - 1.3 * Math.sin(p.x * .4 + phase));
    const edge = Math.min(p.x, p.y, site.width - 1 - p.x, site.height - 1 - p.y);
    return { scatter: 0, cluster, line, edge, mixed: .36 * cluster + .18 * line + .18 * edge };
  });
}

function arrange(definition, site, bands, specimen, attempt) {
  const { seed, params, rules, members, kind } = definition;
  const random = stream("placement", seed, attempt);
  const fields = preferences(site, random);
  const items = [], trees = [], omitted = [], accessible = accessCheck(site);
  const spacing = params.spacing / 10;
  let relaxed = 0;
  function place(profile, { band, member, feature, required = true } = {}) {
    const type = profiles[profile].family;
    const slot = type === "spring" ? 0 : pick(random, type === "tree" ? limits.variants : 3);
    const ref = member?.ref ?? definition.replacements?.[profile];
    const item = { ...(ref && { ref }), id: "e" + items.length, profile, ...specimen(profile, slot, ref),
      mirror: random() < .5, group: member ? params.group : null, feature: feature ?? null };
    const offset = stream("ancrage", seed, item.id);
    const margin = Math.max(0, Math.min(.23, .49 - item.individual.objective.footprint.diameter / 2));
    item.dx = round((offset() * 2 - 1) * margin);
    item.dy = round((offset() * 2 - 1) * margin);
    const choices = [];
    for (const [i, p] of site.cells.entries()) {
      if (band && (p.x < band.left || p.x >= band.right)) continue;
      if (type === "spring" && distance(p, site.basin) !== 0) continue;
      if (type !== "ground" && type !== "spring" && opening(definition, p)) continue;
      if (member && items.some(v => v.group) && member.min !== undefined && !related(items.find(v => v.group), p, member)) continue;
      if (!fits(site, { ...item, ...p }, items)) continue;
      const nearest = type === "tree" && trees.length ? Math.min(...trees.map(other => distance(other, p))) : Infinity;
      // L'espacement demandé domine le dessin du bosquet, sans supprimer un indispensable.
      const shore = rules.spring && type === "ground" && !member && profile !== "humus" ?
        .28 * Math.abs(distance(p, site.basin) - 2) : 0;
      // Tirage pondéré sans remise. Une préférence faible laisse aussi une
      // chance aux marges du groupe, sans aligner les plantations sur un rang.
      const bias = fields[i][params.mode] * (params.mode === "mixed" ? .48 : 1.15);
      const rim = type === "ground" ? 0 : (kind === "clearing" ? .35 : (band?.t ?? 0) * .3) * fields[i].edge;
      const draw = Math.log(-Math.log(Math.max(1e-10, random())));
      const cost = shore + bias + rim + 1.2 * Math.max(0, 2 - nearest) + draw;
      choices.push({ p, cost, nearest, deficit: Math.max(0, spacing - nearest) });
    }
    const best = choices.sort((a, b) => a.deficit - b.deficit || a.cost - b.cost)
      .find(({ p }) => item.individual.objective.passable || accessible(p.cell, items));
    if (!best) {
      requireValid(!required, "Aucune place compatible pour " + profiles[profile].label + ".");
      omitted.push(profiles[profile].label);
      return;
    }
    const { x, y, cell } = best.p;
    items.push(Object.assign(item, { x, y, cell }));
    if (type === "tree") trees.push(item);
    if (best.nearest < spacing) relaxed++;
  }
  if (rules.spring && !members.some(m => m.profile === "vasque")) place("vasque", { feature: "source" });
  if (params.rock) place("bloc", { feature: "monolithe" });
  for (const member of members) place(member.profile, { member, feature: member.profile === "vasque" ? "source" : null });
  for (const band of bands) {
    // Tirage systématique à départ aléatoire, erreur de quota inférieure à une unité.
    const start = random();
    const quota = n => Math.floor(start + n * band.weight / 100);
    for (let i = 0; i < band.trees; i++) {
      const conifer = quota(i + 1) > quota(i);
      place(conifer ? "fleche" : "ramure", { band });
    }
  }
  for (const band of bands) {
    for (let i = 0; i < band.floor; i++) {
      const n = random();
      const profile = n < .24 ? "baie" : n < .31 ? "galets" : n < .46 ? "corolle" : n < .82 ? "prairie" : "humus";
      place(profile, { band, required: false });
    }
  }
  return { definition, site, items, bands, omitted, relaxed, attempts: attempt + 1 };
}

export function compose(definition, onValidation) {
  const def = decode(definition.ref);
  requireValid(JSON.stringify(def) === JSON.stringify(definition), "Définition, contexte ou dépendances incompatibles.");
  return build(def, onValidation);
}

// Extension explicite de C1. Le client résout les versions, sans modifier les tables historiques.
export function composeLibrary(base, { members, replacements, opening, sources, ref }) {
  const def = decode(base.ref);
  requireValid(JSON.stringify(def) === JSON.stringify(base) && ref.startsWith("A1."),
    "Contrat de lieu incompatible.");
  def.ref = ref;
  def.replacements = replacements;
  if (opening != null) {
    requireValid(Number.isFinite(opening) && opening >= 0 && opening <= .85 && def.kind === "clearing",
      "Ouverture incompatible avec le lieu.");
    def.rules.opening = opening;
  }
  if (members) {
    requireValid(members.length && members.length <= limits.members, "Groupe vide ou trop grand.");
    def.params.group = "atelier";
    def.members = members;
    if (members.some(m => m.profile === "vasque")) def.rules.spring = true;
  }
  return build(def, null, sources);
}

function build(def, onValidation, sources) {
  const site = terrain(def), bands = targets(def, site);
  const extra = def.members.length + Number(def.rules.spring && !def.members.some(m => m.profile === "vasque")) + Number(def.params.rock);
  const requested = bands.reduce((n, b) => n + b.trees + b.floor, extra);
  requireValid(requested <= limits.elements, "Densité excessive · " + requested + " éléments pour " + limits.elements + " possibles.");
  const specimen = specimens(def.seed, sources);
  let error;
  for (let attempt = 0; attempt < limits.attempts; attempt++) {
    try {
      const plan = arrange(def, site, bands, specimen, attempt);
      // Valider avant toute livraison. Ne jamais substituer une autre graine ou un autre lieu.
      let space;
      const start = onValidation && performance.now();
      try { space = validateInitial(plan); }
      finally { if (onValidation) onValidation(performance.now() - start); }
      return { plan: { ...plan, requested }, space };
    } catch (e) {
      if (!(e instanceof RangeError)) throw e;
      error = e;
    }
  }
  throw new RangeError("Après " + limits.attempts + " essais · " + error.message);
}
