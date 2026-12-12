import { resourceName } from "../j01/map.mjs";
import { button, node, pairs } from "../j01/readout.mjs";
import * as j02 from "../j02/readout.mjs";
import { branches, cycle, renewalKey } from "../j02/economy.mjs";
import { quality } from "../mp07-dev/profile.mjs";
import { catalog, categories, properties, skills } from "./knowledge.mjs";
import { J03 } from "./profile.mjs";
import { W } from "../j01/territory.mjs";

export const { reset } = j02;
export function render(session) {
  j02.render(session);
  document.getElementById("day-phase").textContent = session.world.guidance.night() ? "Nuit" : "Jour";
}
const modeNames = { beacon: "Balise", dream: "Rêve", sign: "Signe" };
const origin = { observation: "observation", experience: "expérience", social: "transmission", divine: "intervention" };
const valueOf = (property, value) => property === "position" ? `Case ${value % W + 1}, ${Math.floor(value / W) + 1}` :
  typeof value === "boolean" ? value ? "Oui" : "Non" :
    typeof value === "number" ? value.toLocaleString("fr-FR", { maximumFractionDigits: 1 }) : String(value);
const name = (object) => object.type === "rest" ? `Lieu de repos · ${valueOf("position", object.cell)}` :
  (object.type === "tree" ? "Arbre remarquable" : resourceName(object)) + " " + object.id.split("-")[1];

function details(title, content) {
  const panel = node("details");
  panel.append(node("summary", title), content);
  return panel;
}

export function profile(person, { world }) {
  const data = world.guidance.profile(person);
  const state = world.guidance.status(person);
  const objects = new Map(world.guidance.objects().map((object) => [object.id, object]));
  const knowledge = node("ul");
  for (const fact of data.knowledge) {
    const status = { confirmed: "confirmé", reported: "rapporté", obsolete: "obsolète" }[fact.status];
    const speaker = world.state.people.find(({ id }) => id === fact.speaker)?.name;
    knowledge.append(node("li", `${name(objects.get(fact.subject))} · ${properties[fact.property].label} : ${valueOf(fact.property, fact.value)} · ${status} · ${origin[fact.source]}${speaker ? " · " + speaker : ""}${fact.received ? " · indication vérifiée" : ""}`));
  }
  const practice = node("ul");
  for (const { skill } of data.skills) practice.append(node("li", skills[skill]));
  return [
    ...j02.profile(person, { world }),
    node("p", `Réceptivité · ${quality(data.spirituality.receptivity)}`),
    node("p", data.biology.sleep ? "Sommeil · " + name(objects.get(data.biology.sleep)) :
      data.biology.sleeping ? "Sommeil de secours" : data.biology.fear),
    node("p", state ? `${state.status} · ${name(objects.get(state.target))} · ${state.reason}` : "Aucune manifestation observée."),
    details("Savoirs", knowledge.childElementCount ? knowledge : node("p", "Aucune propriété connue.")),
    details("Savoir-faire", practice.childElementCount ? practice : node("p", "Aucune expérience pratique acquise.")),
  ];
}

export function inspection(cell, { world }, person) {
  const sites = world.guidance.objects().filter((object) => object.cell === cell);
  return sites.flatMap((object) => [
    button(name(object), "object", "evolution-link", object.id),
    ...(person ? [node("small", `${person.name} · ${world.guidance.profile(person).knowledge.some((f) =>
      f.subject === object.id && f.status === "confirmed") ? "connaissance confirmée" : "aucune connaissance confirmée"}`)] : []),
  ]);
}

function field(title, id, options) {
  const label = node("label", title);
  const select = node("select");
  select.id = id;
  for (const [value, text] of options) {
    const option = node("option", text);
    option.value = value;
    select.append(option);
  }
  label.append(select);
  return label;
}

export function actions(options) {
  const { game, showDialog, changed } = options;
  const previous = j02.actions(options);
  const selected = (id) => game().world.guidance.objects().find((site) => site.id === id);
  const current = () => game().world;

  function object(id) {
    const session = game();
    const { territory, world } = session;
    const site = selected(id);
    const { divine, guidance } = world;
    const body = [node("p", j02.describePower(divine.power()), "divine-dialog-power")];
    const stats = catalog(territory, site, world.state);
    if (site.type === "rest") {
      const rate = guidance.estimates(site);
      body.push(pairs([
        ["État", site.active ? `${world.state.people.filter((person) => guidance.profile(person).biology.sleep === site.id).length} en train de dormir` : "Impraticable"],
        ["Énergie par heure", `${rate.natural} naturelle · ${rate.effective} effective`],
        ["Réceptivité pendant le sommeil", rate.reception ? "+20 points effectifs" : "Naturelle"],
      ]));
    }
    const resource = world.state.resources[id];
    if (resource) body.push(j02.resourceStats(resource, divine.natural(id), world.state.time));
    if (site.type === "tree") body.push(pairs(Object.entries(stats).map(([key, value]) =>
      [properties[key].label, valueOf(key, value)])));
    if (site.active !== false) {
      const controls = node("div", undefined, "guidance-options");
      controls.append(field("Intention", "guidance-property", [["", "Orienter vers ce lieu ou objet"],
        ...Object.keys(stats).map((key) => [key, "Découvrir · " + properties[key].label + " · " + categories[properties[key].category]])]),
      field("Destinataire du rêve", "guidance-person", world.state.people.filter((person) => !person.death)
        .map((person) => [person.id, person.name])));
      const actions = node("div", undefined, "object-actions");
      actions.append(button("Préparer une balise · 20 travail, 10 maintien", "beacon", "", id),
        button("Préparer un rêve · 10 gelés", "dream", "", id));
      if (!options.signs) actions.append(button(guidance.prayerWorkshop ?
          "Composer un parcours de signes" : "Faire un signe · 5 gelés", "sign", "", id));
      controls.append(actions);
      body.push(controls);
    }
    const registered = divine.projects();
    const projects = Object.keys(registered).filter((key) => key.startsWith(site.id + "/") ||
      guidance.beacons().some((beacon) => beacon.target === id && key === beacon.key + "/beacon"));
    if (resource) {
      const { project } = J03.production;
      let level = 1;
      while (registered[renewalKey(id, level)]?.progress === project.work * cycle) level++;
      const next = renewalKey(id, level);
      if (!Object.hasOwn(registered, next)) projects.push(next);
    }
    for (const key of projects) {
      const [, branch, level = "1"] = key.split("/");
      const spec = branch === "renewal" ? { ...J03.production.project, label: `Régénération · niveau ${level}` } :
        branches[branch] ?? J03.projects[branch];
      const beacon = guidance.beacons().find((entry) => entry.key + "/beacon" === key);
      const description = branch === "renewal" ? `+${J03.production.perLevel} unité par jour si actif` :
        branch === "recovery" ? `+${J03.rest.recovery} énergie par heure de sommeil` :
          branch === "reception" ? `+${J03.rest.receptivity} points de réceptivité pendant le sommeil` :
            beacon ? (properties[beacon.property]?.label ?? "Orientation") : undefined;
      if (site.active !== false) body.push(j02.projectCard(divine, key, spec, site.type, description));
      if (beacon && divine.projects()[key].active && site.active !== false) {
        body.push(button("Rêve vers cette balise · 10 gelés", "dream-beacon", "", beacon.key));
      }
    }
    showDialog(name(site), body);
  }

  function command(key, action, amount = null) {
    const world = current();
    if (world.divine.command(key, action, amount)) changed();
    const target = key.split("/")[0];
    object(world.guidance.beacons().find(({ key }) => key === target)?.target ?? target);
    [...document.querySelectorAll(".evolution button")].find((item) => item.dataset.value === key)?.focus();
  }

  function pending() {
    const { guidance, state } = current();
    const rows = guidance.pending().map((order) => {
      const row = node("section", undefined, "evolution");
      const person = state.people.find(({ id }) => id === order.actor);
      row.append(node("strong", `${modeNames[order.mode]} · ${name(selected(order.target))}${person ? " · " + person.name : ""}`),
        node("p", `${J03[order.mode].reserve} gelés · expire dans ${j02.duration(order.until - state.time)}`),
        button("Annuler l’intervention", "cancel-guidance", "", String(order.id)));
      return row;
    });
    const result = guidance.lastResolution();
    if (result) rows.push(node("p", `Dernière résolution · ${modeNames[result.facts.mode]} · ${result.facts.reason}`));
    showDialog("Interventions", rows.length > 0 ? rows : [node("p", "Aucune intervention en attente.")]);
  }

  function create(mode, id) {
    const property = document.getElementById("guidance-property").value || null;
    const person = mode === "dream" ? document.getElementById("guidance-person").value : null;
    current().guidance.create(mode, id, property, person);
    changed();
    if (mode === "beacon") object(id);
    else pending();
  }

  return { ...previous, object, pending,
    objects() {
      const sites = node("div", undefined, "site-list");
      for (const site of current().guidance.objects()) {
        sites.append(button(name(site), "object", "", site.id));
      }
      showDialog("Territoire", [sites]);
    },
    beacon: (id) => create("beacon", id),
    dream: (id) => create("dream", id),
    "dream-beacon": (id) => create("dream", id),
    sign: (id) => create("sign", id),
    "cancel-guidance"(id) {
      if (current().guidance.cancel(Number(id))) changed();
      pending();
    },
    allocate(key, control) {
      const input = control.parentElement.querySelector("input");
      if (input.reportValidity()) command(key, "allocate", input.valueAsNumber);
    },
    activate: (key) => command(key, "activate"),
    deactivate: (key) => command(key, "deactivate"),
  };
}
