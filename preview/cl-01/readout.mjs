import { heldGift, reaction } from "./gift.mjs";
import { H, W } from "../j01/territory.mjs";
import { paintPrayerTerrain, resourceName } from "../j01/map.mjs";
import { button, node } from "../j01/readout.mjs";
import { describePower, duration } from "../j02/readout.mjs";
import * as j03 from "../j03/readout.mjs";
import { moment } from "../mp06-dev/projection.mjs";
import { directions } from "./navigation.mjs";
import { capacities, parameters, powers } from "./parameters.mjs";
import { prayerText, subjects } from "./prayers.mjs";

const el = (id) => document.getElementById(id);
const names = { sign: "Signe", vision: "Vision", gift: "Don", exaltation: "Exaltation" };
const needs = { water: "Hydratation", food: "Satiété", energy: "Énergie" };
export const abilities = { speed: "Vitesse de marche", receptivity: "Réceptivité", perseverance: "Persévérance" };
const reasons = { withdrawn: "Retiré", expired: "Délai écoulé", death: "Habitant décédé", spent: "Bénéfice consommé",
  arrived: "Destination atteinte", completed: "Marche accomplie", abandoned: "Intention abandonnée", unreceived: "Vision non reçue" };
const coordinates = (cell) => [cell % W + 1, Math.floor(cell / W) + 1];
let drawPortrait;
let visiblePrayers = new Map();

export const { inspection } = j03;
export function reset() {
  j03.reset();
  el("prayer-flow").replaceChildren();
  visiblePrayers = new Map();
}

export function render(session) {
  j03.render(session);
  if (el("divine-total")) el("divine-total").value = "Total · " + session.world.divine.power().total;
  if (el("composer")) el("divine-power").value = describePower(session.world.divine.power()).replaceAll(" · ", "\n");
  const { world } = session;
  const flux = el("prayer-flow");
  const available = world.guidance.prayerWorkshop.prayers();
  if (!session.territory.guidance.corrective) {
    const label = available.length ? `Prières (${available.length})` : "Prières";
    if (el("prayers").textContent !== label) el("prayers").textContent = label;
  }
  const wanted = new Set(available.map(({ open }) => open.id));
  for (const [id, control] of visiblePrayers) {
    if (wanted.has(id)) continue;
    control.remove();
    visiblePrayers.delete(id);
  }
  for (const { open } of available) {
    if (visiblePrayers.has(open.id)) continue;
    const person = world.state.people.find(({ id }) => id === open.actor);
    const control = button("", "hear-prayer", "prayer-bubble", String(open.id));
    control.dataset.need = open.facts.need;
    const text = node("span");
    text.append(node("strong", person.name), node("small", subjects[open.facts.need]));
    control.append(drawPortrait(person), text);
    visiblePrayers.set(open.id, control);
    flux.prepend(control);
  }
  flux.hidden = visiblePrayers.size === 0;
}

export function profile(person, session) {
  const { world } = session;
  const action = person.death || el("composer") ? [] : [button("Composer une intervention", "direct-intervention", "", person.id)];
  const orders = world.guidance.prayerWorkshop.orders().filter((order) => order.actor === person.id || order.tracks[person.id]);
  if (orders.length) action.push(...orders.slice(-4).reverse().map((order) =>
    node("p", `${names[order.mode]} · ${order.end ? reasons[order.end.reason] : "En cours"}${order.award ? " · bénéfice attesté" : ""}`)));
  return [...j03.profile(person, session), ...action];
}

function select(label, options, value) {
  const wrapper = node("label", label);
  const input = node("select");
  for (const [key, name] of options) {
    const option = node("option", name);
    option.value = key;
    input.append(option);
  }
  if (value) input.value = value;
  wrapper.append(input);
  return { wrapper, input };
}

function number(label, min, max, value) {
  const wrapper = node("label", label);
  const input = node("input");
  input.type = "number";
  input.min = min;
  input.max = max;
  input.step = 1;
  input.value = value;
  input.inputMode = "numeric";
  wrapper.append(input);
  return { wrapper, input };
}

export function stepper(label, unit, { min, max, step = 1 }, update) {
  const labelId = crypto.randomUUID();
  const wrapper = node("div");
  wrapper.append(node("label", label));
  wrapper.firstElementChild.id = labelId;
  wrapper.setAttribute("role", "group");
  wrapper.setAttribute("aria-labelledby", labelId);
  const controls = node("div", undefined, "stepper");
  const minus = node("button", "−");
  const plus = node("button", "+");
  const output = node("output");
  let value = min;
  const refresh = () => {
    minus.disabled = value <= min;
    plus.disabled = value >= max;
    output.value = `${value} ${unit}`;
  };
  minus.setAttribute("aria-label", `Diminuer · ${label}`);
  plus.setAttribute("aria-label", `Augmenter · ${label}`);
  minus.addEventListener("click", () => { value -= step; refresh(); update(); });
  plus.addEventListener("click", () => { value += step; refresh(); update(); });
  controls.append(minus, output, plus);
  wrapper.append(controls);
  refresh();
  return { wrapper, value: () => value };
}

function thought(order, person) {
  const track = order?.tracks[person.id];
  if (!order) return person.death ? "La prière a été interrompue par son décès." : "J’attends encore.";
  if (order.costs) return reaction(order, person);
  if (!track) return order.mode === "gift" ? "Le don agit pendant son sommeil." :
    order.mode === "exaltation" ? "L’effet pourra être éprouvé au cours de ses actions." :
      "L’habitant n’a encore perçu aucune indication.";
  if (!track.accepted) return order.mode === "sign" ? "J’ai remarqué une lueur. Je ne sais pas ce qu’elle indique." :
    "Je n’ai rien compris de précis.";
  if (order.mode === "gift") return {
    water: "Ma soif s’est apaisée.",
    food: "Je sens la faim se calmer.",
    energy: "Je sens mes forces revenir.",
  }[order.settings.need];
  if (order.mode === "exaltation") return "Je sens l’effet dans ce que je viens de faire.";
  if (order.mode === "vision") return person.social.traits.prudence > 60 ?
    "Je reconnais ce lieu. Je verrai si je peux m’y rendre." : "Je reconnais le repère. J’essaierai de partir de là.";
  return person.social.traits.curiosity >= 50 ?
    "Cette lueur m’indique un côté. J’aimerais voir ce qu’il y a par là." :
    "J’ai aperçu une lueur et compris son indication. Je vais y réfléchir.";
}

const pauses = { night: "déplacement nocturne limité", sleep: "sommeil", priority: "urgence concurrente",
  autonomous: "solution autonome" };

function guidanceStatus(order, person) {
  if (!["sign", "vision"].includes(order.mode)) return null;
  const track = order.tracks[person.id];
  if (!track) return "Aucune manifestation perçue.";
  if (!track.accepted) return order.mode === "sign" ?
    "Lueur perçue, indication non comprise." : "Vision non reçue.";
  const walk = order.mode === "vision" && track.phase === "direction" ?
    ` · ${track.walked}/${order.settings.hours * 60} min de marche` : "";
  const stage = track.abandoned ? "Indication abandonnée" :
    track.suspended ? `En pause · ${pauses[track.suspended.reason]}` :
      track.resumed ? "Guidage repris" :
        track.steps ? "Guidage suivi" : track.phase === "approach" ?
          "Repère compris, approche à entreprendre" : "Indication comprise";
  return stage + walk + (order.end ? ` · ${reasons[order.end.reason]}` : "") +
    (order.award ? " · bénéfice attesté" : "");
}

export function encounterScene(person, session, drawings) {
  const setting = node("div", undefined, "encounter-scene");
  const canvas = node("canvas");
  canvas.setAttribute("aria-hidden", "true");
  paintPrayerTerrain(canvas, session.territory, session.world, person.pos);
  setting.append(canvas, drawings.draw(person.resident, "pawn"));
  setting.dataset.cell = String(person.pos);
  return setting;
}

export function actions(options) {
  const { game, showDialog, closeDialog, changed, drawings } = options;
  drawPortrait = (person) => drawings.draw(person.resident, "portrait");
  const historical = j03.actions(options);
  const world = () => game().world;
  const workshop = () => world().guidance.prayerWorkshop;
  const inhabitant = (id) => world().state.people.find((person) => person.id === id);
  const siteName = (id) => {
    const site = world().guidance.objects().find((item) => item.id === id);
    if (!site) return id;
    const [x, y] = coordinates(site.cell);
    return `${site.type === "rest" ? "Repos" : site.type === "tree" ? "Arbre remarquable" : resourceName(site)} · ${x}, ${y}`;
  };
  let context;
  const { signs } = options;

  function applicable(person, mode) {
    if (person.death) return false;
    if (mode === "vision") return workshop().landmarks(person.id).length > 0;
    if (mode === "gift") return Object.keys(needs).some((need) =>
      workshop().limits(person.id, mode, need).max >= parameters.gift.step);
    if (mode === "exaltation") return capacities.some((capacity) => !workshop().capacity(person, capacity));
    return true;
  }

  function skill(mode) {
    if (signs.supports(mode)) return signs.start(undefined, null, null, mode);
    const people = world().state.people.filter((person) => !person.death);
    const choices = people.map((person) => {
      const choice = button(person.name, "choose-recipient", "", person.id);
      choice.disabled = !applicable(person, mode);
      choice.dataset.mode = mode;
      return choice;
    });
    const details = { vision: "Un repère connu est nécessaire.", gift: "Une jauge doit pouvoir recevoir le don.",
      exaltation: "Une capacité doit être disponible." };
    showDialog(names[mode] + " · Choisir un habitant", [node("p", details[mode]), ...choices]);
  }

  function encounter({ person, episode = null, result = null, direct = null }) {
    context = { person, episode, direct };
    const pieces = [];
    if (episode) {
      const pair = node("div", undefined, "encounter");
      const words = node("div", undefined, "encounter-words");
      words.append(...prayerText(person, episode).map((text) => node("p", text)));
      if (result) words.append(node("p", thought(result, person), "reception"));
      pair.append(encounterScene(person, game(), drawings), words);
      pieces.push(pair);
    }
    const choices = node("div", undefined, "power-choices");
    const prayerId = episode?.open.id ?? null;
    const available = prayerId === null || workshop().prayers().includes(episode);
    if (!person.death && available && !result) {
      for (const mode of direct === null ? powers : ["sign"]) {
        const control = button(names[mode], "compose-power", "", mode);
        control.disabled = !applicable(person, mode);
        choices.append(control);
      }
    }
    if (result) {
      const follow = guidanceStatus(result, person);
      if (follow && episode) pieces.push(node("p", follow));
      const feedback = result.award ? "Bénéfice attesté. La satisfaction du besoin reste évaluée séparément." :
        result.end ? reasons[result.end.reason] + "." : "Intervention en cours.";
      pieces.push(node("p", feedback, "command-cost"));
    }
    if (episode && !available && !result) pieces.push(node("p", "Cette prière n’est plus disponible."));
    choices.append(button(episode && available ? "Laisser la prière" : "Revenir au monde", "close-dialog", "quiet"));
    pieces.push(choices);
    showDialog(person.name + (episode ? " · " + subjects[episode.open.facts.need] : ""), pieces);
  }

  function compose(mode) {
    const { person, episode, direct } = context;
    if (signs?.supports(mode)) {
      return signs.start(person, episode, (result) => encounter({ person, episode, result }), mode);
    }
    const prayerId = episode?.open.id ?? null;
    const api = workshop();
    const bound = api.limits(person.id, mode);
    const fields = node("div", undefined, "composition-fields");
    const controls = node("div", undefined, "dialog-actions");
    const cost = node("p", "", "command-cost");
    cost.setAttribute("role", "status");
    let settings;
    let quote;
    let map;
    const key = crypto.randomUUID();
    const back = button("Retour", "back-to-encounter", "quiet");
    const confirm = node("button", "Confirmer", "primary");
    confirm.type = "button";
    controls.append(back, confirm);
    function refresh() {
      try {
        quote = api.quote(person.id, mode, settings(), prayerId);
        cost.textContent = `${quote.cost} puissance gelée${quote.markers ? " · " + quote.markers.length + " lueurs" : ""}`;
        confirm.disabled = false;
      } catch {
        quote = null;
        confirm.disabled = true;
        cost.textContent = "Composition indisponible avec ces valeurs ou avec la puissance actuelle.";
      }
    }
    confirm.addEventListener("click", () => {
      refresh();
      if (!quote) return;
      confirm.disabled = true;
      try {
        const id = api.create(person.id, mode, settings(), prayerId, key);
        changed();
        encounter({ ...context, result: api.orders().find((item) => item.id === id) });
      } catch (error) {
        cost.textContent = error.message;
      }
    });
    const add = (...items) => {
      for (const { wrapper, input } of items) {
        fields.append(wrapper);
        input?.addEventListener("input", refresh);
      }
    };
    if (mode === "sign") {
      const [x, y] = coordinates(direct ?? person.pos);
      const ix = number("Colonne", 1, W, x);
      const iy = number("Ligne", 1, H, y);
      add(ix, iy);
      settings = () => ({ destination: ix.input.validity.valid && iy.input.validity.valid ?
        (iy.input.valueAsNumber - 1) * W + ix.input.valueAsNumber - 1 : NaN });
      map = node("canvas", undefined, "sign-map");
      map.setAttribute("aria-label", "Touchez la carte pour choisir une destination. La colonne et la ligne sont aussi modifiables.");
      paintPrayerTerrain(map, game().territory, world());
      map.addEventListener("click", (event) => {
        const box = map.getBoundingClientRect();
        ix.input.value = Math.min(W, 1 + Math.floor((event.clientX - box.left) * W / box.width));
        iy.input.value = Math.min(H, 1 + Math.floor((event.clientY - box.top) * H / box.height));
        refresh();
      });
    } else if (mode === "vision") {
      const landmark = select("Repère connu", api.landmarks(person.id).map(({ id }) => [id, siteName(id)]));
      const direction = select("Direction", directions.map(([id, , , name]) => [id, name]));
      const hours = stepper("Durée de marche", "h", bound, refresh);
      add(landmark, direction, hours);
      settings = () => ({ landmark: landmark.input.value, direction: direction.input.value, hours: hours.value() });
    } else if (mode === "gift") {
      const valid = Object.keys(needs).filter((need) => api.limits(person.id, mode, need).max >= parameters.gift.step);
      const recipient = select("Jauge", valid.map((need) => [need, needs[need]]), valid.includes(episode?.open.facts.need) ?
        episode.open.facts.need : valid[0]);
      const points = number("Points", parameters.gift.step, api.limits(person.id, mode, recipient.input.value).max, parameters.gift.step);
      recipient.input.addEventListener("input", () => {
        points.input.max = api.limits(person.id, mode, recipient.input.value).max;
        points.input.value = Math.min(Number(points.input.max), Number(points.input.value) || parameters.gift.step);
        refresh();
      });
      add(recipient, points);
      settings = () => ({ need: recipient.input.value, amount: points.input.validity.valid ? points.input.valueAsNumber : NaN });
    } else {
      const capacity = select("Capacité", capacities.filter((item) => !api.capacity(person, item)).map((item) => [item, abilities[item]]));
      const intensity = stepper("Intensité", "%", { min: bound.step, max: bound.intensity, step: bound.step }, refresh);
      const hours = stepper("Durée", "h", bound, refresh);
      add(capacity, intensity, hours);
      settings = () => ({ capacity: capacity.input.value, intensity: intensity.value(), hours: hours.value() });
    }
    refresh();
    showDialog(`${names[mode]} · ${person.name}`, [node("p", describePower(world().divine.power())),
      ...(map ? [map] : []), fields, cost, controls]);
  }

  function history() {
    const available = new Set(workshop().prayers());
    const records = world().divine.prayers();
    const rows = [...workshop().prayers().reverse(), ...records.filter((item) => !available.has(item)).slice(-10).reverse()];
    showDialog("Prières", rows.length ? rows.map((episode) => {
      const { open, close } = episode;
      const response = workshop().response(open.id);
      const status = close?.facts.reason === "satisfied" ? "Besoin satisfait" :
        close?.facts.reason === "death" ? "Clôturée au décès" : close?.facts.reason === "autonomous" ?
          "Solution autonome engagée" : close ? "Délai écoulé" : "En cours";
      return button(`${inhabitant(open.actor).name} · ${subjects[open.facts.need]} · ${status}${response ? " · réponse donnée" : ""}`,
        "hear-prayer", "", String(open.id));
    }) : [node("p", "Aucune prière pour le moment.")]);
  }

  function pending() {
    const api = workshop();
    const rows = api.orders().filter(({ end }) => !end).map((order) => {
      const row = node("section", undefined, "evolution");
      if (order.costs) {
        row.append(node("strong", `Don · ${inhabitant(order.actor).name} · ${heldGift(order)} gelés`));
        for (const [need, left] of Object.entries(order.remainder)) {
          row.append(node("p", `${needs[need]} · ${left.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} points restants · ${order.costs[need]} gelés`));
        }
        return row;
      }
      const time = order.until === null ? `${order.remainder.toFixed(1)} points restants` :
        duration(order.until - world().state.time) + " avant expiration";
      const person = inhabitant(order.actor);
      const status = guidanceStatus(order, person);
      const ability = signs?.exaltation && order.mode === "exaltation" ? " · " + abilities[order.settings.capacity] : "";
      row.append(node("strong", `${names[order.mode]} · ${person.name}${ability}`),
        node("p", `${order.cost} gelés · ${time}`), ...(status ? [node("p", status)] : []));
      if (signs?.vision && order.mode === "vision") row.append(button("Consulter", "inspect-vision", "", order.actor));
      else row.append(button("Retirer", "withdraw-power", "", String(order.id)));
      return row;
    });
    const mastery = node("ul");
    for (const mode of powers) {
      const { count, level } = api.powerLevel(mode);
      mastery.append(node("li", `${names[mode]} · palier ${level + 1} · ${count} pratiques attestées`));
    }
    const log = node("ul");
    for (const order of api.orders().filter(({ end }) => end).slice(-8).reverse()) {
      log.append(node("li", `${moment(order.end.at)} · ${names[order.mode]} · ${inhabitant(order.actor).name} · ${reasons[order.end.reason]}`));
    }
    showDialog("Interventions", [...rows, button("Balises et rêves", "historical-interventions"),
      node("h3", "Maîtrise"), mastery, ...(log.childElementCount ? [node("h3", "Interventions terminées"), log] : [])]);
  }

  return { ...historical, prayers: history, pending,
    ...signs?.actions(options),
    skill,
    "choose-recipient"(id, choice) {
      context = { person: inhabitant(id), episode: null, skill: choice.dataset.mode };
      compose(context.skill);
    },
    "historical-interventions": historical.pending,
    "hear-prayer"(id, control) {
      const episode = world().divine.prayers().find(({ open }) => open.id === Number(id));
      if (!episode) return closeDialog();
      if (control.classList.contains("prayer-bubble") && !workshop().prayers().includes(episode)) return;
      encounter({ person: inhabitant(episode.open.actor), episode, result: workshop().response(episode.open.id) });
    },
    "direct-intervention": (id) => encounter({ person: inhabitant(id) }),
    "compose-power": compose,
    "back-to-encounter": () => context.skill ? skill(context.skill) : encounter(context),
    "withdraw-power"(id) {
      if (workshop().cancel(Number(id))) changed();
      pending();
    },
    sign(id) {
      const direct = world().guidance.objects().find((item) => item.id === id)?.cell;
      const people = world().state.people.filter((person) => !person.death);
      const choice = select("Habitant", people.map((person) => [person.id, person.name]));
      const next = node("button", "Composer le signe", "primary");
      next.disabled = !people.length;
      next.addEventListener("click", () => {
        context = { person: inhabitant(choice.input.value), episode: null, direct };
        compose("sign");
      });
      showDialog("Signe · " + siteName(id), [choice.wrapper, next]);
    },
  };
}
