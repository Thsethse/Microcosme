import { establish, restore, snapshot } from "./game.mjs";
import { position, places, witness } from "./territory.mjs";
import { connectSaves } from "./saves.mjs";
import { makeMap, svgImage } from "./map.mjs";
import { createDrawingCache } from "./dependencies/preview/bio-socle-04-r01/drawings.mjs";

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
const labels = globalThis.MicrocosmeCognition.labels;
const measure = new URLSearchParams(location.search).has("mesures");
const samples = {};
const startup = performance.now();
function duration(key, start) {
  if (measure) (samples[key] ??= []).push(performance.now() - start);
}

async function start() {
  let saves;
  const opening = performance.now();
  try {
    saves = await connectSaves();
    duration(saves.game ? "restaurationInitiale" : "ouvertureStockage", opening);
    status.textContent = saves.message;
  } catch (error) {
    status.textContent = "Stockage indisponible · " + error.message;
  }
  const creation = performance.now();
  let game = saves?.game ?? establish();
  if (!saves?.game) duration("créationInitiale", creation);
  let selected = null;
  let timer;
  let speed = 1;
  let busy = false;
  let ticks = 0;
  let savedTick = 0;
  let writeWarning = false;
  const drawings = createDrawingCache();
  const map = await makeMap({
    canvas: $("forest"), minimap: $("minimap"), view: $("map"), targets: $("targets"),
    state: () => game.state, select, drawings,
  });
  const residents = new Map();

  async function loadRoster() {
    roster.replaceChildren();
    residents.clear();
    await Promise.all(game.state.people.map(async (p) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.resident = p.id;
      button.setAttribute("aria-pressed", "false");
      const name = document.createTextNode(p.name);
      button.append(name);
      button.addEventListener("click", () => select(p.id, true));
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
      selected = id;
      const person = game.state.people.find((p) => p.id === id);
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

  function refresh() {
    const s = game.state;
    const time = String(s.hour).padStart(2, "0");
    clock.textContent = `Jour ${s.day} · ${time} h${timer ? "" : " · Pause"}`;
    play.textContent = timer ? "Mettre en pause" : "Reprendre";
    const count = s.stock[witness.id];
    const fieldLabel = count ? `Champ du village · ${count} portions` :
      s.witnessEvent ? "Champ du village retiré" : "Champ du village épuisé";
    if (field.textContent !== fieldLabel) field.textContent = fieldLabel;
    $("remove-field").disabled = busy || count === 0;
    play.disabled = busy;
    save.disabled = busy || !saves?.writable;
    importCopy.disabled = busy || !saves?.writable;
    for (const [id, button] of residents) button.setAttribute("aria-pressed", String(selected === id));
    profile.hidden = selected === null;
    if (!selected) return;

    const p = s.people.find((p) => p.id === selected);
    const origin = places.find(({ id }) => id === p.origin.place).name;
    $("name").textContent = p.name;
    $("origin").textContent = p.origin.matter ? origin + " · " + p.origin.matter : origin;
    $("position").textContent = `(${p.position.x}, ${p.position.y})`;
    $("energy").textContent = p.energy;
    $("hunger").textContent = p.hunger;
    $("food").textContent = p.food;
    $("activity").textContent = labels[p.intention?.task] ?? "Observation";
    const outcome = p.memory.journal.find((entry) => entry.type === "failure" && entry.at === (s.day - 1) * 24 + s.hour);
    $("reason").textContent = outcome ? p.reason + " · " + outcome.message : p.reason;
    showFollow();
  }
  async function persist(explicit = false) {
    if (!saves?.writable) return;
    const capturedTick = ticks;
    const begin = performance.now();
    const raw = snapshot(game);
    duration("sérialisation", begin);
    try {
      const writing = performance.now();
      await saves.save(raw);
      duration("validationÉcriture", writing);
      savedTick = Math.max(savedTick, capturedTick);
      writeWarning = false;
      if (explicit) status.textContent = "Partie sauvegardée.";
    } catch (error) {
      writeWarning = true;
      status.textContent = "Sauvegarde impossible · " + error.message;
      refresh();
    }
  }
  function tick() {
    const begin = performance.now();
    game.step();
    duration("pasSimulation", begin);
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
    const interval = 600 / speed;
    map.setStepDuration(interval);
    timer = setInterval(tick, interval);
    refresh();
  }
  play.addEventListener("click", () => {
    if (timer) {
      pause();
      if (ticks !== savedTick) void persist();
    } else run();
  });
  $("speed").addEventListener("click", (e) => {
    speed = speed === 1 ? 4 : 1;
    e.target.textContent = "Vitesse ×" + speed;
    e.target.setAttribute("aria-pressed", String(speed === 4));
    if (timer) {
      clearInterval(timer);
      run();
    }
  });

  function showPlace(x, y) {
    map.center(x, y);
    showFollow();
  }
  $("zoom-out").onclick = () => { map.zoom(.78); showFollow(); };
  $("zoom-in").onclick = () => { map.zoom(1.28); showFollow(); };
  $("home").onclick = () => { map.reset(); showFollow(); };
  $("edge").onclick = () => showPlace(35, 33);
  $("ford").onclick = () => showPlace(50, 36);
  $("witness").onclick = () => {
    const { x, y } = position(witness.cell);
    showPlace(x, y);
  };
  $("remove-field").onclick = () => {
    game.removeField();
    ticks++;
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
  $("export").onclick = () => {
    const url = URL.createObjectURL(new Blob([snapshot(game)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "microcosme-foret-des-sources.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  importCopy.onchange = async () => {
    const file = importCopy.files[0];
    importCopy.value = "";
    if (!file || busy || !saves?.writable) return;
    pause();
    busy = true;
    refresh();
    try {
      const raw = await file.text();
      const candidate = restore(raw);
      if (!confirm("Ouvrir cette copie et la sauvegarder à la place de la partie active ? La copie actuelle sera conservée en secours.")) return;
      await saves.save(raw);
      map.reset();
      map.select(null);
      game = candidate;
      selected = null;
      portrait.replaceChildren();
      portrait.removeAttribute("data-resident");
      drawings.clear();
      await Promise.all([loadRoster(), map.loadActors()]);
      ticks = savedTick = 0;
      writeWarning = false;
      status.textContent = "Copie restaurée en pause.";
    } catch (error) {
      status.textContent = "Import impossible · " + error.message;
    } finally {
      busy = false;
      refresh();
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pause();
      if (ticks !== savedTick) void persist();
    }
  });
  window.addEventListener("pagehide", () => {
    pause();
    saves?.close();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) location.reload();
  });
  await loadRoster();
  if (saves?.writable && !saves.game) await persist();
  refresh();
  $("game").hidden = false;
  requestAnimationFrame(() => duration("premièreApparition", startup));

  if (measure) {
    globalThis.MicrocosmeMesures = {
      samples,
      snapshot: () => snapshot(game),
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
