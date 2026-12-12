import { W } from "../j01/territory.mjs";
import { node } from "../j01/readout.mjs";
import { directions } from "../cl-01/navigation.mjs";
import { duration } from "../j02/readout.mjs";

const el = (id) => document.getElementById(id);
const compassName = (code) => directions.find(([id]) => id === code)[3];
const places = { spring: "Source", shrub: "Arbuste", tree: "Arbre remarquable", rest: "Lieu de repos" };
const pauses = { sleep: "sommeil", night: "nuit", priority: "urgence concurrente", autonomous: "solution autonome" };

export function createVision() {
  const layer = el("visions");
  const controls = el("walk-duration");
  const marks = new Map();
  const badges = new Map();
  let ui, panel, draft, rose, selected, heading, hours, bounds;
  const world = () => ui.game().world;
  const api = () => world().guidance.prayerWorkshop;
  const orders = () => api().orders().filter((o) => o.mode === "vision" && !o.end);
  function name(id) {
    const site = world().guidance.objects().find((item) => item.id === id);
    if (!site || site.type === "rest") return places.rest;
    return places[site.type] + " " + id.split("-").at(-1);
  }

  function target(label, type, value, text = "") {
    const item = node("button", text, "vision-target " + type);
    item.type = "button";
    item.dataset[type] = value;
    item.setAttribute("aria-label", label);
    item.addEventListener("click", (event) => {
      if (event.detail === 0) tap(item);
    });
    return item;
  }

  function reset() {
    draft = rose = selected = heading = null;
    layer.replaceChildren();
    marks.clear();
    badges.clear();
    controls.hidden = true;
  }

  function begin(composition, update) {
    reset();
    draft = composition;
    panel = update;
    const { person } = draft;
    bounds = api().limits(person.id, "vision");
    hours = bounds.min;
    for (const point of api().landmarks(person.id)) {
      const item = target("Repère · " + name(point.id), "landmark", point.id);
      marks.set(point.id, { ...point, item });
      layer.append(item);
    }
    rose = node("div", undefined, "compass");
    rose.hidden = true;
    for (const [id, dx, dy, label] of directions) {
      const item = target(label, "bearing", id, id);
      const radius = 76 / Math.hypot(dx, dy);
      item.style.left = dx * radius + "px";
      item.style.top = dy * radius + "px";
      rose.append(item);
    }
    layer.append(rose);
    refresh();
  }

  function refresh() {
    draft.quote = null;
    const { person, prayer } = draft;
    for (const point of marks.values()) point.item.setAttribute("aria-pressed", String(selected === point));
    rose.hidden = controls.hidden = !selected;
    if (!selected) {
      panel(person.name + " · Choisir un repère", "Touchez un repère lumineux. Dézoomez pour voir plus loin.");
      return;
    }
    for (const item of rose.children) item.setAttribute("aria-pressed", String(item.dataset.bearing === heading));
    el("hours").value = hours + " h";
    controls.querySelector("[data-act=shorter]").disabled = hours <= bounds.min;
    controls.querySelector("[data-act=longer]").disabled = hours >= bounds.max;
    const title = person.name + " · " + name(selected.id);
    if (!heading) return panel(title, "Touchez une direction sur la rosace.");
    draft.settings = { landmark: selected.id, direction: heading, hours };
    const summary = title + " · " + compassName(heading);
    try {
      draft.quote = api().quote(person.id, "vision", draft.settings, prayer);
      panel(summary, `${hours} h de marche · ${draft.quote.cost} de puissance gelée (${bounds.hourly}/h)`);
    } catch (error) {
      panel(summary, error.message);
    }
  }

  function pick(point) {
    if (!point) return;
    selected = selected === point ? null : point;
    heading = null;
    if (selected) ui.map.focusCell(selected.cell);
    refresh();
  }

  function tap(item) {
    if (!item.isConnected || item.disabled) return;
    const { landmark, bearing, observer } = item.dataset;
    if (observer) return inspect(observer);
    if (!draft) return;
    if (landmark) pick(marks.get(landmark));
    if (bearing && selected) {
      heading = bearing;
      refresh();
    }
  }

  function change(delta) {
    if (!selected) return;
    hours = Math.min(bounds.max, Math.max(bounds.min, hours + delta));
    refresh();
  }

  function inspect(actor) {
    const person = world().state.people.find((p) => p.id === actor);
    const cards = orders().filter((order) => order.actor === actor).map((order) => {
      const { landmark, direction, hours } = order.settings;
      const track = order.tracks[actor];
      const remaining = hours * 60 - (track?.walked ?? 0);
      const phase = !track ? "En attente de réception" : track.phase === "approach" ?
        "Approche du repère" : "Marche directionnelle";
      const status = track?.suspended ? phase + " en pause · " + pauses[track.suspended.reason] :
        track && person.intention?.evidence?.cl !== order.id ? phase + " · en attente" : phase;
      const card = node("section", undefined, "evolution");
      card.append(node("strong", name(landmark) + " · " + compassName(direction)),
        node("p", status, "vision-state"),
        node("p", "Marche programmée · " + hours + " h"),
        node("p", "Marche restante · " + duration(remaining), "remaining"),
        node("p", "Puissance gelée · " + order.cost),
        node("p", "Expiration dans " + duration(order.until - world().state.time)));
      return card;
    });
    if (cards.length) ui.showDialog("Vision · " + person.name, cards);
  }

  function paint(project, scale, composing) {
    if (draft) {
      for (const { cell, item } of marks.values()) {
        const { x, y } = project({ x: cell % W + .5, y: Math.floor(cell / W) + .5 }, scale);
        item.style.left = x + "px";
        item.style.top = y + "px";
        item.style.setProperty("--size", Math.max(26, Math.min(60, scale * .88)) + "px");
        if (selected?.item === item) {
          rose.style.left = x + "px";
          rose.style.top = y + "px";
        }
      }
    }
    const actors = new Set(orders().map((order) => order.actor));
    for (const [id, badge] of badges) {
      if (actors.has(id)) continue;
      badges.delete(id);
      badge.remove();
    }
    for (const actor of actors) {
      if (!badges.has(actor)) {
        const person = world().state.people.find((p) => p.id === actor);
        const item = target("Vision de " + person.name, "observer", actor, "◉");
        badges.set(actor, item);
        layer.prepend(item);
      }
      badges.get(actor).disabled = composing;
    }
  }

  return {
    begin, tap, reset, paint,
    get choosing() { return Boolean(draft); },
    pickCell(cell) { pick([...marks.values()].find((point) => point.cell === cell)); },
    position(actor, point, zoom) {
      const badge = badges.get(actor);
      if (!badge) return;
      badge.style.left = point.x + "px";
      badge.style.top = point.y - 27 * zoom - 17 + "px";
    },
    actions(options) {
      ui = options;
      return { shorter: () => change(-1), longer: () => change(1), "inspect-vision": inspect };
    },
  };
}
