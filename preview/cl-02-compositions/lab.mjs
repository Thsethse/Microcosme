import { define, decode } from "./contract.mjs";
import { compose } from "./generator.mjs";
import { initialize, inspect } from "./properties.mjs";
import { paintPlace, prepareScene } from "./canvas.mjs";

const el = id => document.getElementById(id);
const buttons = [...document.querySelectorAll("button")];
const kinds = [...document.querySelectorAll("[data-kind]")];
const percent = n => n === null ? "—" : Math.round(n * 100) + " %";
const number = n => n.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
const title = view => view.plan.definition.rules.name + " · Graine " + view.plan.definition.seed;
const groupName = def => def.params.group === "berries" ? "Baies et fleurs" : "Rocaille et baies";
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
let plan, state, view, overlay = "", busy = false;

function table(rows) {
  const result = document.createElement("table");
  for (const row of rows) {
    const tr = result.insertRow();
    row.forEach((value, i) => {
      const cell = document.createElement(i ? "td" : "th");
      cell.textContent = value;
      tr.append(cell);
    });
  }
  return result;
}

function showOverlay(value) {
  overlay = value;
  el("path").setAttribute("aria-pressed", overlay === "path");
  el("groupView").setAttribute("aria-pressed", overlay === "group");
  paintPlace(el("scene"), view, overlay);
  el("legend").textContent = overlay === "path" ?
    "Points verts sur les cases du passage continu, cases sombres bloquées. Tout le sol clair est relié." :
    overlay === "group" ? groupName(plan.definition) + " · Les anneaux repèrent les membres du groupe partagé." :
    view.facts.features.length ? "Les anneaux repèrent les singularités accessibles." : "Passage naturel d’ouest en est.";
}

function display(message) {
  view = inspect(plan, state);
  const { facts: f, items } = view;
  const { params, ref, kind } = plan.definition;
  const removed = plan.items.length - items.length;
  showOverlay(overlay);
  el("caption").textContent = title(view) + " · " + f.trees + " arbres" + (removed ? " · État modifié" : "");
  el("summary").replaceChildren(...[
    [f.count, "Éléments"], [percent(f.canopy), "Couvert arboré"], [f.passable + " / " + f.area, "Cases praticables"],
    [f.stocks.water, "Portions d’eau"],
  ].map(([value, name]) => {
    const node = document.createElement("div"), strong = document.createElement("strong");
    strong.textContent = value;
    node.append(strong, name);
    return node;
  }));
  el("delta").textContent = removed ? removed + " retrait(s) · " + f.trees + " arbres restants" : "Composition initiale";
  el("status").textContent = message;
  const conifers = f.counts.fleche ?? 0;
  el("facts").replaceChildren(table([
    ["Fenêtre / étendue des ancrages", params.width + " × " + params.height + " / " + f.extent.join(" × ") + " cases"],
    ["Objectif / obtenus / présents", f.requested + " / " + plan.items.length + " / " + f.count],
    ["Densité réelle", number(f.density * 100) + " éléments pour 100 cases"],
    ["Part visée" + (kind === "edge" ? " à l’ouest" : ""), params.conifers + " % de conifères"],
    ["Conifères / feuillus", conifers + " / " + (f.trees - conifers) + " · " + percent(f.trees ? conifers / f.trees : null)],
    ["Écart minimal entre cases d’arbres", (f.spacing === null ? "—" : number(f.spacing)) + " · visé " + number(params.spacing / 10)],
    ["Ajustements initiaux", f.relaxed + " écarts resserrés · " + plan.attempts + " essai(s)"],
    ["Compléments non placés", plan.omitted.join(", ") || "Aucun"],
    ["Groupe partagé", groupName(plan.definition) + " · v1"],
    ["Couverture graphique estimée", percent(f.coverage) + " · tous éléments"],
    ["Occupation bloquante", (f.area - f.passable) + " cases · " + f.protection + " protection effective"],
    ["Passage", f.opening + " cases reliées · largeur minimale " + params.passage],
    ["Singularités", f.features.map(v => v.feature + " accessible").join(", ") || "Aucune"],
    ["Stocks actuels", f.stocks.food + " fruits · " + f.stocks.water + " portions d’eau"],
    ["Repos naturel J03", f.restRange.join(" ou ") + " énergie/h selon la case"],
  ]));
  el("transition").hidden = kind !== "edge";
  if (kind === "edge") {
    const heading = document.createElement("h2");
    heading.textContent = "De la forêt vers la clairière";
    el("transition").replaceChildren(heading, table([
      ["Ouest → est", "Densité¹", "Conifères²", "Couvert arboré"],
      ...f.local.map(b => [(b.left + 1) + "–" + b.right, number(100 * b.density), percent(b.conifers), percent(b.canopy)]),
    ]), "¹ Éléments pour 100 cases. ² Part des arbres. Mesures par colonnes, avec variations locales.");
  }
  el("code").value = ref;
  el("refs").textContent = "Morphologie L01 · " + items.filter(item => item.group)
    .map(item => item.model.label + " " + item.individual.id).join(" · ");
  el("scene").setAttribute("aria-label", el("caption").textContent + ". " + el("legend").textContent);
}

function outputs() {
  for (const id of ["density", "conifers"]) el(id + "Out").value = el(id).value + " %";
  el("spacingOut").value = number(el("spacing").value / 10) + " cases";
}

function sync(def) {
  el("seed").value = def.seed;
  for (const id of ["density", "conifers", "spacing", "group", "mode", "passage"]) el(id).value = def.params[id];
  el("rock").checked = def.params.rock;
  for (const btn of kinds) btn.setAttribute("aria-pressed", btn.dataset.kind === def.kind);
  el("weight").textContent = def.kind === "edge" ? "Conifères à l’ouest" : "Part de conifères";
  outputs();
}

function input(kind = plan?.definition.kind ?? "forest", next = false) {
  if (!el("settings").reportValidity()) return;
  const seed = +el("seed").value;
  const options = { density: +el("density").value, spacing: +el("spacing").value,
    mode: el("mode").value, group: el("group").value, passage: +el("passage").value, rock: el("rock").checked };
  if (kind === plan?.definition.kind) options.conifers = +el("conifers").value;
  return define(kind, next && seed <= 0xffffffff ? (seed + 1) >>> 0 : seed, options);
}

async function generate(build) {
  if (busy) return;
  busy = true;
  buttons.forEach(b => b.disabled = true);
  el("notice").hidden = true;
  el("status").textContent = "Génération en cours…";
  document.body.setAttribute("aria-busy", "true");
  try {
    await frame();
    const def = build();
    if (!def) { el("status").textContent = ""; return; }
    el("settings").inert = true;
    const candidate = compose(def);
    const fresh = initialize(candidate);
    await frame();
    await prepareScene(candidate.plan);
    await frame();
    plan = candidate.plan;
    state = fresh;
    sync(def);
    display("Lieu généré. La référence ci-dessous permet de le reproduire.");
    el("dialog").close();
  } catch (error) {
    const target = el(el("dialog").open ? "invalid" : "notice");
    target.hidden = false;
    target.textContent = "Incompatibilité · " + error.message;
    target.scrollIntoView({ block: "nearest" });
    el("status").textContent = plan ? "La composition précédente est conservée." : "";
  } finally {
    busy = false;
    el("settings").inert = false;
    buttons.forEach(b => b.disabled = !plan && !b.dataset.kind && ["path", "compare", "groupView", "read", "remove", "impossible"].includes(b.id));
    document.body.setAttribute("aria-busy", "false");
  }
}

for (const b of kinds) b.onclick = () => generate(() => input(b.dataset.kind));
el("settings").oninput = outputs;
el("settings").onsubmit = e => { e.preventDefault(); generate(() => input()); };
el("next").onclick = () => generate(() => input(undefined, true));
el("impossible").onclick = () => generate(() => {
  const { kind, seed, params } = plan.definition;
  return define(kind, seed, { ...params, passage: params.height + 1 });
});
for (const [id, mode] of [["path", "path"], ["groupView", "group"]])
  el(id).onclick = () => showOverlay(overlay === mode ? "" : mode);
el("compare").onclick = () => {
  const pin = el("pin");
  if (pin.hidden) {
    const copy = pin.querySelector("canvas");
    copy.width = el("scene").width;
    copy.height = el("scene").height;
    copy.getContext("2d").drawImage(el("scene"), 0, 0);
    pin.querySelector("figcaption").textContent = "Épinglé · " + el("caption").textContent + " · Couvert " + percent(view.facts.canopy);
  }
  pin.hidden = !pin.hidden;
  el("plates").classList.toggle("paired", !pin.hidden);
  el("compare").textContent = pin.hidden ? "Épingler pour comparer" : "Détacher la vue";
};
el("remove").onclick = () => {
  el("notice").hidden = true;
  const tree = view.items.find(i => i.individual.objective.type === "tree");
  if (!tree) { el("status").textContent = "Tous les arbres ont déjà été retirés."; return; }
  state.instances[tree.id].present = false;
  display(tree.model.label + " retiré, colonne " + (tree.x + 1) + ", ligne " + (tree.y + 1) + ". Une case libérée.");
};
el("read").onclick = () => {
  el("notice").hidden = true;
  display("État relu en mémoire. Les propriétés ont été recalculées.");
};
el("recover").onclick = () => {
  el("reference").value = el("code").value;
  el("invalid").textContent = "";
  el("dialog").showModal();
  el("reference").select();
};
el("cancel").onclick = () => el("dialog").close();
el("restore").onsubmit = e => {
  e.preventDefault();
  generate(() => {
    const def = decode(el("reference").value.trim());
    const { density, conifers, spacing, width, height, passage } = def.params;
    if (width !== 18 || height !== 11 || density < 75 || density > 140 || density % 5 ||
      conifers % 5 || spacing > 30 || passage > 3) throw new RangeError("Réglages hors de cette démonstration.");
    return def;
  });
};
generate(() => define("forest", 310));
