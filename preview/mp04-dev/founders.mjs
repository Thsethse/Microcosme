import { renderResident } from "../../bio-yeux-01/resident.mjs";
import { position, places } from "../mp03-dev/territory.mjs";
import {
  asResident, completeEmpty, emptyFounder, generatedAppearance, generatedName, getPlace,
  manualAppearance, matters, placeFacts, ready, usablePlace,
} from "./genesis.mjs";
import { mountAppearanceEditor } from "./editor.mjs";

const $ = (id) => document.getElementById(id);
const labels = {
  "champ-village": "Champ du village", "champ-rive": "Champ de la rive", "champ-sol-fertile": "Champ du sol fertile",
  "bois-mort": "Bois mort", "arbre-lisiere": "Arbre de la lisière",
};

function node(tag, label) {
  const element = document.createElement(tag);
  if (label) element.textContent = label;
  return element;
}

export function founderPreview(appearance, index, representation = "portrait") {
  return renderResident(asResident(appearance, `modelage-${index}`), { representation });
}

export function createFoundersView({ story, world, center, dirty, confirmBirth, duration }) {
  const locationButtons = [...document.querySelectorAll("[data-place]")];
  const edit = $("founder");
  const editor = $("appearance-editor");
  const heading = $("genesis-heading");
  const panel = $("genesis");
  const name = $("founder-name");
  const matter = $("matter");
  let stage;
  let index = null;
  let representation = "portrait";
  let busy;
  let canBirth;
  const message = (value) => { $("genesis-message").textContent = value; };
  const draft = () => story().founders[index] ?? emptyFounder;
  const write = (value) => {
    story().founders[index] = value;
    dirty();
  };

  function showFacts() {
    const id = story().place;
    const container = $("place-facts");
    container.replaceChildren();
    for (const button of locationButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.place === id));
      button.disabled = busy || !usablePlace(button.dataset.place);
    }
    $("to-founders").disabled = busy || !id;
    if (!id) return;
    const { x, y, resources, homes } = placeFacts(id, world());
    container.append(node("p", `Point de départ (${x}, ${y}) · Abri le plus proche (${homes[0].x}, ${homes[0].y})`));
    const list = node("ul");
    for (const { id, kind, stock, position } of resources) {
      const unit = kind === "field" ? "portions" : "unités";
      list.append(node("li", `${labels[id] ?? id} (${position.x}, ${position.y}) · ${stock} ${unit}`));
    }
    container.append(list);
  }

  function showSlots() {
    const current = story().founders;
    $("progress").textContent = `${current.filter(ready).length} / ${current.length} fiches complètes`;
    const list = $("slots");
    if (!list.hasChildNodes()) {
      list.replaceChildren(...current.map((_, slot) => {
        const button = node("button");
        button.type = "button";
        button.dataset.slot = slot;
        button.onclick = () => openSlot(slot);
        return button;
      }));
    }
    for (const [i, button] of [...list.children].entries()) {
      const founder = current[i];
      const label = founder?.name.trim() || (founder ? "En préparation" : "Vide");
      button.textContent = `${i + 1} · ${label}`;
      button.setAttribute("aria-pressed", String(i === index));
      button.disabled = busy;
    }
    $("fill").disabled = busy || current.every((founder) => founder !== null);
  }

  function draw(appearance) {
    return founderPreview(appearance, index, representation);
  }

  function renderEditor(preserveOpen = false) {
    const opened = new Set(preserveOpen ? [...editor.querySelectorAll("details[open]")].map(detailKey) : []);
    mountAppearanceEditor(editor, () => draft().appearance, commitAppearance, swapBody, message);
    for (const detail of editor.querySelectorAll("details")) detail.open = opened.has(detailKey(detail));
  }

  function detailKey(detail) {
    const labels = [];
    for (let group = detail; group && editor.contains(group); group = group.parentElement.closest("details")) {
      labels.push(group.firstElementChild.textContent);
    }
    return labels.join("/");
  }

  function presentDraft(svg) {
    const preview = $("draft-portrait");
    preview.innerHTML = svg ?? "";
    preview.hidden = !svg;
    $("draft-view").hidden = !svg;
    $("draft-view").textContent = representation === "portrait" ? "Voir le corps" : "Voir le visage";
    $("manual-f").hidden = Boolean(svg);
    $("manual-h").hidden = Boolean(svg);
    $("generate").textContent = svg ? "Régénérer l’apparence" : "Générer l’apparence";
  }

  function commitAppearance(appearance, rebuild, alternate = draft().alternate) {
    const begin = performance.now();
    try {
      const svg = draw(appearance);
      write({ ...draft(), appearance, alternate });
      presentDraft(svg);
      if (rebuild) renderEditor(true);
      showSlots();
      message("");
      duration("retoucheEtRendu", begin);
      return true;
    } catch (error) {
      message(error.message);
      return false;
    }
  }

  function swapBody(body) {
    const { appearance, alternate } = draft();
    if (appearance.biology.body === body) return true;
    return commitAppearance(alternate ?? manualAppearance(body), true, appearance);
  }

  function openSlot(slot, moveFocus = true) {
    index = slot;
    representation = "portrait";
    const current = draft();
    edit.hidden = false;
    $("founder-title").textContent = `Fondateur ${slot + 1}`;
    name.value = current.name;
    matter.value = current.matter ?? "";
    presentDraft(current.appearance ? draw(current.appearance) : null);
    renderEditor();
    showSlots();
    message("");
    if (moveFocus) $("founder-title").focus();
  }

  function summary() {
    const start = performance.now();
    const current = story();
    const place = getPlace(current.place);
    $("summary-note").textContent = place ? `Lieu choisi · ${place.name}` : "Choisissez un lieu.";
    const grid = $("summary-grid");
    const buttons = current.founders.map((founder, i) => {
      const button = node("button");
      button.type = "button";
      if (founder?.appearance) button.innerHTML = founderPreview(founder.appearance, i);
      const label = founder?.name.trim() || `Fondateur ${i + 1}`;
      const origin = matters[founder?.matter];
      button.append(node("strong", label), node("small", ready(founder) ? origin : "Fiche incomplète"));
      button.setAttribute("aria-label", `Modifier le fondateur ${i + 1} · ${label}`);
      button.onclick = () => { go("founders"); openSlot(i); };
      grid.append(button);
      return button;
    });
    grid.replaceChildren(...buttons);
    duration("récapitulatifSix", start);
  }

  function go(next, moveFocus = true) {
    stage = next;
    $("choose-place").hidden = next !== "place";
    $("founders").hidden = next !== "founders";
    $("summary").hidden = next !== "summary";
    message("");
    if (next === "place") showFacts();
    if (next === "founders") showSlots();
    if (next === "summary") summary();
    heading.textContent = { place: "Choisir un lieu", founders: "Modeler les fondateurs", summary: "Votre première souche" }[next];
    refresh();
    if (moveFocus) heading.focus();
  }

  function refresh(disabled = busy, writable = canBirth) {
    if (story().phase !== "genesis") return;
    busy = disabled;
    canBirth = writable;
    for (const operation of [$("to-place"), $("to-summary"), $("back-founders"), $("founder-name"),
      $("matter"), $("generate-name"), $("generate"), $("manual-h"), $("manual-f"), $("draft-view")]) {
      operation.disabled = Boolean(busy);
    }
    for (const control of editor.querySelectorAll("input, select, button")) control.disabled = Boolean(busy);
    $("first-breath").disabled = Boolean(busy) || !canBirth || !usablePlace(story().place) ||
      !story().founders.every(ready);
    if (stage === "place") showFacts();
    if (stage === "founders") showSlots();
    if (stage === "summary") for (const button of $("summary-grid").children) button.disabled = Boolean(busy);
  }

  for (const [id, label] of Object.entries(matters)) matter.add(new Option(label, id));
  for (const button of locationButtons) {
    button.onclick = () => {
      const place = getPlace(button.dataset.place);
      if (!usablePlace(place.id)) return;
      story().place = place.id;
      dirty();
      const p = position(place.cells[0]);
      center(p.x, p.y);
      showFacts();
    };
  }
  $("to-founders").onclick = () => go("founders");
  $("to-place").onclick = () => go("place");
  $("to-summary").onclick = () => go("summary");
  $("back-founders").onclick = () => go("founders");
  $("first-breath").onclick = confirmBirth;
  $("draft-view").onclick = () => {
    representation = representation === "portrait" ? "pawn" : "portrait";
    presentDraft(draw(draft().appearance));
  };
  name.oninput = () => { write({ ...draft(), name: name.value }); showSlots(); };
  matter.onchange = () => { write({ ...draft(), matter: matter.value || null }); showSlots(); };
  $("generate-name").onclick = () => {
    name.value = generatedName();
    write({ ...draft(), name: name.value });
    showSlots();
  };
  for (const body of ["f", "h"]) {
    $(`manual-${body}`).onclick = () => {
      const start = performance.now();
      if (commitAppearance(manualAppearance(`adult-${body}`), true, null)) duration("manuelEtRendu", start);
    };
  }
  $("generate").onclick = () => {
    if (draft().appearance && !window.confirm("Remplacer cette apparence ? Le nom et la matière seront conservés.")) return;
    try {
      const start = performance.now();
      if (commitAppearance(generatedAppearance(), true, null)) duration("procéduralEtRendu", start);
    } catch (error) {
      message(error.message);
    }
  };
  $("fill").onclick = () => {
    try {
      const start = performance.now();
      const current = story();
      const completed = completeEmpty(current);
      for (const [i, founder] of completed.entries()) {
        if (current.founders[i] === null) founderPreview(founder.appearance, i);
      }
      current.founders = completed;
      dirty();
      if (index !== null && !edit.hidden) openSlot(index, false);
      showSlots();
      message("");
      duration("complémentEtRendu", start);
    } catch (error) {
      message(error.message);
    }
  };

  return {
    message, refresh,
    reset() {
      panel.hidden = story().phase !== "genesis";
      index = null;
      edit.hidden = true;
      editor.replaceChildren();
      $("draft-portrait").replaceChildren();
      $("summary-grid").replaceChildren();
      $("slots").replaceChildren();
      if (!panel.hidden) go(story().place ? "founders" : "place", false);
    },
  };
}
