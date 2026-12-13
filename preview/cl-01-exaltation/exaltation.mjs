import { node } from "../j01/readout.mjs";
import { abilities, stepper } from "../cl-01/readout.mjs";
import { capacities } from "../cl-01/parameters.mjs";

const symbols = {
  speed: "M4 13C3 10 1 4 5 2C10 0 11 8 9 12ZM4 15L9 14V16C9 20 4 20 4 15ZM15 16C13 12 14 4 19 6C23 8 21 14 20 17ZM15 18L20 19C20 24 15 24 15 20Z",
  receptivity: "M4 10C4 0 19 -1 19 9C19 14 15 14 14 18C13 23 7 23 7 18M8 10C8 5 15 5 15 9C15 12 11 12 11 15",
  perseverance: "M11 22C2 20 3 12 7 8Q7 12 9 12C8 8 14 6 11 1Q18 4 17 12L20 9C23 17 18 21 14 22Q18 18 13 13C13 16 8 17 11 22Z",
};
function icon(capacity) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", symbols[capacity]);
  svg.append(path);
  return svg;
}

// Rows travel with the pawn. Only the simulation's orders determine their lifetime.
function render(world, actors) {
  const effects = world.guidance.prayerWorkshop.orders().filter((o) => o.mode === "exaltation" && !o.end);
  for (const [id, { button }] of actors) {
    const orders = effects.filter((o) => o.actor === id);
    let stack = button.querySelector(".exaltations");
    if (!orders.length) {
      stack?.remove();
      continue;
    }
    if (!stack) {
      stack = node("span", undefined, "exaltations");
      button.append(stack);
    }
    const keys = orders.map((o) => o.id).join(",");
    if (stack.dataset.orders !== keys) {
      stack.dataset.orders = keys;
      stack.replaceChildren(...orders.map(({ settings: { capacity } }) => {
        const row = node("span");
        row.dataset.capacity = capacity;
        row.append(icon(capacity), node("i"));
        return row;
      }));
    }
    const description = orders.map(({ settings, until, duration }, index) => {
      const remaining = until - world.state.time;
      stack.children[index].style.setProperty("--left", 100 * remaining / duration + "%");
      return abilities[settings.capacity] + " · " + remaining + " min restantes";
    });
    button.setAttribute("aria-label", button.getAttribute("aria-label") + " · " + description.join(" · "));
  }
}

export function createExaltation() {
  const box = document.getElementById("exaltation");
  function reset() {
    box.hidden = true;
    box.replaceChildren();
  }
  function begin(draft, panel, world) {
    const { person, prayer, mode } = draft;
    const api = world.guidance.prayerWorkshop;
    const { min, max, step, intensity } = api.limits(person.id, mode);
    const strength = stepper("Intensité", "%", { min: step, max: intensity, step }, update);
    const hours = stepper("Durée", "h", { min, max }, update);
    const choices = node("div", undefined, "capacities");
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-label", "Capacité");
    let selected;
    for (const capacity of capacities) {
      const choice = node("button", abilities[capacity]);
      choice.dataset.capacity = capacity;
      choice.prepend(icon(capacity));
      choice.disabled = Boolean(api.capacity(person, capacity));
      if (!choice.disabled) selected ??= capacity;
      else choice.append(node("small", "Déjà active"));
      choice.onclick = () => { selected = capacity; update(); };
      choices.append(choice);
    }
    box.replaceChildren(choices, strength.wrapper, hours.wrapper);
    box.hidden = false;
    update();

    function update() {
      for (const choice of choices.children) {
        choice.setAttribute("aria-pressed", String(choice.dataset.capacity === selected));
      }
      draft.settings = { capacity: selected, intensity: strength.value(), hours: hours.value() };
      const title = "Exaltation · " + person.name;
      try {
        draft.quote = api.quote(person.id, mode, draft.settings, prayer);
      } catch (error) {
        draft.quote = null;
        return panel(title, error.message);
      }
      panel(title, `Coût · ${draft.quote.cost} de puissance gelée sur ${world.divine.power().available} disponibles`);
    }
  }
  return { begin, reset, render,
    available: (person, api) => capacities.some((key) => !api.capacity(person, key)) };
}
