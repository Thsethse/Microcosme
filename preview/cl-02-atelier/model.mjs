import { generate, batch, derive } from "../cl-02-morphologie/generator.mjs";
import { limits, requireValid as check } from "../cl-02-morphologie/contract.mjs";
import { profiles } from "../cl-02-morphologie/profiles.mjs";
import { realize } from "../cl-02-morphologie/geometry.mjs";

export function figure({ model, seed, amplitude, context }, onAnchor) {
  check(Object.hasOwn(profiles, model.profile) && profiles[model.profile].family === model.family,
    "Famille ou profil incompatible.");
  check(typeof model.label === "string" && typeof model.palette.label === "string" &&
    Number.isInteger(model.branches ?? 0) && (model.branches ?? 0) >= 0 &&
    model.path.length + (model.branches ?? 0) <= limits.steps, "Définition ou profondeur incompatible.");
  for (const part of Object.values(model.components)) {
    check((part.name === undefined || typeof part.name === "string" && part.name.trim() && part.name.length <= 60) &&
      typeof part.role === "string", "Composant incompatible.");
  }
  check(seed != null && amplitude != null && context, "Référence individuelle incomplète.");
  return realize(model, seed, amplitude, context, onAnchor);
}

export function explore(family, seed) {
  const models = Object.hasOwn(profiles, family)
    ? Array.from({ length: limits.batch }, (_, i) => generate(family, (seed + i) >>> 0))
    : batch(family, seed);
  return models.map(model => ({ model, seed: 0, amplitude: 0, context: { scale: 1 } }));
}

// Le lien identifie une attache dans la définition, indépendamment du nombre
// d'occurrences et de la visibilité de leurs contours.
export function locate(model, [owner, index]) {
  const links = owner ? model.components[owner].links : model.roots;
  const link = links[index];
  return { links, link, part: model.components[link.to], index };
}

export function tree(model) {
  const seen = new Set(), rows = [];
  function walk(links, owner, depth) {
    links.forEach((link, index) => {
      rows.push({ address: [owner, index], depth, link });
      if (seen.has(link.to)) return;
      seen.add(link.to);
      walk(model.components[link.to].links, link.to, depth + 1);
    });
  }
  walk(model.roots, "", 0);
  return rows;
}

function prune(model) {
  const reachable = new Set(tree(model).map(row => row.link.to));
  for (const key of Object.keys(model.components)) if (!reachable.has(key)) delete model.components[key];
}

export function extract(data, address) {
  const copy = structuredClone(data);
  const { link } = locate(copy.model, address);
  copy.model.roots = [{ to: link.to, at: 0 }];
  prune(copy.model);
  figure(copy);
  return copy;
}

// Copie profonde du sous-graphe avec renommage local des collisions, en
// conservant le partage interne et les pigments de la source.
function graft(target, source, link) {
  const names = new Map(), roles = new Map();
  function free(table) {
    let n = 1;
    while (Object.hasOwn(table, "c" + n)) n++;
    return "c" + n;
  }
  function copy(key) {
    if (names.has(key)) return names.get(key);
    const id = free(target.components);
    names.set(key, id);
    const part = target.components[id] = structuredClone(source.components[key]);
    const colors = target.palette.roles, role = part.role;
    if (JSON.stringify(colors[role]) !== JSON.stringify(source.palette.roles[role])) {
      if (!roles.has(role)) roles.set(role, free(colors));
      part.role = roles.get(role);
      colors[part.role] = [...source.palette.roles[role]];
    }
    for (const child of part.links) child.to = copy(child.to);
    return id;
  }
  return { ...structuredClone(link), to: copy(link.to) };
}

export function edit(data, address, operation, value) {
  const next = structuredClone(data), { model } = next;
  const { link, links, index, part } = locate(model, address);
  let selected = address;
  if (typeof operation === "function") operation(model, link, part, next);
  else if (operation === "duplicate") {
    links.splice(index + 1, 0, graft(model, model, link));
    selected = [address[0], index + 1];
  } else if (operation === "remove") {
    links.splice(index, 1);
    prune(model);
    selected = ["", 0];
  } else if (operation === "group") {
    check(links[index + 1], "Choisir un lien suivi d’un autre lien à grouper.");
    part.links.push(links.splice(index + 1, 1)[0]);
  } else if (operation === "insert") {
    part.links.push({ ...graft(model, value.model, value.model.roots[0]), at: .75 });
    selected = [link.to, part.links.length - 1];
  } else {
    const to = index + (operation === "up" ? -1 : 1);
    check(links[to], "Limite du groupe atteinte.");
    links.splice(to, 0, links.splice(index, 1)[0]);
    selected = [address[0], to];
  }
  figure(next);
  return { data: next, address: selected };
}

export function descendants(parents, direction, seed, amplitude) {
  check(parents.length && parents.length <= limits.batch, "Sélectionner un à six parents.");
  return Array.from({ length: direction === "individual" ? limits.batch : parents.length }, (_, i) => {
    const next = structuredClone(parents[i % parents.length]);
    const { model } = next;
    if (direction === "individual") Object.assign(next, { seed: (seed + i) >>> 0, amplitude });
    else if (direction === "branch") {
      const row = tree(model).find(({ link }) => !model.components[link.to].links.length);
      const { links, link } = locate(model, row.address);
      links.push({ ...link, angle: ((link.angle ?? 0) + 37) % 360, scale: .8 });
      model.branches = (model.branches ?? 0) + 1;
    } else next.model = derive(model, direction);
    figure(next);
    return next;
  });
}

// Instantanés légers sans Canvas, géométrie ni état de partie.
export function history(initial) {
  let current = initial;
  const past = [], future = [];
  return {
    get value() { return current; },
    set(next) {
      if (past.length === 24) past.shift();
      past.push(current);
      current = next;
      future.length = 0;
    },
    undo() { if (past.length) { future.push(current); current = past.pop(); } },
    redo() { if (future.length) { past.push(current); current = future.pop(); } },
    get previous() { return past.length; },
    get following() { return future.length; },
  };
}
