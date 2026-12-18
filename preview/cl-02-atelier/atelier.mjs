import { families, requireValid as check, seedValid } from "../cl-02-morphologie/contract.mjs";
import { profiles } from "../cl-02-morphologie/profiles.mjs";
import { define, places } from "../cl-02-compositions/contract.mjs";
import { $, el, row, button, input, select, fold, guard, say, fail } from "./ui.mjs";
import { edit, explore, descendants, history } from "./model.mjs";
import { drawing, common, paintModel, landscape, frame, position } from "./drawing.mjs";
import { lighting } from "./light.mjs";
import { inspector, info } from "./inspector.mjs";
import { types, draft, openLibrary, read, commit, serialize, parse } from "./library.mjs";
import { scene, place, group, groupView } from "./place.mjs";
import { settings, groupSettings, title } from "./composition.mjs";

const spaces = ["Modèle", "Variations", "Composition", "Bibliothèque"];
const labels = table => Object.fromEntries(Object.entries(table).map(([k,v]) => [k,v.label]));
const panel = $("aside"), bar = $("#bar"), tools = $("#tools"), surface = $("#surface"), caption = $("#caption");
const trial = new URLSearchParams(location.search).has("essai");
const root = ["", 0], lots = [], selected = new Set(), checked = new Set();
const unique = () => Math.floor(Math.random() * 2 ** 32);
let tab = 1, family = "tree", seed = 310, amplitude = .65, hour = 12;
let active, lot, compare = false, mode = "isolated", gesture = "select", overlay = "";
let db, library = { catalog:new Map(), available:[] }, writing = false;
let page = 0, filter = "", category = "", search = "", focused = null, isolate = false;
let epoch = 0, sceneMode = "place";
const works = { place:history({ data:place(), name:"Forêt dense 310" }) };
const buffers = { place:place() }, cameras = [{ x:0,y:0,z:1 }, null, { x:0,y:0,z:1 }];
// Un seul plan détaillé hors vignettes. L’historique garde les recettes.
let scenes = new WeakMap();
const thumbnails = new Map();
const work = () => works[sceneMode];

const catalog = () => library.catalog;
const children = () => [...selected].map(item => item.value.data);
const itemName = ({ model, seed, amplitude }) => model.label + " " + model.seed + model.path + (model.branches ? " · ramifié ×" + model.branches : "") + (amplitude ? " · " + seed : "");
function specimen(data, source) {
  return history({ data, address:root, type:source?.type ?? (data.amplitude ? "variation" : "model"),
    name:source?.name ?? itemName(data), source });
}
function newLot(batch) {
  // Les parents restent accessibles. Les sélections épinglées ne sont jamais
  // supprimées lors de la rotation des trois lots.
  const next = batch.map(data => specimen(data));
  next.forEach(item => drawing(item.value.data));
  lots.unshift(next);
  if (lots.length > 3) lots.pop();
  lot = next;
  active = next[0];
  compare = false;
}
newLot(explore(family, seed));

function go(index) {
  tab = index;
  render(true);
}
function selectItem(item, open = false) {
  active = item;
  if (open) go(0);
  else render();
}
function generate(next) {
  check(seedValid(next), "Graine entière entre 0 et 4 294 967 295.");
  newLot(explore(family, next));
  seed = next;
  go(1);
  say("Six modèles · toucher une vignette pour l’activer, le cercle pour la retenir.");
}
function derive(direction) {
  const sources = selected.size && tab === 1 ? children() : [active.value.data];
  const next = direction === "individual" ? unique() : seed;
  newLot(descendants(sources, direction, next, amplitude));
  if (direction === "individual") {
    seed = next;
    for (const item of lot) item.value.type = "variation";
  }
  selected.clear();
  go(1);
  say("Parents conservés dans le lot précédent. Cocher les descendants à poursuivre.");
}

async function store(changes) {
  check(db, "Stockage local indisponible.");
  check(!writing, "Écriture en cours.");
  writing = true;
  say("Vérification et écriture…");
  try {
    library = await commit(db, library, changes, frame);
    checked.clear();
    page = 0;
    say("Bibliothèque · écriture confirmée sur cet appareil.");
  } finally { writing = false; }
  render();
}
async function save(items, version = false) {
  const snapshots = items.map(i => i.value);
  const add = snapshots.map(v => draft(v.type ?? sceneMode, v.name, v.data, version ? v.source : null));
  await store({ add });
  snapshots.forEach((v, i) => { v.source = add[i]; });
  if (tab === 1) { selected.clear(); compare = false; if (!lot.includes(active)) active = lot[0]; }
  search = filter = category = "";
  isolate = false;
  focused = add[0].key;
  say(add.length + " brouillon(s) enregistré(s) · " + title(add[0]));
  render();
}

function historyButtons(target) {
  const actions = ["Annuler","Rétablir"].map((label, i) => {
    const b = button(label, () => {
      if (i) target.redo(); else target.undo();
      if (tab === 2) buffers[sceneMode] = structuredClone(target.value.data);
      render();
      say("Historique local · bibliothèque inchangée.");
    });
    b.disabled = !(i ? target.following : target.previous);
    return b;
  });
  return row(...actions);
}
function naming(item) {
  const v = item.value;
  panel.append(input("Nom de travail", v.name, name => { v.name = name; }, "text"));
  if (tab === 0) panel.append(button("Dupliquer le modèle", () => {
    const copy = specimen(structuredClone(v.data));
    copy.value.name = v.name + " · copie";
    copy.value.type = v.type;
    lots.unshift([copy]);
    if (lots.length > 3) lots.pop();
    lot = lots[0];
    compare = false;
    selectItem(copy, true);
  }));
  if (v.source) panel.append(button("Brouillon v" + (v.source.version+1) + " de " + title(v.source), () => save([item], true)));
}
function modify(action, value) {
  const v = active.value;
  active.set({ ...v, ...edit(v.data, v.address, action, value) });
  render();
  say("Retouche locale · conserver pour retrouver après fermeture.");
}
function choose(address) {
  active.value.address = address;
  gesture = "select";
  render();
  const b = $(".tree [aria-pressed=true]");
  if (b) b.parentElement.scrollTop = b.offsetTop - b.parentElement.offsetTop - 48;
}

function viewOf(data, type) {
  if (!scenes.has(data)) {
    const view = type === "place" ? scene(data, catalog()) : groupView(data, catalog());
    scenes = new WeakMap([[data, view]]);
  }
  return scenes.get(data);
}
function context(data) {
  if (!scenes.has(data)) {
    const temp = new Map([["focus", { type:"model", data }]]);
    const base = define("forest", 310, { width:10, height:8, density:80 });
    scenes = new WeakMap([[data, scene(place(base), temp, group(["focus"]))]]);
  }
  return scenes.get(data);
}
function applyScene(data, type = sceneMode, source) {
  const copy = structuredClone(data);
  viewOf(copy, type);
  const label = type === "place" ? places[data.base.kind].name + " " + data.base.seed : "Groupe " + data.members.length;
  const previous = works[type]?.value;
  const auto = previous?.data.base && places[previous.data.base.kind].name + " " + previous.data.base.seed;
  const customName = previous?.name !== auto && source !== null ? previous?.name : null;
  const v = { type, data:copy, name:source?.name ?? customName ?? label,
    source:source === null ? null : source ?? previous?.source };
  if (works[type]) works[type].set(v);
  else works[type] = history(v);
  sceneMode = type;
  buffers[type] = structuredClone(data);
  go(2);
  say("Composition contrôlée · " + label);
}
function composition() {
  const item = work(), v = item.value, buffer = buffers[sceneMode], view = viewOf(v.data, sceneMode);
  if (works.group) for (const t of ["group","place"]) bar.append(button(types[t], () => { sceneMode = t; render(true); }, sceneMode === t));
  if (sceneMode === "place") {
    const b = buffer.base;
    bar.append(select("Lieu", { forest:"Forêt", clearing:"Clairière", edge:"Lisière" }, b.kind, kind => {
      const base = define(kind, b.seed, { ...b.params, conifers:places[kind].conifers });
      applyScene({ ...buffer, base, opening:null });
    }), input("Graine", b.seed, n => { b.seed = n; }),
    button("Variante +1", () => applyScene({ ...buffer, base:define(b.kind, (b.seed+1) >>> 0, b.params) })));
    for (const [k,label] of [["path","Passage"],["group","Groupe"]]) tools.append(button(label, () => {
      overlay = overlay === k ? "" : k; render();
    }, overlay === k));
    const { facts:f, plan } = view;
    caption.textContent = places[plan.definition.kind].name + " " + plan.definition.seed + " · " + f.trees + " arbres · " +
      f.passable + "/" + f.area + " cases praticables · " + Math.round(100*f.coverage) + " % couverts";
    if (f.relaxed || plan.omitted.length) panel.append(el("p", "Attention · " + f.relaxed + " écarts resserrés · " +
      plan.omitted.length + " compléments facultatifs omis.", "warn"));
  } else caption.textContent = view.items.length + " membres · implantation locale d’essai";
  bar.append(button("Conserver " + (sceneMode === "place" ? "le lieu" : "le groupe"), () => save([item]), null, true));
  panel.append(historyButtons(item));
  naming(item);
  if (sceneMode === "place") settings(panel, buffer, view, catalog(), data => applyScene(data), () => {
    buffers.place = structuredClone(v.data); render();
  });
  else groupSettings(panel, buffer, catalog(), data => applyScene(data));
  stage(null, view);
}
function exploration() {
  bar.append(select("Famille", { ...labels(families), ...labels(profiles) }, family, k => { family = k; }),
    input("Graine", seed, n => { seed = n; }), button("Générer", () => generate(seed)), button("Nouveau lot", () => generate(unique())),
    button(tab === 1 && selected.size ? "Conserver (" + selected.size + ")" : "Conserver", () =>
      save(tab === 1 && selected.size ? [...selected] : [active]), null, true));
  const { data } = active.value;
  panel.append(el("h2", active.value.name));
  if (data.model.path.includes("x") || !data.model.rules.support || !data.model.rules.direction)
    panel.append(el("p", "Attention · cohérence naturelle réduite. Appréciation humaine requise.", "warn"));
  if (tab === 0) {
    panel.append(historyButtons(active));
    naming(active);
    inspector(panel, active, { modify, choose, savePart:(data,name) => store({ add:[draft("component",name,data)] }) });
    for (const [k,label] of [["isolated","Isolé"],["world","Monde"],["context","Contexte"]]) {
      tools.append(button(label, () => {
        if (k === "context") context(data);
        mode = k; cameras[0] = { x:0,y:0,z:1 }; render();
      }, mode === k));
    }
    caption.textContent = mode === "world" ? "Grille · une case par carreau" : mode === "context" ?
      "Élément cerclé · aperçu local L02" : "Toucher une forme ou son attache dans la hiérarchie.";
    let view;
    if (mode === "context") {
      try { view = context(data); }
      catch (e) { mode = "isolated"; fail(e); return render(); }
    }
    stage(data, view);
    return;
  }
  const picked = selected.size;
  tools.append(el("b", "Échelle commune"), select("", Object.fromEntries(lots.map((_,i) => [i,"Lot " + (lots.length-i)])),
    lots.indexOf(lot), i => { lot = lots[i]; compare = false; active = lot[0]; render(); }),
    button("Comparer · " + picked, () => {
      check(picked, "Cocher des vignettes à comparer.");
      compare = !compare;
      if (compare) active = [...selected][0];
      else active = lot[0];
      render();
    }, compare),
    button(picked ? "Décocher" : "Tout cocher", () => {
      if (picked) { selected.clear(); compare = false; if (!lot.includes(active)) active = lot[0]; } else lot.forEach(i => selected.add(i));
      render();
    }));
  const list = compare ? [...selected] : lot;
  gallery(list, false);
  caption.textContent = "Origine " + drawing(data).individual.id + " · " + data.model.palette.label;
  panel.append(button("Isoler et ajuster", () => go(0), null, true),
    el("h3", picked ? "Décliner la sélection · " + picked : "Décliner la forme active"),
    row(...[["h","Élancer"],["w","Étaler"],["d","Densifier"],["branch","Ramifier"]].map(([d,n]) => button(n, () => derive(d)))),
    button("Changer de palette", () => derive("c")),
    el("h3","Même modèle · six individus"),
    select("Amplitude", { 0:"Nulle", .35:"Douce", .65:"Moyenne", 1:"Entière" }, amplitude, v => { amplitude = +v; }),
    button("Varier les individus", () => derive("individual")), info(data),
    fold("Exploration avancée", el("p","L’excentricité peut réduire la crédibilité naturelle."),
      button("Excentrique", () => derive("x"))));
}

function openRow(r) {
  if (r.data.model) {
    mode = "isolated";
    const next = specimen(structuredClone(r.data), r);
    drawing(next.value.data);
    lots.unshift([next]);
    if (lots.length > 3) lots.pop();
    lot = lots[0];
    compare = false;
    selectItem(next, true);
  } else applyScene(r.data, r.type, r);
}
function download(text) {
  const link = el("a");
  link.href = URL.createObjectURL(new Blob([text], { type:"application/json" }));
  link.download = "microcosme-atelier.json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
function collection() {
  const rows = [...catalog().values()].reverse();
  const matches = rows.filter(r => (!filter || r.family === filter) &&
    (!category || r.type === category || r.status === category || category === "available" && library.available.includes(r.key)) &&
    (r.name + " " + r.key + " " + (r.data.model?.id ?? "")).toLowerCase().includes(search.toLowerCase()));
  const reset = () => { page = 0; isolate = false; focused = null; render(); };
  const lookup = input("Chercher", search, s => { search = s; reset(); }, "search");
  bar.append(lookup, select("Famille", { "":"Toutes", ...labels(families) }, filter, k => { filter = k; reset(); }),
    select("Filtrer", { "":"Tout", ...types, draft:"Brouillons", valid:"Validés", available:"Disponibles" }, category,
      k => { category = k; reset(); }), button("Actualiser", load));
  const size = Math.ceil(matches.length/6);
  page = Math.min(page, Math.max(0, size-1));
  const visible = matches.slice(page*6,page*6+6);
  const r = catalog().get(focused) ?? visible[0];
  focused = r?.key;
  const keys = checked.size ? [...checked] : r ? [r.key] : [];
  tools.append(el("b", (trial ? "Essai · " : "") + matches.length + " productions"));
  if (isolate && r) {
    tools.append(button("Retour", () => { isolate = false; render(); }));
    const canvas = el("canvas");
    surface.className = "stage";
    surface.append(canvas);
    preview(canvas, r, epoch).catch(fail);
  } else {
    if (page) tools.append(button("Précédent", () => { page--; focused = null; render(); }));
    if (size) tools.append(el("span", (page+1) + " / " + size));
    if (page+1 < size) tools.append(button("Suivant", () => { page++; focused = null; render(); }));
    if (visible.length) gallery(visible, true);
    else surface.append(el("h2", rows.length ? "Aucune correspondance" : "Conservez vos premières variations ici."));
  }
  caption.textContent = checked.size + " cochée(s) · sans coche, les actions concernent la fiche active.";
  if (r) {
    panel.append(el("h2",title(r)),el("p",types[r.type] + " · " + (r.status === "valid" ? "Validé" : "Brouillon") +
      (library.available.includes(r.key) ? " · disponible" : "")),
      row(button("Agrandir", () => { isolate = true; render(); }), button("Ouvrir", () => openRow(r), null, true)));
    if (r.type === "component") panel.append(button("Insérer sous le lien actif", () => {
      modify("insert", r.data); go(0);
    }));
    const versions = rows.filter(v => v.id === r.id);
    const jump = key => { focused = key; isolate = true; render(); };
    panel.append(fold("Versions et dépendances", el("p",r.key),
      ...versions.map(v => button(title(v), () => jump(v.key), v === r)),
      ...r.refs.map(key => button("↳ " + title(catalog().get(key)), () => jump(key)))));
    if (r.data.model) panel.append(info(r.data));
    panel.append(el("h3", checked.size ? "Sélection · " + checked.size : "Fiche active"));
    if (checked.size) panel.append(button("Décocher tout", () => { checked.clear(); render(); }));
    panel.append(button("Créer un groupe", () => {
      applyScene(group(keys), "group", null);
    }));
    if (r.type === "group") panel.append(button("Employer dans le lieu", () => {
      applyScene({ ...buffers.place, group:r.key }, "place");
    }));
    panel.append(button("Valider explicitement", () => store({ validate:keys })),
      button("Rendre disponible", () => store({ enable:keys })),
      button("Retirer de la sélection disponible", () => store({ disable:keys })),
      button("Exporter avec dépendances", async () => download(await serialize(catalog(), keys))));
  }
  const file = el("input");
  file.type = "file";
  file.accept = ".json,application/json";
  file.onchange = guard(async () => {
    const selectedFile = file.files[0];
    file.value = "";
    if (!selectedFile) return;
    say("Lecture et contrôle du fichier…");
    const add = await parse(await selectedFile.text(), frame);
    await store({ add });
    focused = add[0].key;
    render();
  });
  const label = el("label","Importer un fichier","file");
  label.append(file);
  const test = el("a",trial ? "Revenir à la bibliothèque principale" : "Ouvrir la bibliothèque d’essai");
  test.href = trial ? "./" : "?essai";
  test.target = "_blank";
  test.rel = "noopener";
  panel.append(label,el("p","Stockage local à cette édition. Exporter avant tout changement d’édition."),test);
}

async function preview(canvas, r, token) {
  if (r.data.model) {
    canvas.width = isolate ? 960 : 420;
    canvas.height = isolate ? 720 : 320;
    await paintModel(canvas, r.data, hour, common([r.data],canvas.width,canvas.height), null, false, () => token === epoch);
  } else {
    // Ne pas retenir les plans du catalogue au-delà des vignettes visibles.
    const view = r.type === "place" ? scene(r.data,catalog()) : groupView(r.data,catalog());
    await landscape(canvas,view,hour,"",() => token === epoch);
  }
}
function gallery(list, saved) {
  surface.className = "grid";
  const token = epoch, picks = saved ? checked : selected;
  const scale = saved ? null : common(list.map(i => i.value.data), 420, 320);
  const jobs = [];
  const visible = new Set(list.map(e => saved ? e.data : e.value.data));
  for (const data of thumbnails.keys()) if (!visible.has(data)) thumbnails.delete(data);
  for (const entry of list) {
    const key = saved ? entry.key : entry;
    const chosen = picks.has(key), main = saved ? focused === key : active === entry;
    const card = el("article","","card" + (chosen ? " chosen" : "") + (main ? " active" : ""));
    const select = button(chosen ? "✓" : "○", () => {
      if (chosen) picks.delete(key);
      else {
        check(saved || picks.size < 6, "Six modèles simultanés. Conserver ou décocher avant de poursuivre.");
        picks.add(key);
      }
      if (!saved && compare && chosen) {
        compare = !!picks.size;
        active = compare ? [...picks][0] : lot[0];
      }
      render();
    },chosen);
    select.className = "pick";
    const name = saved ? title(entry) : entry.value.name;
    select.setAttribute("aria-label","Choisir " + name);
    const thumb = button("", () => {
      if (saved) { focused = key; render(); } else selectItem(entry);
    });
    thumb.className = "thumb";
    const data = saved ? entry.data : entry.value.data;
    const cached = thumbnails.get(data);
    const reuse = cached && cached.scale === scale && cached.hour === hour;
    const canvas = reuse ? cached.canvas : el("canvas"), label = el("span",name);
    const sub = saved ? types[entry.type] + " · " + (entry.status === "valid" ? "Validé" : "Brouillon") :
      data.model.palette.label + " · " + drawing(data).individual.objective.world.height.toFixed(2) + " cases";
    label.append(el("small",sub));
    thumb.append(canvas,label);
    card.append(thumb,select);
    surface.append(card);
    if (reuse) continue;
    jobs.push(async () => {
      if (saved) await preview(canvas,entry,token);
      else {
        canvas.width = 420; canvas.height = 320;
        await paintModel(canvas,data,hour,scale,null,false,() => token === epoch);
      }
      if (token === epoch) thumbnails.set(data, { canvas, scale, hour });
    });
  }
  (async () => {
    for (const job of jobs) {
      await frame();
      if (token !== epoch) return;
      await job();
    }
    if (epoch === token) surface.dataset.ready = "yes";
  })().catch(fail);
}
function stage(data, view) {
  surface.className = "stage";
  const canvas = el("canvas"), camera = cameras[tab], token = epoch;
  surface.append(canvas);
  let map;
  const update = () => { canvas.style.transform = "translate(" + camera.x + "px," + camera.y + "px) scale(" + camera.z + ")"; };
  const zoom = factor => { camera.z = Math.min(6, Math.max(.25, camera.z * factor)); update(); };
  if (!view) {
    canvas.width = 1000; canvas.height = 740;
    paintModel(canvas,data,hour,mode === "world" ? 128 : common([data],1000,740),
      gesture === "select" || gesture === "move" ? active.value.address : null, mode === "world", () => token === epoch)
      .then(result => {
        if (token !== epoch) return;
        map = result;
        surface.dataset.ready = "yes";
      }).catch(fail);
    for (const [k,label] of [["select","Choisir"],["move","Ajuster"]]) tools.append(button(label, () => {
      gesture = k; render();
    },gesture === k));
  } else {
    landscape(canvas, view, hour, tab === 0 ? "group" : sceneMode === "place" ? overlay : "", () => token === epoch)
      .then(() => { if (token === epoch) surface.dataset.ready = "yes"; }).catch(fail);
  }
  tools.append(button("Vue", () => { gesture = "pan"; render(); }, !!view || gesture === "pan"),
    button("−", () => zoom(1/1.23)), button("+", () => zoom(1.23)),
    button("Cadrer", () => { Object.assign(camera,{ x:0,y:0,z:1 }); update(); }));
  update();
  let start;
  canvas.onpointerdown = e => {
    if (!e.isPrimary) return;
    if (e.isTrusted) canvas.setPointerCapture(e.pointerId);
    start = { x:e.clientX, y:e.clientY, point:position(canvas,e), camera:{ ...camera } };
  };
  canvas.onpointermove = e => {
    if (start && e.isPrimary && (view || gesture === "pan")) {
      camera.x = start.camera.x + e.clientX - start.x;
      camera.y = start.camera.y + e.clientY - start.y;
      update();
    }
  };
  canvas.onpointercancel = () => { start = null; };
  canvas.onpointerup = guard(e => {
    if (!e.isPrimary || !start) return;
    const { point } = start;
    start = null;
    if (view || gesture === "pan") return;
    const [x,y] = position(canvas,e);
    check(map, "Dessin en préparation.");
    if (gesture === "select") {
      const address = map.hit(x,y);
      if (address) choose(address);
    } else {
      const [dx,dy] = map.offset(active.value.address, point, x-point[0], y-point[1]);
      modify((m,l) => {
        l.x = (l.x ?? 0) + dx;
        l.y = (l.y ?? 0) + dy;
      });
    }
  });
}
function render(reset = false) {
  epoch++;
  const scroll = reset ? 0 : panel.scrollTop;
  const open = reset ? [] : [...panel.querySelectorAll("details[open]")].map(d => d.firstChild.textContent);
  const treeScroll = $(".tree")?.scrollTop ?? 0;
  panel.replaceChildren();
  bar.replaceChildren();
  tools.replaceChildren();
  surface.replaceChildren();
  surface.className = "";
  surface.dataset.ready = "no";
  caption.textContent = "";
  $("nav").replaceChildren(...spaces.map((name,i) => button(name, () => go(i), tab === i)));
  $("#hour").value = hour;
  const l = lighting(hour);
  $("#time").textContent = Math.floor(hour) + " h " + String(hour%1*60).padStart(2,"0") + " · " + l.phase;
  if (tab === 2) composition();
  else if (tab === 3) collection();
  else exploration();
  if (surface.className === "stage" && tab !== 3) {
    const compass = el("span","O   ·   N   ·   E","compass");
    if (l.sun) {
      const sun = el("i");
      sun.style.left = 47 + 44*l.sun.x + "%";
      sun.style.top = -4 - 11*l.sun.elevation + "px";
      compass.append(sun);
    }
    surface.append(compass);
  }
  for (const d of panel.querySelectorAll("details")) d.open = open.includes(d.firstChild.textContent);
  panel.scrollTop = scroll;
  if ($(".tree")) $(".tree").scrollTop = treeScroll;
}
async function load() {
  try {
    db ??= await openLibrary(trial);
    library = await read(db);
    if (tab === 3) render();
    say(trial ? "Essai isolé · bibliothèque distincte." : "Touchez une vignette pour l’activer et le cercle pour la retenir.");
  } catch (e) { say("Stockage indisponible · " + e.message,true); }
}
$("#panel").onclick = e => {
  panel.hidden = !panel.hidden;
  e.currentTarget.setAttribute("aria-expanded",!panel.hidden);
};
$("#hour").oninput = e => {
  hour = +e.target.value;
  $("#time").textContent = Math.floor(hour) + " h " + String(hour%1*60).padStart(2,"0");
};
$("#hour").onchange = () => render();
for (const b of document.querySelectorAll("[data-hour]")) b.onclick = () => { hour = +b.dataset.hour; render(); };
render();
load();
