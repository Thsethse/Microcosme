import { renderResident } from "../../bio-yeux-01/resident.mjs";
import { mountAppearanceEditor } from "../mp04-dev/editor.mjs";
import { asResident, allReady, canValidate, emptyFounder, generatedName, manualAppearance, matters, platformState } from "./genesis.mjs";
import { families, generatedFounder, modes, undoGeneration } from "./modelage.mjs";

const $ = (id) => document.getElementById(id);
const states = { empty: "Vide", matter: "Matière", modelage: "Modelage", ready: "Prêt" };
const orbits = [[30, 39], [50, 34], [70, 39], [79, 61], [50, 74], [21, 61]];
const mood = { terre: "Terre", bois: "Bois", roche: "Roche" };
const heading = $("founder-title");
const panel = $("founder-panel");
const scene = $("sanctuary-scene");
const tabs = $("family-tabs");
const mode = $("generation-mode");
const editor = $("appearance-editor");
const preview = $("founder-preview");
const name = $("founder-name");

function button(text, action) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.onclick = action;
  return b;
}

export function founderPreview(appearance, id, representation = "portrait") {
  return renderResident(asResident(appearance, `modelage-${id}`), { representation });
}

export function sanctuaryView({ story, dirty, duration, ritual, skip, modelage }) {
  let index = null;
  let section = "overview";
  let family = "generation";
  let mountedFamily;
  let blocked = false;
  let activeRitual = false;
  let currentPreview;
  const images = orbits.map(() => ({ appearance: null }));
  const draft = () => story().founders[index] ?? emptyFounder;
  const message = (value) => { $("founder-message").textContent = value; };

  const platforms = orbits.map(([x, y], i) => {
    const b = button("", () => open(i));
    b.className = "platform";
    b.dataset.slot = i;
    b.style.left = x + "%";
    b.style.top = y + "%";
    const figure = document.createElement("span");
    figure.className = "platform-figure";
    const surface = document.createElement("span");
    surface.className = "platform-surface";
    const caption = document.createElement("span");
    caption.className = "platform-caption";
    b.append(surface, figure, caption);
    $("platforms").append(b);
    const light = document.createElement("i");
    light.style.setProperty("--x", x + "%");
    light.style.setProperty("--y", y + "%");
    $("ritual-lights").append(light);
    return { b, figure, caption };
  });

  function renderPlatforms() {
    const s = story();
    const count = s.founders.filter((founder) => founder?.ready).length;
    for (const [i, { b, figure, caption }] of platforms.entries()) {
      const current = s.founders[i];
      const state = platformState(current);
      b.dataset.state = state;
      b.dataset.matter = current?.matter ?? "";
      b.setAttribute("aria-label", `Plateforme ${i + 1} · ${states[state]}${current?.name ? " · " + current.name : ""}`);
      b.setAttribute("aria-pressed", String(i === index));
      b.disabled = blocked || activeRitual;
      caption.textContent = current?.name.trim() || (state === "empty" ? "" : states[state]);
      if (images[i].appearance !== (current?.appearance ?? null)) {
        images[i].appearance = current?.appearance ?? null;
        figure.innerHTML = current?.appearance ? founderPreview(current.appearance, i, "pawn") : "";
      }
    }
    $("ritual").style.setProperty("--progress", count / 6);
    $("ritual").disabled = blocked || activeRitual || !allReady(s);
    $("ritual").setAttribute("aria-label", allReady(s) ? "Commencer le rituel" : `Rituel · ${count} sur 6 prêts`);
  }

  function paintPreview(appearance, force = false) {
    if (!force && currentPreview === appearance) return;
    currentPreview = appearance;
    preview.hidden = !appearance;
    preview.innerHTML = appearance ? founderPreview(appearance, "aperçu", "pawn") : "";
  }

  function renderControls() {
    if (index === null) return;
    const f = draft();
    heading.textContent = section === "consult" && f.name.trim() ? f.name.trim() : `Fondateur ${index + 1}`;
    panel.hidden = false;
    $("matter-picker").hidden = section !== "matter";
    $("consultation").hidden = section !== "consult";
    $("modelage").hidden = section !== "edit";
    if (section === "edit") modelage?.refresh(story(), index, dirty, blocked);
    $("after-validation").hidden = section !== "consult" || !f.ready;
    $("next-founder").hidden = story().founders.every((slot) => slot?.ready);
    $("founder-actions").hidden = f === emptyFounder || section === "matter";
    $("consultation-matter").textContent = matters[f.matter] ?? "";
    $("generation").hidden = family !== "generation";
    $("generate-family").hidden = family === "generation" || !f.appearance;
    $("generate-family").textContent = family === "generation" ? "" : "Générer · " + families[family];
    $("undo-generation").hidden = !f.undo;
    $("validate-founder").disabled = blocked || !canValidate(f);
    $("generate").textContent = f.appearance ? "Régénérer l’apparence" : "Générer l’apparence";
    paintPreview(f.appearance);
    for (const tab of tabs.children) {
      tab.disabled = blocked || (tab.dataset.family !== "generation" && !f.appearance);
      tab.setAttribute("aria-pressed", String(tab.dataset.family === family));
    }
  }

  function setFounder(value, redrawEditor = false) {
    if (blocked || activeRitual || index === null) return false;
    story().founders[index] = value;
    dirty();
    renderPlatforms();
    renderControls();
    if (redrawEditor && section === "edit") mountEditor();
    return true;
  }

  function candidate(action) {
    const begin = performance.now();
    try {
      const f = action();
      if (f.appearance) paintPreview(f.appearance);
      if (setFounder(f, true)) message("");
      duration("modelageEtRendu", begin);
    } catch (error) {
      paintPreview(draft().appearance, true);
      message(error.message);
    }
  }

  function mountEditor() {
    const opened = new Set(mountedFamily === family ? [...editor.querySelectorAll("details[open]")].map(detailKey) : []);
    mountedFamily = family;
    if (family === "generation" || !draft().appearance) editor.replaceChildren();
    else {
      mountAppearanceEditor(editor, () => draft().appearance, (appearance, rebuild) => {
        const begin = performance.now();
        try {
          paintPreview(appearance);
          const f = { ...draft(), appearance, edited: true, ready: false };
          const changed = setFounder(f, rebuild);
          duration("retoucheEtRendu", begin);
          return changed;
        } catch (error) {
          paintPreview(draft().appearance, true);
          message(error.message);
          return false;
        }
      }, (body) => {
        const f = draft();
        if (f.appearance.biology.body === body) return true;
        candidate(() => ({ ...f, appearance: f.alternate ?? manualAppearance(body),
          alternate: f.appearance, ready: false, edited: true }));
        return draft().appearance.biology.body === body;
      }, message, {
        family,
        live(appearance) {
          try { paintPreview(appearance); }
          catch { paintPreview(draft().appearance, true); }
        },
      });
      for (const detail of editor.querySelectorAll("details")) detail.open = opened.has(detailKey(detail));
    }
  }

  function detailKey(detail) {
    const names = [];
    for (let group = detail; group && editor.contains(group); group = group.parentElement.closest("details")) {
      names.push(group.firstElementChild.textContent);
    }
    return names.join("/");
  }

  function overview() {
    index = null;
    section = "overview";
    panel.hidden = true;
    scene.classList.remove("focused");
    $("overview").hidden = true;
    $("sanctuary-hint").textContent = allReady(story()) ? "Ton peuple est prêt. Le centre attend ton geste." : "Donne forme à ton premier peuple.";
    editor.replaceChildren();
    preview.replaceChildren();
    currentPreview = undefined;
    renderPlatforms();
  }

  function open(slot) {
    if (blocked || activeRitual) return;
    index = slot;
    const f = draft();
    section = f.appearance ? "consult" : f.matter ? "edit" : "matter";
    family = "generation";
    const [x, y] = orbits[slot];
    scene.style.setProperty("--focus-x", (50 - x) * 1.12 + "%");
    scene.style.setProperty("--focus-y", (54 - y) * 1.12 + "%");
    scene.classList.add("focused");
    $("overview").hidden = false;
    $("sanctuary-hint").textContent = f.appearance ? "Une première forme attend la vie." : "Ton peuple prend forme.";
    name.value = f.name;
    mode.value = f.mode;
    message("");
    renderPlatforms();
    renderControls();
    mountEditor();
    heading.focus({ preventScroll: true });
    if (matchMedia("(max-width: 760px)").matches) panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  for (const [id, label] of Object.entries(modes)) mode.add(new Option(label, id));
  for (const [id, label] of Object.entries({ generation: "Génération", ...families })) {
    const tab = button(label, () => {
      family = id;
      renderControls();
      mountEditor();
    });
    tab.dataset.family = id;
    tabs.append(tab);
  }
  for (const [id, label] of Object.entries(mood)) {
    const item = button(label, () => {
      if (!setFounder({ ...draft(), matter: id })) return;
      section = "edit";
      renderControls();
      mountEditor();
      platforms[index].b.classList.remove("shaping");
      requestAnimationFrame(() => { if (index !== null) platforms[index].b.classList.add("shaping"); });
    });
    item.dataset.matter = id;
    $("matter-options").append(item);
  }

  $("overview").onclick = $("after-overview").onclick = overview;
  $("next-founder").onclick = () => {
    for (const predicate of [(f) => f === null, (f) => !f?.ready]) {
      const next = story().founders.findIndex(predicate);
      if (next >= 0) { open(next); return; }
    }
  };
  $("edit-founder").onclick = () => {
    section = "edit";
    renderControls();
    mountEditor();
  };
  $("change-matter").onclick = () => {
    section = "matter";
    renderControls();
  };
  $("restart-founder").onclick = () => {
    if (!confirm("Recommencer cette création ? Son modelage sera remplacé.")) return;
    modelage?.reset(story(), index);
    setFounder({ ...emptyFounder, matter: draft().matter, mode: draft().mode });
    open(index);
  };
  $("delete-founder").onclick = () => {
    if (!confirm("Effacer ce fondateur et libérer sa plateforme ?")) return;
    modelage?.reset(story(), index);
    setFounder(null);
    overview();
  };
  mode.onchange = () => setFounder({ ...draft(), mode: mode.value });
  $("generate").onclick = () => {
    const f = draft();
    if (f.appearance && (f.edited || f.ready) && !confirm("Remplacer l’apparence préparée ? Tu pourras annuler ce tirage.")) return;
    const begin = performance.now();
    candidate(() => generatedFounder(f));
    duration("procéduralEtRendu", begin);
  };
  $("generate-family").onclick = () => candidate(() => generatedFounder(draft(), family));
  $("undo-generation").onclick = () => candidate(() => {
    const f = undoGeneration(draft());
    return { ...f, ready: f.ready && canValidate(f) };
  });
  for (const body of ["h", "f"]) {
    $(`manual-${body}`).onclick = () => {
      const f = draft();
      if (f.appearance && !confirm("Remplacer l’apparence préparée par la base de référence ?")) return;
      const begin = performance.now();
      candidate(() => ({ ...f, appearance: manualAppearance(`adult-${body}`), alternate: null,
        ready: false, edited: true }));
      duration("manuelEtRendu", begin);
    };
  }
  name.oninput = () => setFounder({ ...draft(), name: name.value, ready: draft().ready && Boolean(name.value.trim()) });
  $("generate-name").onclick = () => {
    name.value = generatedName();
    setFounder({ ...draft(), name: name.value });
  };
  $("validate-founder").onclick = () => {
    if (!canValidate(draft())) return;
    setFounder({ ...draft(), name: draft().name.trim(), ready: true });
    section = "consult";
    renderControls();
  };
  $("ritual").onclick = ritual;
  $("skip-ritual").onclick = skip;

  return {
    message,
    refresh(busy, animating) {
      blocked = busy;
      activeRitual = animating;
      const visible = story().phase === "genesis" && (story().stage === "sanctuary" || animating);
      $("sanctuary").hidden = !visible;
      panel.hidden = !visible || index === null || animating;
      $("skip-ritual").hidden = !animating;
      scene.classList.toggle("ritual-active", animating);
      if (visible) {
        renderPlatforms();
        if (index !== null) renderControls();
        if (animating) panel.hidden = true;
      }
    },
    reset() {
      images.forEach((image) => { image.appearance = undefined; });
      if (story().phase === "genesis") overview();
      else { index = null; panel.hidden = true; editor.replaceChildren(); preview.replaceChildren(); }
    },
  };
}
