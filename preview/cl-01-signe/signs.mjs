import { W, H } from "../j01/territory.mjs";
import { button, node } from "../j01/readout.mjs";
import { duration } from "../j02/readout.mjs";
import { directions, route } from "../cl-01/navigation.mjs";

const el = (id) => document.getElementById(id);
const control = (action) => document.querySelector(`[data-act="${action}"]`);
const center = (cell) => ({ x: cell % W + .5, y: Math.floor(cell / W) + .5 });
const colors = ["#ffda78", "#82f6ff", "#ffadcf", "#a9fa98", "#cdb4ff"];

function destinationName({ world, territory }, cell) {
  const site = world.guidance.objects().find((item) => item.cell === cell && item.active !== false);
  const names = { spring: "Source", shrub: "Arbuste", rest: "Lieu de repos", tree: "Arbre remarquable" };
  const land = { g: "Prairie", f: "Sous-bois", c: "Clairière", o: "Sanctuaire" };
  const { x, y } = center(cell);
  const region = [y < H / 3 ? "nord" : y > H * 2 / 3 ? "sud" : "",
    x < W / 3 ? "ouest" : x > W * 2 / 3 ? "est" : ""].filter(Boolean).join("-") || "centre";
  return (names[site?.type] ?? land[territory.data.tiles[cell]] ?? "Terrain") + " · " + region;
}

export function createSigns(vision, gift, exaltation) {
  const composers = { gift, exaltation };
  let ui, draft;
  const lights = el("lights");
  const paths = new WeakMap();
  const elements = new Map();
  const world = () => ui.game().world;
  const workshop = () => world().guidance.prayerWorkshop;
  const inhabitant = (id) => world().state.people.find((person) => person.id === id);
  const active = () => workshop().orders().filter((order) => order.mode === "sign" && !order.end);

  const supports = (mode) => mode === "sign" || mode === "vision" && vision || composers[mode];

  function panel(title, hint) {
    el("step").textContent = title;
    el("hint").textContent = hint;
    control("validate-actor").hidden = !draft.person || draft.placing;
    control("confirm-sign").hidden = !draft.quote;
    ui.map.refresh();
  }

  function toggle(value) {
    el("world").classList.toggle("composing", value);
    el("composer").hidden = !value;
    for (const item of document.querySelectorAll(".skills button, .panel-button")) {
      item.disabled = value;
      if (supports(item.dataset.value)) {
        item.setAttribute("aria-pressed", String(value && item.dataset.value === draft.mode));
      }
    }
  }

  function start(person, episode, returnToPrayer, mode = "sign") {
    if (draft) return;
    if (world().autonomy.extinction) return ui.tell("Aucun habitant ne peut recevoir cette intervention.");
    draft = { mode, title: { vision: "Vision", sign: "Signe", gift: "Don", exaltation: "Exaltation" }[mode], key: crypto.randomUUID(), prayer: episode?.open.id ?? null, returnToPrayer };
    toggle(true);
    ui.refresh();
    ui.closeDialog();
    ui.select(null);
    if (person) {
      choose(person.id);
      validateActor();
    } else panel(draft.title + " · Choisir un habitant", "Touchez un habitant ou son portrait.");
  }

  function choose(id) {
    if (draft.placing) return;
    const person = inhabitant(id);
    if (!person || person.death) return;
    draft.person = person;
    ui.select(id);
    ui.map.closeUp();
    if (draft.mode === "vision" && !workshop().landmarks(id).length) {
      draft.person = null;
      return panel("Vision · " + person.name, "Aucun repère connu. Touchez un autre habitant.");
    }
    if (draft.mode === "exaltation" && !exaltation.available(person, workshop())) {
      draft.person = null;
      return panel("Exaltation · " + person.name, "Toutes les capacités sont déjà exaltées. Touchez un autre habitant.");
    }
    panel(draft.title + " · " + person.name, "Validez ce destinataire ou touchez un autre habitant.");
  }

  function validateActor() {
    if (!draft?.person || draft.placing) return;
    draft.placing = true;
    if (composers[draft.mode]) return composers[draft.mode].begin(draft, panel, world());
    if (draft.mode === "vision") return vision.begin(draft, panel);
    panel(draft.person.name + " · Choisir une destination", "Déplacez la carte et touchez une case accessible.");
  }

  function pick(destination) {
    if (!draft.placing) {
      const person = world().state.people.find((p) => p.pos === destination && !p.death);
      if (person) choose(person.id);
      return;
    }
    if (composers[draft.mode]) return;
    if (draft.mode === "vision") return vision.pickCell(destination);
    const { person, prayer } = draft;
    draft.quote = null;
    const title = "Signe · " + person.name;
    if (destination === null || !ui.game().territory.passable(destination) || destination === person.pos) {
      return panel(title, "Choisissez une autre case accessible.");
    }
    let quote;
    try {
      quote = workshop().quote(person.id, "sign", { destination }, prayer);
    } catch (error) {
      return panel(title, error.message);
    }
    draft.destination = destination;
    draft.quote = quote;
    panel(person.name + " → " + destinationName(ui.game(), destination),
      `${quote.markers.length} lueur${quote.markers.length > 1 ? "s" : ""} · ${quote.cost} de puissance · gel maximal ${duration(quote.duration)}`);
  }

  function finish(result) {
    if (!draft) return;
    const { returnToPrayer } = draft;
    composers[draft.mode]?.reset();
    if (draft.mode === "vision") vision.reset();
    draft = null;
    toggle(false);
    // Reopen the encounter before allowing the clock to resume.
    if (!result?.costs) returnToPrayer?.(result);
    ui.refresh(Boolean(result));
  }

  function confirm() {
    if (!draft?.quote) return;
    const { person, mode, settings, destination, prayer, key } = draft;
    const id = workshop().create(person.id, mode, settings ?? { destination }, prayer, key);
    const order = workshop().orders().find((item) => item.id === id);
    finish(order);
    if (!prayer && order.end?.reason === "unreceived") ui.tell(person.name + " n’a pas reçu la Vision.");
  }

  function inspect(light) {
    if (draft || !light.isConnected) return;
    const cell = Number(light.dataset.cell);
    const orders = active().filter((order) => order.markers.some((marker) => marker.cell === cell));
    if (!orders.some((order) => order.id === Number(light.dataset.order))) return;
    const cards = orders.map((order) => {
      const card = node("section", undefined, "evolution");
      const { destination } = order.settings;
      card.append(node("strong", "Signe · " + inhabitant(order.actor).name),
        node("p", "Destination · " + destinationName(ui.game(), destination)),
        node("p", "Durée restante · " + duration(order.until - world().state.time)),
        node("p", "Puissance gelée · " + order.cost),
        button("Voir la destination", "locate-sign", "", destination),
        button("Retirer le parcours", "remove-sign", "", order.id));
      card.style.borderTopColor = paths.get(order).color;
      return card;
    });
    ui.showDialog(orders.length === 1 ? "Parcours de signes" : "Parcours croisés",
      [...cards, button("Inspecter le terrain", "under-sign", "quiet", cell)]);
  }

  function lightFor(order, index, preview, color) {
    const key = (order.id ?? "preview-" + draft.destination) + ":" + index;
    if (!elements.has(key)) {
      const light = node("button", "✦", "lumen");
      light.append(node("b", "▲"), node("i"));
      light.addEventListener("click", (event) => {
        if (event.detail === 0) inspect(light);
      });
      const { cell, heading } = order.markers[index];
      light.classList.toggle("preview", preview);
      light.dataset.cell = cell;
      light.dataset.order = order.id ?? "preview";
      light.setAttribute("aria-label", preview ? "Aperçu du signe" : "Signe · " + inhabitant(order.actor).name);
      light.style.setProperty("--light", color);
      const angle = directions.findIndex(([id]) => id === heading);
      light.querySelector("b").hidden = angle < 0;
      light.style.setProperty("--angle", angle * 45 + "deg");
      light.querySelector("i").hidden = preview;
      lights.append(light);
      elements.set(key, light);
    }
    return elements.get(key);
  }

  // This layer reads the orders directly. The residents' local sight never
  // determines the god's view, and the layer writes nothing to the simulation.
  function paint(ctx, project, scale) {
    const orders = active();
    const proposal = draft?.mode === "sign" ? draft.quote : null;
    if (!orders.length && !proposal && !elements.size) return;
    const seen = new Set();
    const groups = new Map();
    const used = new Set();
    ctx.save();
    for (const order of [...orders, ...(proposal ? [proposal] : [])]) {
      const preview = order === proposal;
      if (!paths.has(order)) {
        const path = new Path2D();
        const origin = preview ? draft.person.pos : order.origin;
        const target = preview ? draft.destination : order.settings.destination;
        for (const cell of route(origin, target, ui.game().territory.passable)) {
          const { x, y } = center(cell);
          path.lineTo(x, y);
        }
        paths.set(order, { path, color: preview ? "#ffffff" : colors.find((color) => !used.has(color)) ?? colors[order.id % colors.length] });
      }
      const { path, color } = paths.get(order);
      used.add(color);
      ctx.strokeStyle = color;
      ctx.globalAlpha = preview ? .95 : .7;
      ctx.lineWidth = (preview ? 2.5 : 1.8) / scale;
      ctx.setLineDash([5 / scale, 6 / scale]);
      ctx.stroke(path);
      order.markers.forEach(({ cell }, index) => {
        const light = lightFor(order, index, preview, color);
        seen.add(light);
        if (light.disabled !== Boolean(draft)) light.disabled = Boolean(draft);
        if (!preview) light.style.setProperty("--left", 100 * (order.until - world().state.time) / order.duration + "%");
        if (!groups.has(cell)) groups.set(cell, []);
        groups.get(cell).push(light);
      });
    }
    ctx.restore();
    for (const [key, light] of elements) {
      if (seen.has(light)) continue;
      light.remove();
      elements.delete(key);
    }
    for (const [cell, group] of groups) {
      const point = project(center(cell), scale);
      group.forEach((light, index) => {
        const offset = index - (group.length - 1) / 2;
        light.style.left = point.x + offset * Math.max(24, Math.min(32, scale / group.length)) + "px";
        light.style.top = point.y + offset * 8 + "px";
      });
    }
  }

  return {
    get active() { return Boolean(draft); },
    get placing() { return Boolean(draft?.placing); },
    supports, vision, exaltation, start, choose, pick, paint, inspect,
    reset() {
      gift?.reset();
      exaltation?.reset();
      vision?.reset();
      draft = null;
      toggle(false);
      lights.replaceChildren();
      elements.clear();
    },
    actions(options) {
      ui = options;
      return {
        ...vision?.actions(options),
        "validate-actor": validateActor,
        "confirm-sign": confirm,
        "cancel-sign": () => finish(),
        "remove-sign"(id) {
          if (workshop().cancel(Number(id))) ui.changed();
          ui.closeDialog();
        },
        "locate-sign"(cell) {
          ui.map.focusCell(Number(cell));
          ui.closeDialog();
        },
        "under-sign"(cell) {
          ui.inspect(Number(cell));
          ui.closeDialog();
        },
      };
    },
  };
}
