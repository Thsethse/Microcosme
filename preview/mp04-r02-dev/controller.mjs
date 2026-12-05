import { area, index, position, places, witness } from "../mp03-dev/territory.mjs";
import { makeMap, svgImage } from "../mp03-dev/map.mjs";
import { residentReadout } from "../mp03-dev/inspection.mjs";
import { createDrawingCache } from "../bio-socle-04-r01/drawings.mjs";
import { placeFacts } from "../mp04-dev/genesis.mjs";
import { connectSaves, readLegacyCopies } from "../mp04-dev/saves.mjs";
import { sanctuaryView, founderPreview } from "./sanctuary.mjs";

const $ = (id) => document.getElementById(id);
const clock = $("clock");
const status = $("status");
const field = $("field");
const play = $("play");
const save = $("save");
const importCopy = $("import");
const profile = $("profile");
const portrait = $("portrait");
const roster = $("residents");
const follow = $("follow");
const stories = $("stories");
const labels = globalThis.MicrocosmeCognition.labels;
const measure = new URLSearchParams(location.search).has("mesures");
const samples = {};
const startup = performance.now();

function duration(key, start) {
  if (!measure) return;
  const values = samples[key] ??= [];
  if (values.length < 8192) values.push(performance.now() - start);
}

function legacyReadout(person, state, labels) {
  const view = residentReadout(person, state, labels);
  if (!person.intention) {
    view.activity = "En attente d’une initiative";
    view.reason = "";
  }
  return view;
}

const legacyDate = ({ day, hour }) => `Jour ${day} · ${String(hour).padStart(2, "0")} h`;

export function boot(genesis, options) {
  void start(genesis, options).catch((error) => {
    clock.textContent = "Forêt indisponible";
    $("error").hidden = false;
    $("error").textContent = error.message;
    console.error(error);
  });
}

async function start(genesis, {
  database = "microcosme-mp04-r02", dateOf = legacyDate, speeds = [1, 4], stepMs = 600,
  saveEvery = 8, present, pose, paintGround, paintLighting, describe = legacyReadout,
  createObservation, fullViewport, legacyCopiesForMenu = readLegacyCopies, schedule, speedPreference, speedLabel = (speed) => "Vitesse ×" + speed,
  modelage, storage,
  copyConfirmation = "Ouvrir cette copie dans le sanctuaire R02 ? Les sauvegardes R01 sont conservées.",
} = {}) {
  const { candidatePoints, finishRitual, getPlace, importStory, incarnate, incarnationCells,
    matters, newStory, restore, snapshot, worldView } = genesis;
  const blank = () => ({ story: newStory(), world: null });
  let saves;
  let session;
  let selected = null;
  let observation;
  let scene;
  let timer;
  let timing;
  let manifestation;
  let ritualTimer;
  let ritualStart;
  let displayBirth = false;
  let displayCells = [];
  let legacyCopies = [];
  let exited = false;
  const reduced = () => $("less-effects").checked || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lights = $("map-lights");
  const markers = Array.from({ length: 6 }, () => {
    const marker = document.createElement("i");
    marker.hidden = true;
    lights.append(marker);
    return marker;
  });
  const pointSelect = $("birth-point");
  let playAfterBreath = false;
  let speed = 1;
  let busy = false;
  let changes = 0;
  let saved = 0;
  let ticks = 0;
  let writeWarning = false;
  let leaving = false;
  const opening = performance.now();
  try {
    saves = await connectSaves({ name: database, decode: restore, ...storage });
    const result = await saves.load(saves.activeId);
    session = result?.session;
    status.textContent = result?.message || saves.message;
    duration(session ? "restaurationInitiale" : "ouvertureStockage", opening);
  } catch (error) {
    status.textContent = "Stockage indisponible · " + error.message;
  }
  session ??= blank();
  const state = () => worldView(session.story, session.world);
  const drawings = createDrawingCache();
  const map = await makeMap({
    canvas: $("forest"), minimap: $("minimap"), view: $("map"), targets: $("targets"),
    state, select, drawings, showActors: () => !displayBirth, paintOverlay, pose, paintResources: paintGround,
    observation: Boolean(createObservation), fullViewport, paintLighting,
    pickCell(x, y) {
      const cell = index({ space: area.space, x, y });
      if (isLand()) choosePoint(cell);
      else if (!busy && !displayBirth && session.world) observation?.pick(cell);
    },
  });
  observation = createObservation?.({
    map, drawings, refresh,
    getSession: () => session,
    selectResident: select,
    enterScene({ fromWorld = false } = {}) {
      if (scene || busy || displayBirth || !session.world || !fromWorld && !map.following) return false;
      const view = map.viewContext();
      const running = Boolean(timer);
      map.freezeView(true);
      scene = { view, running, speed };
      scene.remaining = pause();
      return true;
    },
    exitScene() {
      if (!scene) return;
      const previous = scene;
      scene = undefined;
      speed = previous.speed;
      map.restoreView(previous.view);
      if (previous.running) run(previous.remaining);
      else refresh();
    },
  });
  const residents = new Map();
  const founders = sanctuaryView({
    story: () => session.story, dirty: () => changes++, duration,
    ritual: confirmRitual, skip: endRitual, modelage,
  });

  function isLand() {
    return session.story.stage === "terrestrial" && !ritualTimer;
  }

  function paintOverlay(camera, people) {
    observation?.paint(camera, people);
    for (const [i, marker] of markers.entries()) {
      if (displayCells[i] === undefined) { marker.hidden = true; continue; }
      const { x, y } = position(displayCells[i]);
      const left = (x + .5 - camera.x) / camera.width;
      const top = (y + .5 - camera.y) / camera.height;
      marker.hidden = left <= 0 || left >= 1 || top <= 0 || top >= 1;
      marker.style.left = `${left * 100}%`;
      marker.style.top = `${top * 100}%`;
    }
  }

  function landReadout() {
    const { place, anchor } = session.story;
    const site = getPlace(place);
    for (const button of document.querySelectorAll("[data-place]")) {
      button.disabled = busy;
      button.setAttribute("aria-pressed", String(button.dataset.place === place));
    }
    $("point-label").hidden = !site;
    pointSelect.replaceChildren(...candidatePoints(place).map((cell) => {
      const { x, y } = position(cell);
      return new Option(`Case ${x}, ${y}`, cell);
    }));
    if (anchor !== null) pointSelect.value = anchor;
    pointSelect.disabled = busy;
    $("land-info").textContent = site ?
      `${site.name} · ${placeFacts(place, state()).resources.map(({ stock, position }) =>
        `${stock} unités en (${position.x}, ${position.y})`).join(" · ")}` : "Explore la carte et choisis un lieu.";
    displayCells = incarnationCells(place, anchor);
    $("birth-preview").textContent = displayCells.length ? "Les six repères indiquent les positions d’incarnation." : "";
    map.sync();
  }

  function choosePoint(cell) {
    const { place } = session.story;
    if (busy || !isLand() || !candidatePoints(place).includes(cell)) return;
    session.story.anchor = cell;
    changes++;
    landReadout();
    refresh();
  }

  function choosePlace(id) {
    if (busy || !isLand()) return;
    const site = getPlace(id);
    session.story.place = id;
    const cell = candidatePoints(id).includes(site.cells[0]) ? site.cells[0] : candidatePoints(id)[0];
    choosePoint(cell);
    const { x, y } = position(cell);
    map.center(x, y);
  }

  for (const button of document.querySelectorAll("[data-place]")) button.onclick = () => choosePlace(button.dataset.place);
  pointSelect.onchange = () => choosePoint(Number(pointSelect.value));
  $("back-sanctuary").onclick = () => {
    if (busy || !isLand()) return;
    session.story.stage = "sanctuary";
    changes++;
    displayCells = [];
    founders.reset();
    refresh();
  };
  $("first-breath").onclick = confirmBirth;


  async function loadRoster() {
    roster.replaceChildren();
    residents.clear();
    await Promise.all(state().people.map(async (p) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.resident = p.id;
      button.setAttribute("aria-pressed", "false");
      button.append(document.createTextNode(p.name));
      button.onclick = () => select(p.id, true);
      roster.append(button);
      residents.set(p.id, button);
      const thumb = await svgImage(drawings.draw(p.resident, observation ? "portrait" : "thumbnail"));
      thumb.alt = "";
      button.prepend(thumb);
    }));
  }

  function select(id, bringIntoView) {
    if (busy || displayBirth || scene) return;
    if (observation) {
      selected = id;
      map.select(id, false);
      map.follow(id, true);
      observation.followed(id);
      refresh();
      return;
    }
    if (selected !== id) {
      const begin = performance.now();
      const person = state().people.find((p) => p.id === id);
      if (!person) return;
      selected = id;
      portrait.replaceChildren(drawings.draw(person.resident, "portrait"));
      portrait.dataset.resident = id;
      duration("inspection", begin);
    }
    map.select(id, bringIntoView);
    refresh();
  }

  function showFollow() {
    if (observation) { observation.followState(); return; }
    follow.textContent = map.following ? "Arrêter le suivi" : "Suivre";
    follow.setAttribute("aria-pressed", String(Boolean(map.following)));
  }

  function refreshCatalog() {
    const options = (saves?.stories() ?? []).map(({ id, place, phase }) =>
      new Option(`${getPlace(place)?.name ?? "Forêt des Sources"} · ${phase === "genesis" ? "Genèse" : "Monde vivant"} · ${id.slice(0, 6)}`, id));
    stories.replaceChildren(new Option("Choisir…", ""), ...options);
    stories.value = options.some(({ value }) => value === session.story.id) ? session.story.id : "";
    stories.disabled = busy || options.length === 0;
  }

  function refresh() {
    const s = state();
    const living = Boolean(session.world);
    const writable = Boolean(saves?.canSave(session.story.id));
    const land = isLand();
    present?.(s, living);
    clock.textContent = living || land ? dateOf(s) + (timer ? "" : displayBirth ? " · Incarnation" : " · Pause") : "";
    $("world").hidden = exited || (!living && !land);
    $("land-panel").hidden = exited || !land;
    $("first-breath").disabled = busy || !writable || !land || !displayCells.length;
    $("back-sanctuary").disabled = busy;
    $("legacy-saves").disabled = busy || !saves?.writable;
    $("leave-story").hidden = exited;
    $("leave-story").disabled = busy;
    $("paused-menu").hidden = !exited;
    play.textContent = timer || (manifestation && playAfterBreath) ? "Mettre en pause" :
      manifestation ? "Reprendre après le souffle" : "Reprendre";
    play.disabled = busy || !living;
    $("speed").disabled = busy || Boolean(manifestation);
    $("speed").textContent = speedLabel(speed);
    $("speed").setAttribute("aria-pressed", String(speed !== 1));
    $("skip-breath").hidden = !manifestation;
    roster.hidden = displayBirth;
    lights.classList.toggle("manifesting", displayBirth);
    $("observation").hidden = exited || !living;
    $("world-controls").hidden = !living;
    const count = s.stock[witness.id];
    const label = count ? `Champ du village · ${count} portions` :
      s.witnessEvent ? "Champ du village retiré" : "Champ du village épuisé";
    if (field.textContent !== label) field.textContent = label;
    $("remove-field").disabled = busy || !count || Boolean(manifestation);
    save.disabled = busy || !writable;
    importCopy.disabled = busy || !saves?.writable;
    $("export").disabled = busy;
    $("new-story").disabled = busy || !saves?.writable;
    stories.disabled = busy || stories.options.length < 2;
    founders.refresh(busy, Boolean(ritualTimer));
    $("ritual").disabled ||= !writable;
    if (exited) {
      $("sanctuary").hidden = true;
      $("founder-panel").hidden = true;
    }
    if (land) {
      pointSelect.disabled = busy;
      for (const button of document.querySelectorAll("[data-place]")) button.disabled = busy;
    }
    for (const [id, button] of residents) button.setAttribute("aria-pressed", String((observation ? map.following : selected) === id));
    if (observation) {
      observation.refresh({ visible: !exited && living && !displayBirth, running: Boolean(timer) });
      return;
    }
    profile.hidden = selected === null;
    if (!selected) return;

    const person = s.people.find((p) => p.id === selected);
    const { place, activity, reason, ...readout } = describe(person, s, labels);
    for (const [id, value] of Object.entries(readout)) $(id).textContent = value;
    $("activity").textContent = activity;
    $("reason").textContent = reason;
    $("origin").textContent = place;
    $("resident-matter").textContent = matters[person.origin.matter];
    $("resident-identity").textContent = person.id;
    const event = session.story.event;
    $("trace").textContent = session.story.traces[selected] === event.id ?
      `Éveil au premier souffle · ${dateOf(event)}` : "";
    showFollow();
  }

  async function persist(explicit = false, reportFailure = true) {
    if (!saves?.canSave(session.story.id)) return false;
    const current = session;
    const captured = changes;
    const begin = performance.now();
    const raw = snapshot(current);
    duration("sérialisation", begin);
    try {
      const writing = performance.now();
      await saves.save(raw);
      duration("validationÉcriture", writing);
      if (session === current) {
        saved = Math.max(saved, captured);
        writeWarning = false;
      }
      refreshCatalog();
      if (explicit) status.textContent = "Partie sauvegardée.";
      return true;
    } catch (error) {
      writeWarning = true;
      if (reportFailure) status.textContent = "Sauvegarde impossible · " + error.message;
      refresh();
      return false;
    }
  }

  function tick(count = 1) {
    const previous = ticks;
    for (let i = 0; i < count; i++) {
      const begin = performance.now();
      session.world.step();
      duration("pasSimulation", begin);
    }
    changes += count;
    ticks += count;
    map.sync();
    refresh();
    if (Math.floor(previous / saveEvery) !== Math.floor(ticks / saveEvery) && !writeWarning) void persist();
  }

  function pause() {
    let remaining;
    if (timer) {
      if (schedule) {
        remaining = timer();
        timing = { remaining, speed };
      }
      else clearInterval(timer);
    }
    timer = undefined;
    map.sync(!scene);
    refresh();
    return remaining;
  }

  function run(remaining) {
    if (timer || scene || !session.world || leaving || document.hidden) return;
    const interval = stepMs / speed;
    map.setStepDuration(interval);
    const phase = remaining ?? (timing && timing.remaining * timing.speed / speed);
    timing = undefined;
    timer = schedule ? schedule(interval, tick, phase) : setInterval(tick, interval);
    refresh();
  }

  function endManifestation(resume = playAfterBreath) {
    if (!manifestation) return;
    clearTimeout(manifestation);
    manifestation = undefined;
    playAfterBreath = false;
    displayBirth = false;
    displayCells = [];
    map.sync(true);
    if (resume) run();
    refresh();
  }

  async function replaceSession(candidate) {
    pause();
    endManifestation(false);
    session = candidate;
    exited = false;
    displayCells = [];
    changes = saved = ticks = 0;
    writeWarning = false;
    speed = speeds[0];
    if (speedPreference) {
      try {
        const stored = localStorage.getItem(speedPreference);
        speed = speeds.find((value) => String(value) === stored) ?? speed;
      } catch { /* The saved world can be resumed without browser preferences. */ }
    }
    timing = undefined;
    selected = null;
    portrait?.replaceChildren();
    portrait?.removeAttribute("data-resident");
    map.reset();
    map.select(null);
    drawings.clear();
    founders.reset();
    const place = getPlace(session.story.place ?? session.story.event?.place);
    if (place) {
      const { x, y } = position(session.story.anchor ?? place.cells[0]);
      map.center(x, y);
    }
    const event = session.story.event;
    $("founding-event").textContent = event ? `Premier souffle · ${dateOf(event)} · ${place.name}` : "";
    await Promise.all([loadRoster(), map.loadActors()]);
    observation?.restored();
    if (isLand()) landReadout();
    refreshCatalog();
    refresh();
  }

  async function confirmRitual() {
    if (busy || !saves?.canSave(session.story.id) || !confirm("Commencer le rituel des six fondateurs ?")) return;
    busy = true;
    refresh();
    try {
      const candidate = finishRitual(session.story);
      await saves.save(snapshot(candidate));
      if (leaving) return;
      session = candidate;
      changes = saved = 0;
      refreshCatalog();
      founders.reset();
      if (!document.hidden) {
        ritualStart = performance.now();
        ritualTimer = setTimeout(endRitual, reduced() ? 200 : 3600);
      } else {
        landReadout();
      }
    } catch (error) {
      status.textContent = "Rituel impossible · " + error.message;
    } finally { busy = false; refresh(); }
  }

  function endRitual() {
    if (!ritualTimer) return;
    clearTimeout(ritualTimer);
    ritualTimer = undefined;
    duration("rituel", ritualStart);
    landReadout();
    refresh();
  }

  async function confirmBirth() {
    if (busy || !saves?.canSave(session.story.id) || !isLand()) return;
    if (!window.confirm("Incarner les six fondateurs à cet endroit ? Leur modelage sera terminé.")) return;
    busy = true;
    founders.message("");
    refresh();
    try {
      const begin = performance.now();
      // Verify all three projections before committing the new population.
      const originals = await readLegacyCopies();
      if (originals.some(({ id, phase }) => id === session.story.id && phase === "living")) {
        throw new Error("Un monde R01 déjà peuplé existe pour cette histoire.");
      }
      const candidate = incarnate(session.story);
      for (const person of candidate.world.state.people) {
        drawings.draw(person.resident, "portrait");
        await Promise.all(["pawn", "thumbnail"].map((kind) => svgImage(drawings.draw(person.resident, kind))));
      }
      duration("naissanceEtVérificationVisuelle", begin);
      if (leaving) return;
      const writing = performance.now();
      await saves.save(snapshot(candidate));
      duration("écritureSouffle", writing);
      if (leaving) return;
      displayBirth = !document.hidden;
      await replaceSession(candidate);
      status.textContent = "Incarnation inscrite dans l’histoire.";
      if (displayBirth && !document.hidden) {
        displayCells = incarnationCells(candidate.story.event.place, candidate.story.anchor);
        playAfterBreath = true;
        manifestation = setTimeout(() => endManifestation(), reduced() ? 200 : 1800);
        map.sync();
      } else {
        displayBirth = false;
        map.sync(true);
      }
    } catch (error) {
      status.textContent = session.world ? "Incarnation enregistrée. Rechargez pour reprendre en pause · " + error.message :
        "Incarnation impossible · " + error.message;
    } finally {
      busy = false;
      refresh();
    }
  }

  async function switchSession(action) {
    if (busy) return;
    endRitual();
    busy = true;
    pause();
    endManifestation(false);
    try {
      if (changes !== saved && !await persist()) throw new Error("La partie active n’a pas pu être sauvegardée.");
      await action();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      busy = false;
      refreshCatalog();
      refresh();
    }
  }

  play.onclick = () => {
    if (manifestation) {
      playAfterBreath = !playAfterBreath;
      refresh();
    } else if (timer) {
      pause();
      if (changes !== saved) void persist();
    } else run();
  };
  $("speed").onclick = () => {
    const running = Boolean(timer);
    if (running) pause();
    speed = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    if (speedPreference) {
      try { localStorage.setItem(speedPreference, String(speed)); }
      catch { /* Keep the current selection when storage is unavailable. */ }
    }
    if (running) run();
    else refresh();
  };
  $("skip-breath").onclick = () => endManifestation();
  $("zoom-out").onclick = () => { map.zoom(.78); showFollow(); };
  $("zoom-in").onclick = () => { map.zoom(1.28); showFollow(); };
  $("home").onclick = () => {
    if (observation && map.following) map.follow(map.following, true);
    else map.reset();
    showFollow();
  };
  for (const [button, id] of [["edge", "lisiere"], ["ford", "gue"]]) {
    $(button).onclick = () => {
      const { x, y } = position(places.find((place) => place.id === id).cells[0]);
      map.center(x, y);
      showFollow();
    };
  }
  $("witness").onclick = () => {
    const { x, y } = position(witness.cell);
    map.center(x, y);
    showFollow();
  };
  $("remove-field").onclick = () => {
    session.world.removeField();
    changes++;
    map.sync();
    refresh();
    void persist();
  };
  if (follow) follow.onclick = () => {
    map.follow(map.following ? null : selected);
    showFollow();
  };
  $("map").addEventListener("pointermove", showFollow);
  $("map").addEventListener("wheel", showFollow);

  save.onclick = () => void persist(true);
  $("leave-story").onclick = () => void switchSession(async () => { exited = true; });
  $("continue-story").onclick = () => { exited = false; refresh(); };
  $("less-effects").onchange = (event) => {
    document.documentElement.classList.toggle("less-effects", event.target.checked);
  };
  $("new-story").onclick = () => void switchSession(async () => {
    const candidate = blank();
    await saves.save(snapshot(candidate));
    await replaceSession(candidate);
    status.textContent = "Nouvelle histoire ouverte.";
  });
  stories.onchange = () => {
    const id = stories.value;
    if (!id || id === session.story.id) return;
    void switchSession(async () => {
      const begin = performance.now();
      const result = await saves.select(id);
      if (!result?.session) throw new Error(result?.message ?? "Partie introuvable.");
      await replaceSession(result.session);
      duration("restauration", begin);
      status.textContent = result.message || "Partie reprise en pause.";
    });
  };
  $("export").onclick = () => {
    const url = URL.createObjectURL(new Blob([snapshot(session)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `microcosme-${session.story.id.slice(0, 6)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  async function importRaw(raw) {
    const begin = performance.now();
    const candidate = importStory(raw);
    if (!candidate.world) {
      const originals = await readLegacyCopies();
      if (originals.some(({ id, phase }) => id === candidate.story.id && phase === "living")) {
        throw new Error("Un monde R01 déjà peuplé existe pour cette histoire.");
      }
      for (const [i, founder] of candidate.story.founders.entries()) {
        for (const appearance of [founder?.appearance, founder?.alternate, founder?.undo?.appearance, founder?.undo?.alternate]) {
          if (appearance) founderPreview(appearance, i, "pawn");
        }
      }
    } else {
      for (const person of candidate.world.state.people) {
        for (const kind of ["portrait", "pawn", "thumbnail"]) founderPreview(person.resident, person.id, kind);
      }
    }
    if (!confirm(copyConfirmation)) return;
    await saves.save(snapshot(candidate));
    await replaceSession(candidate);
    duration("importEtRestauration", begin);
    status.textContent = "Copie restaurée en pause.";
  }

  importCopy.onchange = () => {
    const file = importCopy.files[0];
    importCopy.value = "";
    if (!file || busy || !saves?.writable) return;
    void switchSession(async () => importRaw(await file.text()));
  };
  $("legacy-saves").onclick = async () => {
    try {
      legacyCopies = (await legacyCopiesForMenu()).filter(({ raw }) => raw);
      $("legacy-list").replaceChildren(new Option("Choisir…", ""), ...legacyCopies.map(({ id, phase, place }) =>
        new Option(`${getPlace(place)?.name ?? "Forêt des Sources"} · ${phase === "genesis" ? "Genèse" : "Monde vivant"} · ${id.slice(0, 6)}`, id)));
      $("legacy-label").hidden = legacyCopies.length === 0;
      if (!legacyCopies.length) status.textContent = "Aucune partie R01 locale. Une copie JSON peut être importée.";
    } catch (error) { status.textContent = error.message; }
  };
  $("legacy-list").onchange = (event) => {
    const record = legacyCopies.find(({ id }) => id === event.target.value);
    event.target.value = "";
    if (record) void switchSession(() => importRaw(record.raw));
  };
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    endRitual();
    pause();
    endManifestation(false);
    if (!busy && changes !== saved) void persist();
  });
  window.addEventListener("pagehide", () => {
    leaving = true;
    endRitual();
    pause();
    endManifestation(false);
    saves?.close();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) location.reload();
  });
  await replaceSession(session);
  $("game").hidden = false;
  requestAnimationFrame(() => duration("premièreApparition", startup));

  if (measure) {
    globalThis.MicrocosmeMesures = {
      samples,
      snapshot: () => snapshot(session),
      camera: () => map.camera,
      ...(observation ? { observation: () => ({ ...map.viewContext(), speed, running: Boolean(timer) }) } : {}),
      resources: () => ({ ...map.stats(), drawings: drawings.stats(),
        dom: document.querySelectorAll("*").length, heap: performance.memory?.usedJSHeapSize ?? null }),
      frames(ms) {
        const frames = [];
        return new Promise((resolve) => {
          const stop = map.sampleFrames(ms, (time) => frames.push(time));
          setTimeout(() => {
            stop();
            resolve(frames.slice(1).map((time, i) => time - frames[i]));
          }, ms + 100);
        });
      },
    };
  }
}
