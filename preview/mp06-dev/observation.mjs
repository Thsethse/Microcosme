import { area, position, places, resources as inherited } from "../mp03-dev/territory.mjs";
import { matters } from "../mp04-dev/genesis.mjs";
import {
  bodySummary, chronicle, criticalNotice, elementName, eventLabel, explain, individualResource, moment, objectiveResource,
  perception, precise, spatialKnowledge, worldElements,
} from "./projection.mjs";
import { createNotices } from "./notices.mjs";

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
const icon = { eat: "◆", drink: "◉", rest: "Ⅱ", explore: "◇", wait: "…" };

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

export function createObservation({ map, drawings, refresh, getSession, enterScene, exitScene, selectResident }, extension) {
  const layer = $("knowledge-layer");
  layer.width = area.width;
  layer.height = area.height;
  const brush = layer.getContext("2d");
  const modal = $("person-scene");
  const resourceButtons = new Map();
  const localMarkers = new Map();
  const notices = createNotices(refresh);
  const alertList = $("alert-list");
  let alertPerson;
  let explaining = false;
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
  const preference = () => (extension?.preferenceKey ?? "microcosme-mp06-r02-observation:") + getSession().story.id;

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
    setExplanation(false);
    closeAlerts();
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
    setExplanation(false);
    closeAlerts();
    setContemplation(false);
    toggleMenu(false);
    lastView = undefined;
    for (const { button } of resourceButtons.values()) button.remove();
    resourceButtons.clear();
    const current = world();
    notices.reset(current?.autonomy.nextEvent ?? 1);
    for (const marker of localMarkers.values()) marker.remove();
    localMarkers.clear();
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

  function pick(cell, id) {
    if (!visible || !world()) return;
    const elements = worldElements(world().state, cell);
    const element = elements.find((entry) => entry.id === id) ?? elements[0];
    if (!element) return;
    setContemplation(false);
    closeAlerts();
    activeCell = cell;
    activeElement = element.id;
    refresh();
  }

  function restoreInspection({ cell, element }) {
    activeCell = cell;
    activeElement = element;
    refresh();
  }

  function setResourceTargets(state) {
    const all = [...Object.values(state.resources), ...inherited];
    const present = new Set(all.map(({ cell }) => cell));
    for (const [cell, { button }] of resourceButtons) {
      if (!present.has(cell)) {
        button.remove();
        resourceButtons.delete(cell);
        lastView = undefined;
      }
    }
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
      lastView = undefined;
    }
  }

  function resourcePanel(person, seen, events) {
    const options = worldElements(world().state, activeCell);
    const element = options.find((entry) => entry.id === activeElement);
    if (!element) {
      write("element-name", "Élément indisponible");
      $("element-choice").hidden = true;
      $("individual-panel").hidden = true;
      rows("objective-facts", [["Sur la carte", "Cet élément n’est plus présent à cet endroit."]]);
      return;
    }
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
    write("subject-intent", info.intention);
    write("motive", person.intention ? info.motive : "Dernière décision · " + info.motive);
    rows("quick-facts", [["En cours", info.action],
      ...(info.change ? [["Transition", info.change]] : []),
      ...(info.actionOutcome ? [[info.actionOutcome.label, info.actionOutcome.text]] :
        info.last ? [["Dernier résultat", info.last]] : []),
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
      closeAlerts();
      for (const marker of localMarkers.values()) marker.hidden = true;
      return;
    }
    const { state, autonomy } = current;
    notices.update(autonomy.events);
    const seen = person && perception(current, person);
    setResourceTargets(state);
    const info = person && read(person, current);
    signal = info;
    updateSignal(person);
    if (activeElement) resourcePanel(person, seen, autonomy.events);
    else if (person && subjectOpen) subjectPanel(person, info);
    updateAlerts(state.people);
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
    const shown = [];
    for (const actor of people) {
      const notice = !contemplating && !map.following && (notices.local.get(actor.id) ??
        extension?.notice(actor.id, world()));
      let marker = localMarkers.get(actor.id);
      if (!notice) {
        if (marker) marker.hidden = true;
        continue;
      }
      if (!marker) {
        marker = document.createElement("span");
        marker.className = "local-event";
        $("local-events").append(marker);
        localMarkers.set(actor.id, marker);
      }
      const point = project(actor.pos, camera);
      marker.hidden = shown.length === 2 || point.x < .13 || point.x > .87 || point.y < .21 || point.y > .89 ||
        shown.some((other) => Math.abs(point.x - other.x) < .24 && Math.abs(point.y - other.y) < .11);
      if (!marker.hidden) {
        if (marker.textContent !== notice.text) marker.textContent = notice.text;
        locate(marker, point);
        shown.push(point);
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

  function updateSignal(person) {
    if (!signal) { badgeContent = false; return; }
    const action = signal.phase && !["move", "wait"].includes(signal.phase);
    const intention = signal.family;
    const result = notices.results.get(person.id);
    const outcome = $("signal-result");
    if (result && result.id !== lastResult) {
      // Restart the entry animation only when a new fact arrives.
      outcome.replaceChildren(document.createTextNode(result.text));
      outcome.getAnimations().forEach((animation) => { animation.currentTime = 0; animation.play(); });
    }
    lastResult = result?.id;
    outcome.hidden = !result;
    const glyph = signal.glyph ?? icon[signal.family];
    display("signal-intent", intention ? `${glyph} ${signal.intention}` : "");
    $("signal-action").hidden = !action;
    $("signal-action").dataset.family = signal.family ?? "";
    if (action) write("signal-execution", `${glyph} ${signal.action}`);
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
    const facts = {
      etat: data.trend ? [["Activité", data.trend]] : [],
      aptitudes: [["Marche commune", "5 min simulées par case orthogonale à pleine capacité"],
        ["Mobilité actuelle", data.ability === 1 ? "Pleine capacité" : data.ability === 0 ? "Aucune" : "Réduite par l’état physique"],
        ["Portée commune", `${data.reach} cases · les obstacles limitent la vue`],
        ["Dernier relevé", sceneSeen ? `${moment(sceneSeen.at)} · ${sceneSeen.cells.length} cases relevées` : "Indisponible"]],
      savoir: [["Cases découvertes", Object.keys(memory.terrain).length],
        ["Lieux d’intérêt mémorisés", Object.keys(memory.places).length]],
      vecu: [],
    };
    $("person-reserves").hidden = topic !== "etat";
    if (topic === "etat") gauges(data.gauges);
    $("person-knowledge").hidden = topic !== "savoir";
    $("person-chronicle").hidden = topic !== "vecu" || Boolean(extension?.customChronicle);
    write("topic-title", extension?.topics?.[topic] ?? topics[topic]);
    rows("topic-facts", facts[topic] ?? []);
    $("person-values").hidden = topic !== "etat";
    rows("person-technical", data.reserves);
    extension?.topic(topic, person, world());
    for (const button of modal.querySelectorAll("[data-body-topic]")) {
      button.setAttribute("aria-pressed", String(button.dataset.bodyTopic === topic));
    }
  }

  function showKnowledge(current, person) {
    const { places: known, effects, categories } = person.memory;
    const nameOf = (id, type) => elementName({ id, type }) ?? "Lieu d’expérience";
    const observations = Object.entries(known).map(([id, entry]) => {
      const { x, y } = position(entry.cell);
      const status = entry.status === "available" ? "disponible" : "indisponible";
      const inSight = sceneSeen?.current && sceneSeen.resources.includes(id);
      return `${nameOf(id, entry.type)} (${x}, ${y}) · ${moment(entry.at)} · ${status}` +
        (inSight ? " au dernier relevé" : " alors · état actuel incertain");
    });
    const direct = Object.values(effects).map((entry) => {
      const type = known[entry.source]?.type;
      return `${nameOf(entry.source, type)} · ${precise(entry.estimate)} estimés à ${moment(entry.at)} · ${entry.count} expérience(s)`;
    });
    if (categories.ground) {
      const { firstAt, at, count, estimate } = categories.ground;
      direct.push(`Repos · ${precise(estimate)} d’énergie estimés par heure · ${count} expérience(s) depuis ${moment(firstAt)} · estimation du ${moment(at)}`);
    }
    const history = current.autonomy.events.filter((event) => event.actor === person.id &&
      ["experiment", "learning", "confirmation"].includes(event.type)).slice(-5).reverse();
    const groups = [
      ["Éléments identifiés", observations],
      ["Effets expérimentés", direct],
      ["Évolution récente du savoir", history.map((event) => `${moment(event.at)} · ${eventLabel(event)}`)],
    ];
    $("person-knowledge").replaceChildren(...groups.map(([title, lines]) => {
      const section = document.createElement("section");
      const heading = document.createElement("h4");
      heading.textContent = title;
      const list = document.createElement("ul");
      for (const line of lines.length ? lines : ["Aucune information conservée."]) {
        const item = document.createElement("li");
        item.textContent = line;
        list.append(item);
      }
      section.append(heading, list);
      return section;
    }));
  }

  function setExplanation(open) {
    explaining = open;
    $("explanation").hidden = !open;
    $("signal-intent").setAttribute("aria-expanded", String(open));
    $("subject-intent").setAttribute("aria-expanded", String(open));
    if (!open) $("causal-panel").open = false;
  }

  $("signal-intent").onclick = () => {
    subjectOpen = true;
    activeCell = undefined;
    activeElement = undefined;
    setExplanation(true);
    refresh();
    $("subject-intent").focus({ preventScroll: true });
    $("explanation").scrollIntoView({ block: "nearest" });
  };
  $("subject-intent").onclick = () => setExplanation(!explaining);

  function closeAlerts() {
    alertPerson = undefined;
    alertList.hidden = true;
    $("ambient-alert").setAttribute("aria-expanded", "false");
  }

  function updateAlerts(people) {
    const alerts = people.flatMap((actor) => {
      const fact = criticalNotice(actor);
      return fact && (!actor.death || notices.deaths.has(actor.id)) ? [{ actor, ...fact }] : [];
    });
    const summary = alerts.length === 1 ? `! ${alerts[0].actor.name} · ${alerts[0].short}` : `! Alertes critiques (${alerts.length})`;
    const alert = $("ambient-alert");
    alert.hidden = alerts.length === 0;
    if (!alerts.length) {
      closeAlerts();
      return;
    }
    write("ambient-alert", summary);
    if (alertList.hidden) return;
    const key = JSON.stringify([alertPerson, alerts.map(({ actor, short }) => [actor.id, short])]);
    if (lastContents.get(alertList) === key) {
      const selected = alerts.find(({ actor }) => actor.id === alertPerson);
      if (selected) write("alert-detail", selected.detail);
      return;
    }
    lastContents.set(alertList, key);
    alertList.replaceChildren(...alerts.map(({ actor, short, detail }) => {
      const row = document.createElement("div");
      const item = document.createElement("button");
      item.type = "button";
      item.textContent = `${actor.name} · ${short}`;
      item.setAttribute("aria-expanded", String(actor.id === alertPerson));
      item.onclick = () => { alertPerson = actor.id === alertPerson ? undefined : actor.id; updateAlerts(actors()); };
      row.append(item);
      if (actor.id === alertPerson) {
        const facts = document.createElement("p");
        facts.id = "alert-detail";
        facts.textContent = detail;
        const join = document.createElement("button");
        join.type = "button";
        join.textContent = "Rejoindre sur la carte";
        join.onclick = () => selectResident(actor.id);
        row.append(facts, join);
      }
      return row;
    }));
  }

  $("ambient-alert").onclick = () => {
    if (!alertList.hidden) closeAlerts();
    else {
      alertList.hidden = false;
      $("ambient-alert").setAttribute("aria-expanded", "true");
      updateAlerts(actors());
    }
  };

  function openPerson(person = followed(), topic = "etat") {
    if (!person || !modal.open && !enterScene({ fromWorld: Boolean(extension?.openFromWorld) })) return false;
    scenePerson = person;
    const current = world();
    sceneSeen = perception(current, person);
    const info = read(person, current);
    $("person-title").textContent = person.name;
    $("person-time").textContent = moment(current.state.time) + " · Pause";
    display("person-alerts", $("ambient-alert").hidden ? "" : $("ambient-alert").textContent);
    $("person-origin").textContent = `${places.find(({ id }) => id === person.origin.place).name} · ${matters[person.origin.matter]}`;
    $("person-body").replaceChildren(drawings.draw(person.resident, "pawn"));
    $("person-values").open = false;
    $("person-tech").open = false;
    rows("person-cause", [["Intention", info.intention], ["Action", info.action], ["Motivation", info.motive],
      ...info.causal]);
    showKnowledge(current, person);
    const history = chronicle(person);
    entries("person-chronicle", history.length ? history.map(({ at, title, detail }) =>
      [moment(at), detail || title].join(" · ")) : ["Aucune expérience significative conservée dans cette chronique."]);
    showTopic(topic);
    if (!modal.open) modal.showModal();
    return true;
  }
  $("open-person").onclick = () => openPerson();
  function read(person, current) {
    const info = explain(person, current, current.autonomy.events);
    return extension?.explain(person, current, info) ?? info;
  }
  $("close-person").onclick = () => modal.close();
  modal.addEventListener("close", () => {
    if (!modal.open) scenePerson = undefined;
    exitScene();
  });
  for (const button of modal.querySelectorAll("[data-body-topic]")) button.onclick = () => showTopic(button.dataset.bodyTopic);

  function setContemplation(value) {
    contemplating = value;
    if (value) closeAlerts();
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
  $("close-subject").onclick = () => { subjectOpen = false; setExplanation(false); refresh(); $("inspect-follow").focus(); };
  $("inspect-follow").onclick = () => { subjectOpen = true; activeCell = undefined; activeElement = undefined; refresh(); };
  $("stop-follow").onclick = () => {
    map.select(null, false);
    storeFollow(null);
    refresh();
  };
  $("close-element").onclick = () => restoreInspection({});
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

  return { pick, paint, openPerson, followState, restored, followed: followedNow, refresh: refreshObservation,
    inspection: () => ({ cell: activeCell, element: activeElement }), restoreInspection };
}
