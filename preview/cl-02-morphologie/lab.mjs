import { batch, derive, directions, replay } from "./generator.mjs";
import { families, limits, requireValid, seedValid } from "./contract.mjs";
import { realize } from "./geometry.mjs";
import { color, prepare, paint } from "./canvas.mjs";

const el = id => document.getElementById(id);
const pins = new Map(), selected = new Set();
const format = value => value.toLocaleString("fr-FR", { maximumFractionDigits: 3 });
const create = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
const view = (model, seed, amplitude) => ({ model, item: realize(model, seed, amplitude) });
const key = result => result.item.id;
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
let current, shown;
const drawings = new WeakMap();

for (const [k, family] of Object.entries(families)) el("family").add(new Option(family.label, k));
for (const [k, label] of Object.entries(directions)) el("direction").add(new Option(label, k));

function draw(canvas, result) {
  const { model, item } = result;
  const { xMin, yMin, width, height } = item.graphic.bounds;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const ctx = canvas.getContext("2d");
  const scale = Math.min(w * .85 / width, h * .81 / height);
  ctx.scale(ratio, ratio);
  ctx.fillStyle = "rgba(62,72,48,.09)";
  ctx.beginPath();
  ctx.ellipse(w / 2, h * .92, Math.min(w * .38, width * scale * .36), h * .027, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(w / 2 - (xMin + width / 2) * scale, h * .92 + yMin * scale);
  ctx.scale(scale, -scale);
  if (!drawings.has(item)) drawings.set(item, prepare(model, item));
  paint(ctx, drawings.get(item), item);
}

// Un tracé par image pour ne pas bloquer les gestes sur un lot dense.
const pending = new Set();
function drawNext() {
  const canvas = pending.values().next().value;
  pending.delete(canvas);
  if (canvas.isConnected && canvas.clientWidth) {
    try { draw(canvas, canvas.result); }
    catch (error) { el("error").textContent = error.message; }
  }
  if (pending.size) requestAnimationFrame(drawNext);
}
const observer = new ResizeObserver(entries => {
  if (entries.length && !pending.size) requestAnimationFrame(drawNext);
  for (const { target } of entries) pending.add(target);
});
function track(canvas, result) {
  canvas.result = result;
  observer.observe(canvas);
}
function facts(list, entries) {
  list.replaceChildren();
  for (const [title, value] of entries) list.append(create("dt", title), create("dd", value));
}

function refresh() {
  const { item, model } = current;
  const { objective: o, params, graphic } = item;
  for (const card of document.querySelectorAll(".card")) {
    card.classList.toggle("current", card.dataset.id === item.id);
    card.querySelector(".mark").setAttribute("aria-pressed", selected.has(card.dataset.id));
  }
  el("target").textContent = selected.size ? "Sélection · " + selected.size : "Forme observée";
  el("clear").hidden = !selected.size;
  el("compare").hidden = selected.size < 2;
  el("count").textContent = pins.size + " / 18";
  el("name").textContent = model.label;
  const colors = item.morphology.roles.map(role => {
    const swatch = document.createElement("i");
    swatch.style.backgroundColor = color(graphic.palette.roles[role], params);
    return swatch;
  });
  el("palette").replaceChildren(...colors, create("span", model.palette.label));
  facts(el("summary"), [
    ["Graine du modèle", model.seed], ["Individu", item.seed], ["Déclinaisons", model.path.length],
    ["Formes", item.metrics.cost], ["Niveaux", item.metrics.depth], ["Largeur (cases)", format(o.world.width)],
  ]);
}

function guarded(fn, alert = el("error")) {
  alert.textContent = "";
  try { fn(); }
  catch (error) {
    alert.textContent = error.message;
    alert.scrollIntoView({ block: "nearest" });
  }
}

function retain(result) {
  if (pins.has(key(result))) return;
  requireValid(pins.size < 18, "18 formes retenues. Retirez une forme avec × pour continuer.");
  pins.set(key(result), result);
  el("pins").prepend(card(result, true));
}

function card(result, saved) {
  const { model, item } = result;
  const box = document.createElement("div");
  box.className = "card";
  box.dataset.id = item.id;
  const focus = create("button", "");
  focus.className = "specimen";
  const canvas = document.createElement("canvas");
  track(canvas, result);
  const caption = create("div", "");
  caption.className = "caption";
  const label = model.label + " " + item.id;
  const suffix = model.path.length ? " · " + model.path.toUpperCase() : "";
  caption.append(create("b", model.label), create("span", (item.seed ? "i " + item.seed : model.seed) + suffix));
  focus.setAttribute("aria-label", "Observer " + label);
  focus.append(canvas, caption);
  focus.onclick = () => {
    if (key(current) === item.id) return inspect();
    current = result;
    refresh();
  };
  const mark = create("button", "");
  mark.className = "mark";
  mark.setAttribute("aria-label", "Sélectionner " + label);
  mark.onclick = () => guarded(() => {
    if (selected.has(item.id)) selected.delete(item.id);
    else {
      requireValid(selected.size < limits.batch, "Sélection limitée à six formes. Désélectionnez une forme pour continuer.");
      retain(result);
      selected.add(item.id);
      current = result;
    }
    refresh();
  });
  box.append(focus, mark);
  if (saved) {
    const remove = create("button", "×");
    remove.className = "remove";
    remove.setAttribute("aria-label", "Retirer " + label);
    remove.onclick = () => {
      selected.delete(item.id);
      pins.delete(item.id);
      observer.unobserve(canvas);
      box.remove();
      if (current === result) current = shown[0];
      refresh();
    };
    box.append(remove);
  }
  return box;
}

function display(results, title, status = "", keepSelection = false) {
  for (const canvas of el("grid").querySelectorAll("canvas")) observer.unobserve(canvas);
  shown = results;
  current = results[0];
  if (!keepSelection) selected.clear();
  el("grid").replaceChildren(...results.map(result => card(result, false)));
  el("title").textContent = title;
  el("status").textContent = status;
  refresh();
}
function generate() {
  guarded(() => {
    const family = el("family").value, seed = el("seed").value;
    requireValid(/^\d+$/.test(seed) && seedValid(Number(seed)), "Graine entière attendue de 0 à 4 294 967 295.");
    display(batch(family, Number(seed)).map(model => view(model)), families[family].label + " · 6 modèles");
  });
}
el("generation").onsubmit = event => { event.preventDefault(); generate(); };
el("random").onclick = () => { el("seed").value = newSeed(); generate(); };
el("clear").onclick = () => { selected.clear(); refresh(); };
el("amplitude").oninput = () => { el("percent").value = el("amplitude").value + " %"; };

function targets() {
  return selected.size ? [...selected].map(id => pins.get(id)) : [current];
}
el("compare").onclick = () => display(targets(), "Comparaison", "Cadrage adapté à chaque forme.", true);
el("derive").onclick = () => guarded(() => {
  const code = el("direction").value;
  const children = targets().map(({ model, item }) => view(derive(model, code), item.seed, item.amplitude));
  if (!selected.size) retain(current);
  display(children, "Déclinaisons · " + directions[code], "Le premier résultat est actif. Cochez les résultats à poursuivre ensemble.");
});
el("vary").onclick = () => guarded(() => {
  const parents = targets(), seed = newSeed();
  const results = Array.from({ length: limits.batch }, (_, i) =>
    view(parents[i % parents.length].model, (seed + i) >>> 0, Number(el("amplitude").value) / 100));
  if (!selected.size) retain(current);
  display(results, "Variations · 6 individus");
});

function section(title, content) {
  const details = document.createElement("details");
  const pre = create("pre", JSON.stringify(content, null, 2));
  details.append(create("summary", title), pre);
  el("data").append(details);
}

function inspect() {
  const { model, item } = current;
  const { objective: o, graphic: { bounds } } = item;
  el("code").value = item.id;
  const list = document.createElement("dl");
  el("data").replaceChildren(create("h3", model.label), list);
  const dim = box => format(box.width) + " × " + format(box.height);
  facts(list, [
    ["Profil", model.profile], ["Modèle · individu", model.seed + " · " + item.seed],
    ["Palette", model.palette.label], ["Dessin (unités)", dim(bounds)], ["Monde (cases)", dim(o.world)],
    ["Emprise (diamètre)", format(o.footprint.diameter)], ["Couverture (portée)", format(o.coverage.span)],
    ["Praticable", o.passable ? "Oui" : "Non"], ["Accès", o.passable ? "Sur place" : "Depuis le voisinage"],
    ["Repère", o.landmark ? "Oui" : "Non"], ["Protection effective", format(o.protection)],
    ["Ressource", o.resource ? (o.resource.potable ? "Eau potable" : "Fruits comestibles") : "Aucune"],
    ["Capacité", o.resource?.capacity ?? "Sans objet"], ["Traitement", o.grouped ? "Couverture groupée" : "Individuel"],
  ]);
  if (model.path.includes("x")) el("data").append(create("p", "Forme excentrique · certaines règles naturelles sont désactivées."));
  if (model.path) el("data").append(create("p", [...model.path].map(k => directions[k]).join(" → ")));
  section("Structure et répétitions", { racines: model.roots, composants: model.components });
  section("Règles et paramètres", { règles: model.rules, transformation: model.transform, amplitude: item.amplitude,
    plages: model.parameters, valeurs: item.params, palette: model.palette });
  section("Caractéristiques et propriétés", { réalité: o, caractéristiques: item.characteristics, morphologie: item.morphology });
  section("Versions et contexte", { version: model.version, dépendances: model.dependencies, contexte: item.context, parent: model.parent });
  el("detail").showModal();
  track(el("large"), current);
}
el("inspect").onclick = inspect;
el("detail").onclose = () => observer.unobserve(el("large"));
el("code").onclick = event => event.target.select();
el("recover").onclick = () => { el("invalid").textContent = ""; el("lookup").showModal(); };
el("restore").onsubmit = event => {
  event.preventDefault();
  guarded(() => {
    const id = el("reference").value.trim();
    const [model, seed, amplitude, scale] = id.split("/");
    const result = view(replay(model), Number(seed), Number(amplitude));
    requireValid(scale === "1" && id === result.item.id, "Référence incomplète ou contexte incompatible.");
    display([result], "Forme retrouvée");
    el("lookup").close();
  }, el("invalid"));
};
generate();
