import { node } from "../j01/readout.mjs";
import { needs, states, stateOf } from "../cl-01/gift.mjs";
import { parameters } from "../cl-01/parameters.mjs";

const names = { food: "Satiété", water: "Hydratation", energy: "Énergie" };
const bounds = ["[0, 10]", "]10, 25]", "]25, 45[", "[45, 65[", "[65, 85[", "[85, 100]"];
const decimal = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });
function describe(value) {
  const rounded = Number(value.toFixed(2));
  const prefix = stateOf(value) === stateOf(rounded) ? "" : value < rounded ? "< " : "> ";
  return prefix + decimal.format(rounded) + " · " + states[stateOf(value)];
}

export function createGift() {
  const box = document.getElementById("gift");
  function reset() {
    box.hidden = true;
    box.replaceChildren();
  }

  function begin(draft, panel, world) {
    const { person, prayer } = draft;
    const api = world.guidance.prayerWorkshop;
    const { available } = world.divine.power();
    const coefficient = parameters.gift.cost[api.powerLevel("gift").level];
    const gains = { food: 0, water: 0, energy: 0 };
    draft.settings = gains;
    const legend = node("div", undefined, "gift-states");
    for (const [i, state] of states.entries()) {
      const label = node("span", state);
      label.append(node("small", bounds[i]));
      legend.append(label);
    }
    const key = node("div", undefined, "gift-key");
    key.append(node("span", "Niveau actuel"), node("span", "Après le Don"));
    const rows = needs.map(gauge);
    box.replaceChildren(legend, key, ...rows.map(({ row }) => row));
    box.hidden = false;
    update();

    function update() {
      draft.quote = needs.some((key) => gains[key]) ? api.quote(person.id, "gift", gains, prayer) : null;
      const cost = draft.quote?.cost ?? 0;
      for (const { refresh } of rows) refresh(available - cost);
      panel("Don · " + person.name, `Coût · ${cost} de puissance sur ${available} disponibles`);
    }

    function gauge(need) {
      const value = person.body[need];
      const name = names[need];
      const row = node("div", undefined, "gift-row");
      row.dataset.need = need;
      const summary = node("div", undefined, "gift-summary");
      const current = node("span", describe(value));
      const projected = node("strong");
      const gain = node("output");
      summary.append(node("b", name), current, node("span", "→"), projected, gain);
      const minus = node("button", "−1");
      const plus = node("button", "+1");
      minus.setAttribute("aria-label", name + " −1");
      plus.setAttribute("aria-label", name + " +1");
      const track = node("div", undefined, "gift-track");
      const slider = node("input");
      slider.type = "range";
      slider.max = 100;
      slider.step = "any";
      slider.setAttribute("aria-label", name + " projetée");
      const burst = node("span", "+1", "gift-burst");
      burst.setAttribute("aria-hidden", "true");
      track.append(slider, burst);
      row.append(summary, minus, track, plus);
      let max;
      function set(amount) {
        const previous = gains[need];
        gains[need] = Math.min(max, Math.max(0, amount));
        update();
        if (gains[need] === previous + 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          burst.animate([{ opacity: 1, transform: "translate(-50%, 0)" },
            { opacity: 0, transform: "translate(-50%, -28px)" }], { duration: 540 });
        }
      }
      minus.onclick = () => set(gains[need] - 1);
      plus.onclick = () => set(gains[need] + 1);
      slider.oninput = () => set(Math.round(slider.valueAsNumber - value));
      slider.onkeydown = (event) => {
        const delta = { ArrowLeft: -1, ArrowDown: -1, ArrowUp: 1, ArrowRight: 1 }[event.key];
        if (!delta) return;
        event.preventDefault();
        set(gains[need] + delta);
      };
      function refresh(free) {
        const budget = free + (draft.quote?.costs[need] ?? 0);
        max = Math.min(Math.floor(100 - value), Math.floor(budget / coefficient + 1e-8));
        const end = value + gains[need];
        projected.textContent = describe(end);
        gain.value = "+" + gains[need];
        minus.disabled = !gains[need];
        plus.disabled = gains[need] >= max;
        slider.disabled = max === 0;
        slider.value = end;
        slider.setAttribute("aria-valuetext", `${describe(value)} vers ${describe(end)}, plus ${gains[need]}`);
        track.style.setProperty("--now", value + "%");
        track.style.setProperty("--then", end + "%");
      }
      return { row, refresh };
    }
  }
  return { begin, reset };
}
