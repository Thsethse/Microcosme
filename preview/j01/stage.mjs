import { createDrawingCache } from "../bio-socle-04-r01/drawings.mjs";
import { connectSlots } from "../mp04-dev/saves.mjs";
import { startClock } from "../mp06-dev/clock.mjs";
import { O01 } from "../mp06-dev/profile.mjs";
import { moment } from "../mp06-dev/projection.mjs";
import { createMap, paintLanding } from "./map.mjs";
import { button, currentAction, founderProfile, inspectionOf, node, personProfile } from "./readout.mjs";
import { protectReadout } from "./readout-press.mjs";

export async function play({ edition, story, storageFactory, divine, camera, stableInterface, signs, gratitude }) {
  const { birth, founderResident, maxSaveBytes, prepare, regenerate, restore, snapshot } = story;
  const el = (id) => document.getElementById(id);
  const art = el("landing-art");
  const dialog = el("dialog");
  const dialogBody = el("dialog-body");
  const inspectionActions = el("inspection-actions");
  const time = el("time");
  const press = stableInterface ? protectReadout(el("world"), time) : null;
  const drawings = createDrawingCache();
  const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const portraitButtons = new Map();
  const keys = ["1", "2", "3"];
  let scene = "home", group, session, selected, inspected, saves, stopClock, resumeKey, slotMode;
  let busy = false;
  let dirty = false;
  let tempo;
  let noteTimer;
  const map = createMap({
    canvas: el("map"), layer: el("inhabitants"), drawings, camera, signs,
    onPick(cell) { if (signs?.active) signs.pick(cell); else inspect(cell); },
    onSelect: choosePerson,
  });

  const tell = (message) => {
    const where = scene === "world" ? el("world-note") : el("home-note");
    where.textContent = message;
    clearTimeout(noteTimer);
    if (scene === "world") {
      const timer = setTimeout(() => {
        const clear = () => { if (noteTimer === timer) where.textContent = ""; };
        if (!press?.defer(clear)) clear();
      }, 4500);
      noteTimer = timer;
    }
  };
  const errorText = (error) => error?.message ?? "Une erreur est survenue.";
  const reportFailure = (error) => {
    if (dialog.open) {
      dialogBody.querySelector(".dialog-message")?.remove();
      const message = node("p", errorText(error), "dialog-message");
      message.setAttribute("role", "alert");
      dialogBody.prepend(message);
    } else tell(errorText(error));
  };

  function enter(name) {
    scene = name;
    for (const id of ["home", "genesis", "ritual", "world"]) el(id).hidden = id !== name;
    art.hidden = name === "world";
    map.show(name === "world");
    if (name === "home") refreshResume();
  }

  function suspend() {
    if (!stopClock) return;
    tempo.remaining = Math.max(0, stopClock());
    stopClock = undefined;
  }

  const tempoInterval = () => O01.stepMs / tempo.speed;

  // The slot belongs to this edition only and is never a manual save target.
  const recovery = "gratitude";
  const thanks = gratitude?.({
    game: () => session, showDialog, closeDialog, drawings, tell,
    changed() { dirty = true; renderWorld(); },
    async checkpoint() {
      if (!saves) throw new Error("Stockage local inaccessible.");
      const entry = saves.entries().find(({ key }) => key === recovery);
      await saves.save(recovery, snapshot(session, tempo), entry.revision);
    },
  });

  function syncClock() {
    if (scene === "world" && thanks?.pending()) {
      suspend();
      if (!signs?.active && !dialog.open) thanks.open();
      return;
    }
    const dead = Boolean(session?.world.autonomy.extinction);
    if (scene !== "world" || dialog.open || signs?.active || tempo.paused || dead || document.hidden) {
      suspend();
      return;
    }
    if (!stopClock) stopClock = startClock(tempoInterval(), advance, tempo.remaining);
  }

  function showDialog(title, children) {
    suspend();
    el("dialog-title").textContent = title;
    dialogBody.replaceChildren(...children);
    if (!dialog.open) dialog.showModal();
    else {
      dialog.scrollTop = 0;
      dialogBody.querySelector("button")?.focus({ preventScroll: true });
    }
  }

  function closeDialog() {
    if (!busy && !thanks?.locked) dialog.close();
  }

  dialog.addEventListener("close", () => {
    syncClock();
    if (stableInterface && scene === "world") map.refresh();
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeDialog();
  });
  document.addEventListener("visibilitychange", syncClock);
  new ResizeObserver(() => { if (!art.hidden) paintLanding(art); }).observe(art);
  paintLanding(art);

  function renderFounders() {
    el("founders").replaceChildren(...group.founders.map((founder, index) => {
      const card = button("", "founder", "founder", index);
      const caption = node("span");
      caption.append(node("strong", founder.name));
      card.append(drawings.draw(founderResident(founder), "portrait"), caption);
      return card;
    }));
  }

  function consultFounder(slot) {
    const founder = group.founders[slot];
    showDialog(founder.name, founderProfile(founder, slot, drawings));
  }

  function renderRoster() {
    portraitButtons.clear();
    el("portraits").replaceChildren(...session.world.state.people.map((person) => {
      const choice = button("", "follow", "portrait", person.id);
      choice.setAttribute("aria-label", `Suivre ${person.name} depuis son portrait`);
      const signal = node("span", "", "signal");
      signal.hidden = true;
      signal.setAttribute("aria-hidden", "true");
      choice.append(drawings.draw(person.resident, "portrait"), node("span", person.name, "name"), signal);
      portraitButtons.set(person.id, { choice, signal });
      return choice;
    }));
  }

  const selectedPerson = () => session?.world.state.people.find(({ id }) => id === selected);

  function refreshInspection() {
    if (inspected === null) return;
    const panel = el("inspection-copy");
    const open = Array.from(panel.querySelectorAll("details"), (item) => item.open);
    if (open.some(Boolean) && panel.contains(document.activeElement)) return;
    const person = selectedPerson();
    const { title, content } = inspectionOf(inspected, session, person);
    const extra = divine?.inspection(inspected, session, person) ?? [];
    el("inspection-title").textContent = title;
    panel.replaceChildren(...content, ...(inspectionActions ? [] : extra));
    panel.querySelectorAll("details").forEach((item, index) => { item.open = Boolean(open[index]); });
    if (inspectionActions) {
      // Keep inspection buttons attached while the simulation refreshes the readout.
      for (const [index, item] of extra.entries()) {
        const previous = inspectionActions.children[index];
        if (!previous) inspectionActions.append(item);
        else if (!previous.isEqualNode(item)) previous.replaceWith(item);
      }
      while (inspectionActions.children.length > extra.length) inspectionActions.lastElementChild.remove();
    }
  }

  const actionMarks = { drink: "≈", eat: "●", rest: "◒", social: "↔" };

  function renderWorld() {
    const { world } = session;
    const ended = Boolean(world.autonomy.extinction);
    const paused = tempo.paused || ended || Boolean(signs?.active || thanks?.pending());
    time.value = moment(world.state.time);
    el("pause").textContent = paused ? "▶" : "Ⅱ";
    el("pause").setAttribute("aria-label", paused ? "Relancer le temps" : "Mettre en pause");
    el("pause").setAttribute("aria-pressed", String(paused));
    el("pause").disabled = ended || Boolean(signs?.active);
    el("speed").disabled = ended || Boolean(signs?.active);
    const person = selectedPerson();
    el("perspective").textContent = person ? `Vue de ${person.name}` : "Vue collective";
    el("selection").hidden = !person || inspected !== null;
    if (person) {
      const info = currentAction(person, world);
      el("selected-name").textContent = person.name;
      el("selected-action").textContent = info.action;
      el("selected-motive").textContent = info.result?.text ?? info.motive;
    }
    for (const member of world.state.people) {
      const { choice, signal } = portraitButtons.get(member.id);
      const info = currentAction(member, world);
      const action = info.signal?.type === "critical" ? "!" : info.result ? "+" : actionMarks[info.family];
      choice.setAttribute("aria-pressed", String(member.id === selected));
      choice.classList.toggle("dead", Boolean(member.death));
      choice.title = `${member.name} · ${info.result?.text ?? info.action}`;
      signal.hidden = !action;
      signal.textContent = action ?? "";
    }
    refreshInspection();
    divine?.render(session);
  }

  function refreshReadout() {
    if (scene === "world") renderWorld();
  }

  function startWorld(game, isSaved) {
    suspend();
    drawings.clear();
    session = game;
    tempo = { ...game.tempo };
    el("speed").value = String(tempo.speed);
    dirty = !isSaved;
    selected = null;
    inspected = null;
    el("inspection").hidden = true;
    el("inspection-copy").replaceChildren();
    el("portraits").hidden = false;
    el("fold").setAttribute("aria-expanded", "true");
    el("fold").setAttribute("aria-label", "Réduire les portraits");
    el("fold").textContent = "⌄";
    el("world-note").textContent = "";
    signs?.reset();
    divine?.reset();
    map.set(session);
    renderRoster();
    enter("world");
    renderWorld();
    closeDialog();
    syncClock();
  }

  function advance(count) {
    for (let step = 0; step < count && !session.world.autonomy.extinction; step++) {
      session.world.step();
      dirty = true;
      // Finish the entire minute (all actors), then stop even in a catch-up batch.
      if (thanks?.pending()) {
        suspend();
        break;
      }
    }
    map.update(Math.min(tempoInterval(), 500));
    const ended = Boolean(session.world.autonomy.extinction);
    if (!ended && press?.defer(refreshReadout)) time.value = moment(session.world.state.time);
    else renderWorld();
    if (thanks?.pending()) syncClock();
    if (ended) {
      syncClock();
      tell("Les six fondateurs sont décédés. Leur histoire reste consultable.");
    }
  }

  function inspect(cell) {
    if (cell === null) return select(null);
    const source = Object.values(session.world.state.resources).some((entry) => entry.cell === cell &&
      (entry.stock > 0 || !entry.id.startsWith("fruit-depose:")));
    // Clear land is a dismissal target. An unswitched second tap can still
    // inspect its condition when no inhabitant or resource is selected.
    const tile = session.territory.data.tiles[cell];
    if (!source && !session.world.guidance?.objects().some((object) => object.cell === cell) && "gcf".includes(tile) && (selected || inspected !== null)) return select(null);
    inspected = cell;
    el("inspection-copy").replaceChildren();
    el("inspection").hidden = false;
    renderWorld();
  }

  function choosePerson(id) {
    if (signs?.active) signs.choose(id);
    else select(id);
  }

  function select(id) {
    selected = id;
    inspected = null;
    el("inspection").hidden = true;
    map.follow(id);
    renderWorld();
  }

  function refreshResume() {
    const entries = saves?.entries() ?? [];
    resumeKey = entries.filter((entry) => Number.isFinite(entry.savedAt) && !entry.damaged)
      .sort((a, b) => b.savedAt - a.savedAt)[0]?.key;
    el("resume").hidden = !resumeKey;
  }

  function slots(mode) {
    if (!saves) throw new Error("Le stockage local est indisponible sur cet appareil.");
    slotMode = mode;
    const rows = saves.entries().filter(({ key }) => key !== recovery).map(({ key, revision, savedAt, time, damaged }) => {
      const wrap = node("div", undefined, "slot");
      const description = node("div");
      description.append(node("strong", `Emplacement ${key}`),
        node("small", damaged ? "Copie illisible" : revision ? `${moment(time)} · ${dateFormat.format(savedAt)}` : "Vide"));
      const use = button(mode === "save" ? "Enregistrer" : "Charger", mode === "save" ? "slot-save" : "slot-load", "", key);
      use.setAttribute("aria-label", `${use.textContent} emplacement ${key}`);
      use.disabled = damaged || (mode === "load" && !revision);
      wrap.append(description, use);
      if (revision && !damaged && mode === "load") {
        const transfer = button("Exporter", "slot-export", "quiet", key);
        transfer.setAttribute("aria-label", `Exporter emplacement ${key}`);
        wrap.append(transfer);
      }
      return wrap;
    });
    const back = button(mode === "save" ? "Retour au menu" : "Retour à l’accueil", mode === "save" ? "menu" : "close-dialog", "quiet");
    showDialog(mode === "save" ? "Sauvegarder la partie" : "Charger une partie", [...rows, back]);
  }

  function confirmSave(key) {
    const entry = saves.entries().find((item) => item.key === key);
    if (!entry || entry.damaged) throw new Error("Emplacement indisponible.");
    if (!entry.revision) return writeSlot(key, 0);
    const action = button("Écraser la sauvegarde", "slot-confirm", "primary", key);
    action.dataset.revision = entry.revision;
    const footer = node("div", undefined, "dialog-actions");
    footer.append(button("Annuler", "save", "quiet"), action);
    showDialog(`Remplacer l’emplacement ${key} ?`, [node("p", `La sauvegarde de ${moment(entry.time)} sera remplacée.`), footer]);
  }

  async function writeSlot(key, revision) {
    if (busy) return;
    busy = true;
    for (const control of dialogBody.querySelectorAll("button")) control.disabled = true;
    try {
      await saves.save(key, snapshot(session, tempo), revision);
      dirty = false;
      busy = false;
      closeDialog();
      tell(`Partie enregistrée dans l’emplacement ${key}.`);
    } catch (error) {
      busy = false;
      slots(slotMode);
      throw error;
    }
  }

  function exportRaw(raw, label) {
    if (!raw) throw new Error("Aucune sauvegarde disponible.");
    const file = new Blob([raw], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = node("a");
    link.href = url;
    link.download = `microcosme-${edition.toLowerCase()}-${label}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }

  function menu() {
    const actions = node("div", undefined, "dialog-actions");
    const save = button("Sauvegarder", "save", "primary");
    save.disabled = !saves;
    if (signs) actions.append(button("Journal des prières", "prayers"), button("Reconnaissances", "recognitions"),
      button("Interventions", "pending"), button("Territoire", "objects"));
    actions.append(save, button("Exporter la partie", "export", "quiet"), button("Retour à l’accueil", "leave", "quiet"));
    showDialog("Partie en cours", [actions]);
  }

  function home() {
    closeDialog();
    suspend();
    group = null;
    session = null;
    enter("home");
  }

  async function ritualStart() {
    if (busy) return;
    busy = true;
    const ritual = el("ritual");
    const controls = [...ritual.querySelectorAll("button")];
    for (const control of controls) control.disabled = true;
    try {
      const game = birth(group);
      ritual.classList.add("breathing");
      if (!reduced.matches) await new Promise((resolve) => setTimeout(resolve, 750));
      group = null;
      startWorld(game, false);
    } catch (error) {
      enter("home");
      throw error;
    } finally {
      ritual.classList.remove("breathing");
      for (const control of controls) control.disabled = false;
      busy = false;
    }
  }

  const actions = {
    new() {
      el("home-note").textContent = "";
      group = prepare();
      drawings.clear();
      renderFounders();
      enter("genesis");
    },
    home,
    founder: (slot) => consultFounder(Number(slot)),
    reroll(slot) {
      group = regenerate(group, Number(slot));
      renderFounders();
      consultFounder(Number(slot));
    },
    "reroll-all"() {
      group = regenerate(group);
      drawings.clear();
      renderFounders();
    },
    confirm: () => enter("ritual"),
    "back-genesis": () => enter("genesis"),
    birth: ritualStart,
    collect: thanks?.collect,
    acknowledge: thanks?.collect,
    follow: choosePerson,
    deselect: () => select(null),
    "close-inspection"() {
      inspected = null;
      el("inspection").hidden = true;
      renderWorld();
    },
    profile() {
      const person = selectedPerson();
      if (person) {
        const [overview, ...details] = personProfile(person, session, drawings);
        showDialog(person.name, [overview, ...(divine?.profile(person, session) ?? []), ...details]);
      }
    },
    fold() {
      const bar = el("portraits");
      bar.hidden = !bar.hidden;
      el("fold").textContent = bar.hidden ? "⌃" : "⌄";
      el("fold").setAttribute("aria-expanded", String(!bar.hidden));
      el("fold").setAttribute("aria-label", bar.hidden ? "Afficher les portraits" : "Réduire les portraits");
    },
    pause() {
      tempo.paused = !tempo.paused;
      dirty = true;
      syncClock();
      renderWorld();
    },
    "zoom-in": () => map.zoomBy(1.23),
    "zoom-out": () => map.zoomBy(1 / 1.23),
    menu,
    "close-dialog": closeDialog,
    save: () => slots("save"),
    load: () => slots("load"),
    "slot-save": confirmSave,
    "slot-confirm": (key, control) => writeSlot(key, Number(control.dataset.revision)),
    "slot-load": (key) => startWorld(restore(saves.raw(key)), true),
    resume: () => actions["slot-load"](resumeKey),
    "slot-export": (key) => exportRaw(saves.raw(key), "emplacement-" + key),
    export: () => exportRaw(snapshot(session, tempo), session.story.id.slice(0, 8)),
    import: () => el("import-file").click(),
    ...divine?.actions({
      game: () => session, showDialog, closeDialog, inspect, drawings, signs, select, map, tell,
      refresh(committed) {
        if (committed) dirty = true;
        map.update(0);
        renderWorld();
        syncClock();
      },
      changed() { dirty = true; map.update(0); renderWorld(); },
    }),
    leave() {
      if (!dirty) return home();
      const footer = node("div", undefined, "dialog-actions");
      footer.append(button("Rester dans la partie", "menu", "quiet"), button("Quitter", "home", "primary"));
      showDialog("Quitter la partie ?", [node("p", "Les changements depuis la dernière sauvegarde manuelle seront perdus."), footer]);
    },
  };

  if (signs) document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && signs.active) {
      event.preventDefault();
      actions["cancel-sign"]();
    }
  });

  document.addEventListener("click", async (event) => {
    const control = event.target.closest("button[data-act]");
    if (!control || busy || control.disabled || !control.isConnected) return;
    if (thanks?.locked && !["collect", "acknowledge"].includes(control.dataset.act)) return;
    try {
      await actions[control.dataset.act](control.dataset.value, control);
    } catch (error) {
      reportFailure(error);
    }
  });

  el("speed").addEventListener("change", (event) => {
    const oldInterval = tempoInterval();
    suspend();
    tempo.speed = Number(event.target.value);
    tempo.remaining = Math.min(1, tempo.remaining / oldInterval) * tempoInterval();
    dirty = true;
    syncClock();
    renderWorld();
  });

  el("import-file").addEventListener("change", async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file || busy) return;
    busy = true;
    try {
      if (file.size > maxSaveBytes) throw new Error("Ce fichier de sauvegarde est trop volumineux.");
      const game = restore(await file.text());
      busy = false;
      startWorld(game, false);
      tell("Sauvegarde importée. Enregistrez-la dans un emplacement pour la conserver.");
    } catch {
      tell(`Import impossible. Le fichier ne contient pas une sauvegarde ${edition} valide.`);
    } finally {
      busy = false;
    }
  });

  const loading = el("home").querySelector('[data-act="load"]');
  loading.disabled = true;
  try {
    saves = await connectSlots({ name: `microcosme-${edition.toLowerCase()}`, keys: thanks ? [...keys, recovery] : keys, decode: restore, factory: storageFactory });
    refreshResume();
    loading.disabled = false;
  } catch {
    tell("Stockage local indisponible. L’import et l’export de fichiers restent accessibles.");
  }
}
