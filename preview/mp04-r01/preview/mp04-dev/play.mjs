import { position, places, witness } from "../mp03-dev/territory.mjs";
import { makeMap, svgImage } from "../mp03-dev/map.mjs";
import { residentReadout } from "../mp03-dev/inspection.mjs";
import { createDrawingCache } from "../bio-socle-04-r01/drawings.mjs";
import { firstBreath, getPlace, matters, newStory, restore, snapshot, worldView } from "./genesis.mjs";
import { connectSaves } from "./saves.mjs";
import { createFoundersView, founderPreview } from "./founders.mjs";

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
  if (measure) (samples[key] ??= []).push(performance.now() - start);
}

const blank = () => ({ story: newStory(), world: null });
const dateOf = ({ day, hour }) => `Jour ${day} · ${String(hour).padStart(2, "0")} h`;

async function start() {
  let saves;
  let session;
  let selected = null;
  let timer;
  let manifestation;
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
    saves = await connectSaves();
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
    state, select, drawings,
  });
  const residents = new Map();
  const founders = createFoundersView({
    story: () => session.story, world: state, center: (x, y) => map.center(x, y),
    dirty: () => changes++, confirmBirth, duration,
  });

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
      const thumb = await svgImage(drawings.draw(p.resident, "thumbnail"));
      thumb.alt = "";
      button.prepend(thumb);
    }));
  }

  function select(id, bringIntoView) {
    if (busy) return;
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
    clock.textContent = dateOf(s) + (timer ? "" : manifestation ? " · Premier souffle" : " · Pause");
    play.textContent = timer || (manifestation && playAfterBreath) ? "Mettre en pause" :
      manifestation ? "Reprendre après le souffle" : "Reprendre";
    play.disabled = busy || !living;
    $("speed").disabled = busy || Boolean(manifestation);
    $("speed").textContent = "Vitesse ×" + speed;
    $("speed").setAttribute("aria-pressed", String(speed === 4));
    $("skip-breath").hidden = !manifestation;
    $("breath-light").hidden = !manifestation;
    $("observation").hidden = !living;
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
    founders.refresh(busy, writable);
    for (const [id, button] of residents) button.setAttribute("aria-pressed", String(selected === id));
    profile.hidden = selected === null;
    if (!selected) return;

    const person = s.people.find((p) => p.id === selected);
    const { place, activity, reason, ...readout } = residentReadout(person, s, labels);
    for (const [id, value] of Object.entries(readout)) $(id).textContent = value;
    $("activity").textContent = person.intention ? activity : "En attente d’une initiative";
    $("reason").textContent = person.intention ? reason : "";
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

  function tick() {
    const begin = performance.now();
    session.world.step();
    duration("pasSimulation", begin);
    changes++;
    ticks++;
    map.sync();
    refresh();
    if (ticks % 8 === 0 && !writeWarning) void persist();
  }

  function pause() {
    if (timer) clearInterval(timer);
    timer = undefined;
    map.sync(true);
    refresh();
  }

  function run() {
    if (timer || !session.world || leaving || document.hidden) return;
    const interval = 600 / speed;
    map.setStepDuration(interval);
    timer = setInterval(tick, interval);
    refresh();
  }

  function endManifestation(resume = playAfterBreath) {
    if (!manifestation) return;
    clearTimeout(manifestation);
    manifestation = undefined;
    playAfterBreath = false;
    if (resume) run();
    refresh();
  }

  async function replaceSession(candidate) {
    pause();
    endManifestation(false);
    session = candidate;
    changes = saved = ticks = 0;
    writeWarning = false;
    speed = 1;
    selected = null;
    portrait.replaceChildren();
    portrait.removeAttribute("data-resident");
    map.reset();
    map.select(null);
    drawings.clear();
    founders.reset();
    const place = getPlace(session.story.place ?? session.story.event?.place);
    if (place) {
      const { x, y } = position(place.cells[0]);
      map.center(x, y);
    }
    const event = session.story.event;
    $("founding-event").textContent = event ? `Premier souffle · ${dateOf(event)} · ${place.name}` : "";
    await Promise.all([loadRoster(), map.loadActors()]);
    refreshCatalog();
    refresh();
  }

  async function confirmBirth() {
    if (busy || !saves?.canSave(session.story.id) || session.world) return;
    if (!window.confirm("Donner ensemble le premier souffle aux six fondateurs ? Leur modelage sera terminé.")) return;
    busy = true;
    founders.message("");
    refresh();
    try {
      const begin = performance.now();
      // Verify all three projections before committing the new population.
      const candidate = firstBreath(session.story);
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
      await replaceSession(candidate);
      status.textContent = "Premier souffle inscrit dans l’histoire.";
      if (!document.hidden) {
        playAfterBreath = true;
        manifestation = setTimeout(() => endManifestation(), 2400);
      }
    } catch (error) {
      if (!session.world) founders.message("Premier souffle impossible · " + error.message);
      else status.textContent = "Premier souffle enregistré. Rechargez pour reprendre en pause · " + error.message;
    } finally {
      busy = false;
      refresh();
    }
  }

  async function switchSession(action) {
    if (busy) return;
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
    speed = speed === 1 ? 4 : 1;
    if (timer) {
      pause();
      run();
    } else refresh();
  };
  $("skip-breath").onclick = () => endManifestation();
  $("zoom-out").onclick = () => { map.zoom(.78); showFollow(); };
  $("zoom-in").onclick = () => { map.zoom(1.28); showFollow(); };
  $("home").onclick = () => { map.reset(); showFollow(); };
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
  follow.onclick = () => {
    map.follow(map.following ? null : selected);
    showFollow();
  };
  $("map").addEventListener("pointermove", showFollow);
  $("map").addEventListener("wheel", showFollow);

  save.onclick = () => void persist(true);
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
  importCopy.onchange = () => {
    const file = importCopy.files[0];
    importCopy.value = "";
    if (!file || busy || !saves?.writable) return;
    void switchSession(async () => {
      const begin = performance.now();
      const candidate = restore(await file.text());
      if (candidate.world) {
        for (const person of candidate.world.state.people) {
          for (const kind of ["portrait", "pawn", "thumbnail"]) founderPreview(person.resident, person.id, kind);
        }
      } else {
        for (const [i, founder] of candidate.story.founders.entries()) {
          if (founder?.appearance) founderPreview(founder.appearance, i);
          if (founder?.alternate) founderPreview(founder.alternate, i);
        }
      }
      if (!window.confirm("Ouvrir cette copie ? La dernière sauvegarde de la même histoire sera conservée en secours.")) return;
      await saves.save(snapshot(candidate));
      await replaceSession(candidate);
      duration("importEtRestauration", begin);
      status.textContent = "Copie restaurée en pause.";
    });
  };
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    pause();
    endManifestation(false);
    if (!busy && changes !== saved) void persist();
  });
  window.addEventListener("pagehide", () => {
    leaving = true;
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

start().catch((error) => {
  clock.textContent = "Forêt indisponible";
  $("error").hidden = false;
  $("error").textContent = error.message;
  console.error(error);
});
