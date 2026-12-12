import { resourceName } from "../j01/map.mjs";
import { button, node } from "../j01/readout.mjs";
import { needLabels } from "../mp05-dev/cognition.mjs";
import { moment } from "../mp06-dev/projection.mjs";
import { blankProject, branches, cycle } from "./economy.mjs";
import { prayerThreshold } from "./prayers.mjs";

const el = (id) => document.getElementById(id);
const siteName = (site) => resourceName(site) + (site.id.startsWith("fruit-depose:") ? "" : " " + site.id.split("-")[1]);
const prayerSite = (id, resources) => Object.hasOwn(resources, id) ? siteName(resources[id]) :
  id.startsWith("sol:") ? "Sol de repos" : "Lieu visé";
export const duration = (minutes) => minutes >= 60 ? `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}` : `${minutes} min`;
const decimal = (n) => n.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
export const describePower = ({ available, invested, held }) => `${available} disponibles · ${invested} investis · ${held} gelés`;
let lastRecognition;

export function reset() {
  lastRecognition = undefined;
  el("recognition-note").hidden = true;
}

function recognitionText(world, proof) {
  const who = world.state.people.find(({ id }) => id === proof.actor);
  if (proof.intervention) {
    const order = world.guidance.prayerWorkshop.orders().find(({ id }) => id === proof.intervention);
    const reason = { gift: "Besoin soulagé", vision: "Ressource découverte", sign: "Ressource découverte",
      exaltation: "Capacité utilisée avec bénéfice" }[order?.mode];
    return `${who.name} · ${reason} · +${proof.amount} puissance`;
  }
  if (proof.type === "recovery") return `${who.name} · +${decimal(proof.extra)} énergie grâce au repos amélioré · +1 puissance`;
  if (proof.type === "discovery") return `${who.name} · propriété confirmée après une indication · +1 puissance`;
  const resource = world.state.resources[proof.source];
  const causes = proof.ration.causes.map((branch) => branches[branch].label.toLowerCase());
  const reasons = [];
  if (causes.length) reasons.push(`ration supplémentaire (${causes.join(", ")})`);
  if (proof.extra >= 5) reasons.push(`+${decimal(proof.extra)} points reçus grâce à l’effet`);
  return `${who.name} · ${siteName(resource)} · ${reasons.join(" et ")} · +1 puissance`;
}

export function render({ world }) {
  const { divine } = world;
  el("divine-power").value = describePower(divine.power());
  el("divine-cycle").textContent = `Jour divin ${1 + Math.floor(divine.elapsed / cycle)} · prochain crédit dans ${duration(divine.nextCycle)}`;
  const count = divine.prayers().filter(({ close }) => !close).length;
  const prayers = el("prayers");
  const label = prayers?.dataset.label ?? (count ? `Prières (${count})` : "Prières");
  if (prayers && prayers.textContent !== label) prayers.textContent = label;
  const proof = divine.recognitions().at(-1);
  const note = el("recognition-note");
  if (lastRecognition !== undefined && proof && proof.collectedAt === undefined && proof.id !== lastRecognition) {
    note.textContent = recognitionText(world, proof);
    note.hidden = false;
  }
  if (proof && world.state.time - proof.at >= 30) note.hidden = true;
  lastRecognition = proof?.id ?? 0;
}

export function profile(person, { world }) {
  const faith = node("p", `Foi · ${world.divine.faith(person.id)}/100`, "faith");
  return [faith];
}

export function inspection(cell, { territory }) {
  const site = territory.sites.find((source) => source.cell === cell);
  return site ? [button("Évolutions", "evolutions", "evolution-link", site.id)] : [];
}

export function resourceStats(site, natural, now) {
  const current = site.rule;
  const need = site.type === "spring" ? "water" : "food";
  const free = site.stock - Object.keys(site.reservations).length;
  const rate = (rule) => `+${rule.renewalAmount} ${rule.renewalMinutes === cycle ? "par jour" : "/ " + duration(rule.renewalMinutes)}`;
  const terms = [
    ["Stock", `${site.stock} portions, dont ${free} libres`],
    ["Capacité", `${natural.maxStock} naturelle · ${current.maxStock} effective`],
    ["Régénération", `${rate(natural)} naturelle · ${rate(current)} effective`],
    ["Effet", `+${natural.effects[need]} naturel · +${current.effects[need]} effectif`],
    ["Prochain renouvellement", duration(site.nextRenewal - now)],
  ];
  const stats = node("dl", undefined, "divine-stats");
  for (const [label, value] of terms) stats.append(node("dt", label), node("dd", value));
  return stats;
}

export function projectCard(divine, key, spec, type, description) {
  const { progress, pending, allocation, active } = divine.projects()[key] ?? blankProject();
  const acquired = progress === spec.work * cycle;
  const card = node("section", undefined, "evolution");
  const title = node("h3", spec.label);
  const value = description ?? (spec === branches.renewal ? `+${spec[type]} par renouvellement` :
    spec === branches.effect ? `+${spec[type]} par portion` : `${spec[type]} portions`);
  card.append(title, node("p", `${value} · ${spec.work} travail · ${spec.upkeep} maintien`));
  if (acquired) {
    card.append(node("strong", active ? "Active" : "Acquise"), button(active ? "Désactiver" : "Activer",
      active ? "deactivate" : "activate", "", key));
    card.lastElementChild.disabled = !active && divine.power().available < spec.upkeep;
  } else {
    card.append(node("p", `${decimal(progress / cycle)} / ${spec.work} crédités · ${decimal(pending / cycle)} en attente`));
    const label = node("label", "Puissance investie");
    const amount = node("input");
    amount.type = "number";
    amount.min = "0";
    amount.max = String(divine.power().available + allocation);
    amount.step = "1";
    amount.required = true;
    amount.inputMode = "numeric";
    amount.value = String(allocation);
    amount.setAttribute("aria-label", `Puissance investie · ${spec.label}`);
    label.append(amount);
    const apply = button("Allouer", "allocate", "", key);
    apply.setAttribute("aria-label", `Allouer · ${spec.label}`);
    const controls = node("div", undefined, "allocation");
    controls.append(label, apply);
    card.append(controls);
  }
  return card;
}

export function actions({ game, showDialog, closeDialog, inspect, drawings, changed }) {
  function evolutions(id) {
    const { world } = game();
    const { divine } = world;
    const site = world.state.resources[id];
    const power = node("p", describePower(divine.power()), "divine-dialog-power");
    const stats = resourceStats(site, divine.natural(id), world.state.time);
    const projects = Object.entries(branches).map(([key, spec]) => projectCard(divine, id + "/" + key, spec, site.type));
    showDialog(siteName(site), [power, stats, ...projects]);
  }

  function command(key, action, amount = null) {
    if (game().world.divine.command(key, action, amount)) changed();
    evolutions(key.split("/")[0]);
    const control = [...document.querySelectorAll(".evolution button")].find((item) => item.dataset.value === key);
    control?.focus();
  }

  return {
    sites() {
      const { territory, world } = game();
      const sites = node("div", undefined, "site-list");
      for (const { id } of territory.sites) {
        const site = world.state.resources[id];
        sites.append(button(`${siteName(site)} · ${site.stock}/${site.rule.maxStock}`, "inspect-site", "", id));
      }
      showDialog("Ressources", [sites]);
    },
    "inspect-site"(id) {
      closeDialog();
      inspect(game().world.state.resources[id].cell);
    },
    evolutions,
    allocate(key, control) {
      const input = control.parentElement.querySelector("input");
      if (input.reportValidity()) command(key, "allocate", input.valueAsNumber);
    },
    activate: (key) => command(key, "activate"),
    deactivate: (key) => command(key, "deactivate"),
    prayers() {
      const { world } = game();
      const entries = world.divine.prayers();
      const shown = [...entries.filter(({ close }) => !close).reverse(),
        ...entries.filter(({ close }) => close).slice(-8).reverse()];
      const content = shown.map(({ open, close }) => {
        const person = world.state.people.find(({ id }) => id === open.actor);
        const row = node("div", undefined, "prayer");
        const info = node("div");
        const reason = open.facts.reason === "need" ?
          `${Math.round(open.facts.value)}/100 au moment de la prière (seuil ${prayerThreshold})` :
          `Accès difficile · ${prayerSite(open.target, world.state.resources)}`;
        info.append(node("strong", `${person.name} · ${needLabels[open.facts.need]}`),
          node("small", `${moment(open.at)} · ${reason}`),
          node("small", close ? close.facts.reason === "death" ? "Clôturée au décès" : "Besoin satisfait" : "En cours"));
        row.append(drawings.draw(person.resident, "portrait"), info);
        return row;
      });
      showDialog("Prières", content.length ? content : [node("p", "Aucune prière pour le moment.")]);
    },
    recognitions() {
      const { world } = game();
      const content = world.divine.recognitions().slice(-10).reverse()
        .map((proof) => node("li", `${moment(proof.at)} · ${recognitionText(world, proof)}`));
      const list = node("ul", undefined, "recognition-list");
      list.append(...content);
      showDialog("Reconnaissances", [content.length ? list : node("p", "Aucune reconnaissance pour le moment.")]);
    },
  };
}
