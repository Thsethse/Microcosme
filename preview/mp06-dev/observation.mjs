import { area, position, places, resources as inherited } from "../mp03-dev/territory.mjs";
import { vitalCritical } from "../mp05-dev/biology.mjs";
import { matters } from "../mp04-dev/genesis.mjs";
import {
  bodySummary, chronicle, elementName, eventLabel, explain, individualResource, moment, objectiveResource,
  perception, precise, spatialKnowledge, worldElements,
} from "./projection.mjs";

const $ = (id) => document.getElementById(id);
const lastContents = new WeakMap();

function rows(id, values) {
  const list = $(id);
  const key = JSON.stringify(values);
  if (lastContents.get(list) === key) return;
  lastContents.set(list, key);
  list.replaceChildren(...values.map(([label, value]) => {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const answer = document.createElement("dd");
    term.textContent = label;
    answer.textContent = value;
    row.append(term, answer);
    return row;
  }));
}

function entries(id, values) {
  const list = $(id);
  const key = JSON.stringify(values);
  if (lastContents.get(list) === key) return;
  lastContents.set(list, key);
  list.replaceChildren(...values.map((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    return item;
  }));
}

const topics = { etat: "Réserves et santé", aptitudes: "Mobilité et perception", savoir: "Ce qu’il connaît", vecu: "Chronique personnelle" };
const icon = { eat: "◆", drink: "◉", rest: "☾", explore: "◇", wait: "⏸", move: "↗" };

function write(id, text) {
  const node = $(id);
  if (node.textContent !== text) node.textContent = text;
}

function display(id, text) {
  $(id).hidden = !text;
  if (text) write(id, text);
}

function gauges(data) {
  $("person-reserves").replaceChildren(...data.map(({ name, value, text }) => {
    const row = document.createElement("div");
    row.className = "reserve-row";
    const label = document.createElement("strong");
    label.textContent = name;
    const description = document.createElement("span");
    description.textContent = text;
    const meter = document.createElement("meter");
    meter.setAttribute("aria-label", name);
    meter.max = 100;
    meter.value = value;
    row.append(label, description, meter);
    return row;
  }));
}

export function createObservation({ map, drawings, refresh, getSession, enterScene, exitScene }) {
  const layer = $("knowledge-layer");
  layer.width = area.width;
  layer.height = area.height;
  const brush = layer.getContext("2d");
  const modal = $("person-scene");
  const resourceButtons = new Map();
  let activeElement;
  let activeCell;
  let fog = true;
  let folded = false;
  let visible = false;
  let subjectOpen = true;
  let contemplating = false;
  let badgeContent = false;
  let issue = "";
  let lastFog;
  let lastFrame;
  let lastView;
  let signal;
  let lastResult;
  let scenePerson;
  let sceneSeen;

  const world = () => getSession().world;
  const actors = () => world()?.state.people ?? [];
  const followed = () => actors().find(({ id }) => id === map.following);
  const preference = () => "microcosme-mp06-r02-observation:" + getSession().story.id;

  function storeFollow(id) {
    try {
      if (id) localStorage.setItem(preference(), id);
      else localStorage.removeItem(preference());
    } catch { /* The presentation remains usable when preference storage is unavailable. */ }
  }

  function followedNow(id) {
    activeElement = undefined;
    activeCell = undefined;
    issue = "";
    subjectOpen = true;
    setContemplation(false);
    storeFollow(id);
  }

  function followState() {
    const subject = followed();
    $("stop-follow").hidden = !subject;
    $("inspect-follow").hidden = !subject || subjectOpen && !activeElement;
    const message = subject ? (map.suspended ? "Caméra libre · cible " : "Suivi de ") + subject.name : issue;
    if ($("follow-state").textContent !== message) $("follow-state").textContent = message;
    write("home", subject ? "Recentrer" : "Vue d’ensemble");
  }

  function restored() {
    activeElement = undefined;
    activeCell = undefined;
    issue = "";
    lastFog = undefined;
    subjectOpen = true;
    setContemplation(false);
    toggleMenu(false);
    lastView = undefined;
    for (const { button } of resourceButtons.values()) button.remove();
    resourceButtons.clear();
    const current = world();
    if (!current) return;
    current.observe(); // Start collecting ephemeral sensory readings.
    let id;
    try { id = localStorage.getItem(preference()); } catch { return; }
    if (!id) return;
    if (actors().some((person) => person.id === id)) {
      map.select(id, false);
      map.follow(id, true);
    } else {
      issue = "Cible de suivi indisponible dans cette partie.";
      storeFollow(null);
    }
  }

  function pick(cell) {
    if (!visible || !world()) return;
    const [element] = worldElements(world().state, cell);
    if (!element) return;
    setContemplation(false);
    activeCell = cell;
    activeElement = element.id;
    refresh();
  }

  function setResourceTargets(state) {
    const all = [...Object.values(state.resources), ...inherited];
    for (const entry of all) {
      if (resourceButtons.has(entry.cell)) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "target";
      button.dataset.cell = entry.cell;
      button.dataset.resource = entry.id;
      button.setAttribute("aria-label", "Inspecter " + elementName({ ...entry, type: entry.type ?? entry.kind }).toLowerCase());
      button.setAttribute("aria-controls", "element-panel");
      button.onclick = () => pick(entry.cell);
      $("resource-targets").append(button);
      resourceButtons.set(entry.cell, { button, point: position(entry.cell) });
    }
  }

  function resourcePanel(person, seen, events) {
    const options = worldElements(world().state, activeCell);
    const element = options.find((entry) => entry.id === activeElement);
    if (!element) return;
    const select = $("element-id");
    const values = options.map((entry) => entry.id);
    if (JSON.stringify([...select.options].map((item) => item.value)) !== JSON.stringify(values)) {
      select.replaceChildren(...options.map((entry) => new Option(elementName(entry), entry.id)));
    }
    $("element-choice").hidden = values.length < 2;
    select.value = activeElement;
    $("element-name").textContent = elementName(element);
    rows("objective-facts", objectiveResource(element));
    $("individual-panel").hidden = !person;
    if (person) {
      $("individual-title").textContent = "Ce que sait " + person.name;
      rows("individual-facts", individualResource(element, person, seen, events));
    }
  }

  function subjectPanel(person, info) {
    write("subject-name", person.name);
    rows("quick-facts", [["Intention", info.intention], ["Action", info.action],
      [person.intention ? "Motivation retenue" : "Dernière motivation connue", info.motive],
      ...(info.last ? [["Dernier résultat", info.last]] : []),
      ...(info.restElapsed !== undefined ? [["Temps effectif de repos", info.restElapsed + " min"]] : [])]);
    rows("causal-facts", info.causal.length ? info.causal : [["Trace", "Détail non disponible"]]);
    entries("recent-events", info.recent.length ? info.recent.map((event) => `${moment(event.at)} · ${event.title}`) :
      ["Aucune transition significative conservée"]);
    $("progress-box").hidden = !info.progress;
    if (info.progress) {
      const { elapsed, duration } = info.progress;
      $("action-progress").max = duration;
      $("action-progress").value = elapsed;
      $("progress-label").textContent = `${info.action} · ${precise(elapsed)} / ${duration} min simulées`;
    }
  }

  function refreshObservation(view) {
    visible = view.visible;
    const current = world();
    const person = followed();
    $("portrait-strip").hidden = !visible || contemplating;
    $("contemplate").hidden = !visible;
    $("residents").hidden = !visible || folded;
    $("fog-key").hidden = !visible || !fog || contemplating;
    write("fog-key", person ? "Découvertes de " + person.name +
      " · clair : découvert · vert : perçu · voilé : inconnu" :
      "Découvertes cumulées · clair : découvert · voilé : inconnu");
    $("fog").hidden = !visible;
    followState();
    $("subject-panel").hidden = !visible || !person || !subjectOpen || Boolean(activeElement);
    $("element-panel").hidden = !visible || !activeElement;
    $("resource-targets").hidden = !visible;
    if (!visible) {
      layer.hidden = true;
      $("actor-signal").hidden = true;
      $("ambient-alert").hidden = true;
      return;
    }
    const { state, autonomy } = current;
    const seen = person && perception(current, person);
    setResourceTargets(state);
    const info = person && explain(person, current, autonomy.events);
    signal = info;
    updateSignal();
    if (activeElement) resourcePanel(person, seen, autonomy.events);
    else if (person && subjectOpen) subjectPanel(person, info);
    const alerts = state.people.flatMap((actor) => {
      if (actor.death) return state.time - actor.death.at <= 12 ? [`${actor.name} · décès`] : [];
      if (actor === person) return [];
      const critical = vitalCritical(actor.body).map((need) => need === "water" ? "soif" : "faim");
      return critical.length ? [`${actor.name} · ${critical.join(" et ")} critique`] : [];
    });
    display("ambient-alert", alerts.length ? "! " + alerts.join(" · ") : "");
    const key = `${state.time}:${person?.id ?? ""}:${fog}`;
    if (fog && key !== lastFog) {
      lastFog = key;
      const known = spatialKnowledge(state.people, person?.id);
      brush.fillStyle = "rgba(14, 33, 38, .56)";
      brush.clearRect(0, 0, area.width, area.height);
      brush.fillRect(0, 0, area.width, area.height);
      for (const cell of known) {
        const { x, y } = position(cell);
        brush.clearRect(x - area.x, y - area.y, 1, 1);
      }
      if (seen?.current) {
        brush.fillStyle = "rgba(149, 219, 148, .28)";
        for (const cell of seen.cells) {
          const { x, y } = position(cell);
          brush.fillRect(x - area.x, y - area.y, 1, 1);
        }
      }
    }
    layer.hidden = !fog;
    map.repaint();
  }

  const project = (point, camera) => ({
    x: (point.x + .5 - camera.x) / camera.width,
    y: (point.y + .5 - camera.y) / camera.height,
  });
  const locate = (node, { x, y }) => {
    node.style.left = `${x * 100}%`;
    node.style.top = `${y * 100}%`;
  };
  function paint(camera, people) {
    if (!visible) return;
    const frame = Object.values(camera).join();
    if (lastFrame !== frame || lastView !== resourceButtons.size) {
      lastFrame = frame;
      lastView = resourceButtons.size;
      layer.style.left = `${(area.x - camera.x) / camera.width * 100}%`;
      layer.style.top = `${(area.y - camera.y) / camera.height * 100}%`;
      layer.style.width = `${area.width / camera.width * 100}%`;
      layer.style.height = `${area.height / camera.height * 100}%`;
      for (const { button, point } of resourceButtons.values()) {
        const projected = project(point, camera);
        button.hidden = projected.x < .03 || projected.x > .97 || projected.y < .03 || projected.y > .97;
        if (!button.hidden) locate(button, projected);
      }
    }
    const target = people.find(({ id }) => id === map.following);
    const badge = $("actor-signal");
    const point = target && project(target.pos, camera);
    const head = point && point.y - 51 / (camera.height * 32);
    badge.hidden = !badgeContent || !point || point.x < 0 || point.x > 1 || head < .1 || point.y > 1.07;
    if (!badge.hidden) {
      badge.style.left = `clamp(120px, ${point.x * 100}%, calc(100% - 120px))`;
      badge.style.top = `${head * 100}%`;
    }
  }

  function updateSignal() {
    if (!signal) { badgeContent = false; return; }
    const critical = signal.signal?.type === "critical";
    const action = !critical && signal.phase;
    const intention = !critical && signal.family;
    const result = critical ? { id: signal.signal.text, text: "! " + signal.signal.text } : signal.result;
    const outcome = $("signal-result");
    if (result && result.id !== lastResult) {
      // Restart the entry animation only when a new fact arrives.
      outcome.replaceChildren(document.createTextNode(result.text));
      outcome.getAnimations().forEach((animation) => { animation.currentTime = 0; animation.play(); });
    }
    lastResult = result?.id;
    outcome.hidden = !result;
    outcome.dataset.critical = String(critical);
    display("signal-intent", intention ? `${icon[signal.family]} ${signal.intention}` : "");
    $("signal-action").hidden = !action;
    $("signal-action").dataset.family = signal.family ?? "";
    if (action) write("signal-execution", `${icon[signal.phase === "move" ? "move" : signal.family]} ${signal.action}`);
    const progress = $("signal-progress");
    progress.hidden = !action || !signal.progress;
    if (!progress.hidden) {
      progress.max = signal.progress.duration;
      progress.value = signal.progress.elapsed;
    }
    badgeContent = Boolean(result || action || intention);
  }

  function showTopic(topic) {
    if (!scenePerson) return;
    const person = scenePerson;
    const data = bodySummary(person);
    const memory = person.memory;
    const { biology } = person.resident;
    const facts = {
      etat: data.trend ? [["Activité", data.trend]] : [],
      aptitudes: [["Mobilité actuelle", data.ability === 1 ? "Pleine capacité" : data.ability === 0 ? "Aucune" : "Réduite par l’état physique"],
        ["Portée commune", `${data.reach} cases · les obstacles limitent la vue`],
        ["Dernier relevé", sceneSeen ? `${moment(sceneSeen.at)} · ${sceneSeen.cells.length} cases relevées` : "Indisponible"]],
      savoir: [["Cases découvertes", Object.keys(memory.terrain).length],
        ["Lieux d’intérêt mémorisés", Object.keys(memory.places).length]],
      vecu: [],
    };
    $("person-reserves").hidden = topic !== "etat";
    if (topic === "etat") gauges(data.gauges);
    $("person-knowledge").hidden = topic !== "savoir";
    $("person-chronicle").hidden = topic !== "vecu";
    write("topic-title", topics[topic]);
    rows("topic-facts", facts[topic]);
    rows("person-technical", [...data.reserves, ["Capacité effective", `${Math.round(data.ability * 100)} %`],
      ["Pigmentation du modèle", precise(biology.skin.pigmentation)],
      ["Largeur des yeux du modèle", precise(biology.face.eyes.width)],
      ["Acuité visuelle individuelle", "Non simulée"]]);
    for (const button of modal.querySelectorAll("[data-body-topic]")) {
      button.setAttribute("aria-pressed", String(button.dataset.bodyTopic === topic));
    }
  }

  $("open-person").onclick = () => {
    const person = followed();
    if (!person || !enterScene()) return;
    scenePerson = person;
    const current = world();
    sceneSeen = perception(current, person);
    const info = explain(person, current, current.autonomy.events);
    $("person-title").textContent = person.name;
    $("person-time").textContent = moment(current.state.time) + " · Pause";
    $("person-origin").textContent = `${places.find(({ id }) => id === person.origin.place).name} · ${matters[person.origin.matter]}`;
    $("person-body").replaceChildren(drawings.draw(person.resident, "pawn"));
    rows("person-cause", [["Intention", info.intention], ["Action", info.action], ["Motivation", info.motive],
      ...info.causal, ["Identité persistante", person.id]]);
    const { places: known, effects, categories } = person.memory;
    const nameOf = (id) => id.startsWith("sol:") ? "Sol de repos" : current.state.resources[id] ?
      elementName(current.state.resources[id]) : "Lieu d’expérience";
    const transitions = current.autonomy.events.filter((event) => event.actor === person.id &&
      ["experiment", "confirmation"].includes(event.type)).slice(-4).reverse();
    entries("person-knowledge", [
      ...Object.entries(known).map(([id, entry]) => `${elementName({ ...entry, id })} · ${moment(entry.at)} · observation`),
      ...Object.values(effects).slice(-12).map((entry) =>
        `Expérience directe · ${moment(entry.at)} · ${nameOf(entry.source)}`),
      ...(categories.ground ? ["Le repos lui permet de reprendre des forces."] : []),
      ...transitions.map((event) => `${moment(event.at)} · ${eventLabel(event)}`),
    ]);
    const history = chronicle(person, current.autonomy.events);
    entries("person-chronicle", history.length ? history.map(({ at, title, detail }) =>
      [moment(at), detail || title].join(" · ")) : ["Aucune expérience significative conservée dans cette chronique."]);
    showTopic("etat");
    modal.showModal();
  };
  $("close-person").onclick = () => modal.close();
  modal.addEventListener("close", () => { scenePerson = undefined; exitScene(); });
  for (const button of modal.querySelectorAll("[data-body-topic]")) button.onclick = () => showTopic(button.dataset.bodyTopic);

  function setContemplation(value) {
    contemplating = value;
    $("world").classList.toggle("contemplating", value);
    $("contemplate").setAttribute("aria-pressed", String(value));
    write("contemplate", value ? "Revenir aux commandes" : "Contempler");
  }
  $("contemplate").onclick = () => {
    if (!contemplating) {
      map.select(null, false);
      storeFollow(null);
      activeCell = undefined;
      activeElement = undefined;
    }
    setContemplation(!contemplating);
    toggleMenu(false);
    refresh();
  };
  function toggleMenu(open) {
    $("game-menu").hidden = !open;
    $("menu-toggle").setAttribute("aria-expanded", String(open));
  }
  $("menu-toggle").onclick = () => toggleMenu($("game-menu").hidden);
  $("close-menu").onclick = () => { toggleMenu(false); $("menu-toggle").focus(); };
  $("game-menu").addEventListener("keydown", (event) => {
    if (event.key === "Escape") $("close-menu").click();
  });
  $("close-subject").onclick = () => { subjectOpen = false; refresh(); $("inspect-follow").focus(); };
  $("inspect-follow").onclick = () => { subjectOpen = true; activeCell = undefined; activeElement = undefined; refresh(); };
  $("stop-follow").onclick = () => {
    map.select(null, false);
    storeFollow(null);
    refresh();
  };
  $("close-element").onclick = () => { activeCell = undefined; activeElement = undefined; refresh(); };
  $("element-id").onchange = (event) => { activeElement = event.target.value; refresh(); };
  $("fog").onclick = () => {
    fog = !fog;
    $("fog").setAttribute("aria-pressed", String(fog));
    refresh();
  };
  $("toggle-roster").onclick = (event) => {
    folded = !folded;
    const button = event.currentTarget;
    button.setAttribute("aria-expanded", String(!folded));
    button.textContent = folded ? "Afficher les portraits" : "Masquer les portraits";
    refresh();
  };

  return { pick, paint, followState, restored, followed: followedNow, refresh: refreshObservation };
}
