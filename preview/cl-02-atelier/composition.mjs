import { define, decode, places } from "../cl-02-compositions/contract.mjs";
import { profiles } from "../cl-02-morphologie/profiles.mjs";
import { requireValid as check } from "../cl-02-morphologie/contract.mjs";
import { el, row, button, input, select, fold } from "./ui.mjs";
import { place } from "./place.mjs";

export const title = r => r.name + " · v" + r.version;
const modes = { mixed:"Mixte", scatter:"Dispersée", cluster:"Groupée", line:"Linéaire", edge:"Périphérique" };
const presets = { berries:"Baies et fleurs", stones:"Rocaille et baies" };
export function settings(panel, buffer, view, catalog, apply, restore) {
  const { base } = buffer, p = base.params, f = view.facts;
  const rows = [...catalog.values()];
  const saved = rows.filter(r => r.type === "group").map(r => [r.key, title(r)]);
  const number = (label, key) => input(label, p[key], n => { p[key] = n; });
  panel.append(el("h3", "Règles du prochain lieu"),
    select("Groupe indispensable", { ...presets, ...Object.fromEntries(saved) }, buffer.group ?? p.group, key => {
      buffer.group = catalog.has(key) ? key : null;
      if (!buffer.group) p.group = key;
    }),
    row(number("Densité %", "density"), number("Conifères %", "conifers")),
    select("Distribution", modes, p.mode, mode => { p.mode = mode; }),
    row(number("Écart × 0,1 case", "spacing"), number("Passage (cases)", "passage")));
  if (base.kind === "clearing") panel.append(input("Ouverture (0 à 0,85)", buffer.opening ?? base.rules.opening,
    v => { buffer.opening = v; }));
  const advanced = fold("Fenêtre et singularités",
    row(number("Colonnes", "width"), number("Rangées", "height")),
    select("Monolithe", { yes:"Requis", no:"Absent" }, p.rock ? "yes" : "no", key => { p.rock = key === "yes"; }),
    el("p", "Source accessible imposée en clairière et lisière. Lisière en cinq bandes de la forêt à la clairière."));
  const palette = fold("Modèles par profil", el("p", "Remplacer les tirages de la strate par une version précise, selon les quotas réalisés."));
  for (const [profile, info] of Object.entries(profiles)) {
    const matches = rows.filter(r => ["model","variation"].includes(r.type) && r.data.model.profile === profile);
    if (!matches.length) continue;
    palette.append(select(info.label, { "":"Tirage L02", ...Object.fromEntries(matches.map(r => [r.key, title(r)])) },
      buffer.replacements[profile] ?? "", key => {
        if (key) buffer.replacements[profile] = key;
        else delete buffer.replacements[profile];
      }));
  }
  let code = JSON.parse(view.plan.definition.ref.slice(3))[0];
  const pct = n => (n * 100).toFixed(1) + " %";
  const details = fold("Propriétés réalisées",
    el("p", f.count + "/" + f.requested + " ancrages · étendue " + f.extent.join(" × ") + " · densité " + pct(f.density) +
      " · écart min. " + f.spacing + " · passage " + f.opening + " cases"),
    el("p", "Couvert arboré estimé " + pct(f.canopy) + " · global " + pct(f.coverage) + " · protections déclarées " + f.protection),
    el("p", "Eau " + f.stocks.water + " · nourriture " + f.stocks.food + " · " +
      (f.features.map(i => i.feature + (i.accessible ? " accessible" : "")).join(", ") || "Aucune singularité")),
    ...f.local.map(b => el("p", "Colonnes " + (b.left+1) + "–" + b.right + " · " + b.actualTrees + " arbres · densité " +
      pct(b.density) + " · conifères " + (b.conifers == null ? "—" : pct(b.conifers)) + " · couvert " + pct(b.canopy))));
  panel.append(advanced, palette, button("Appliquer au lieu", () => apply({ ...buffer, base:define(base.kind, base.seed, p) }), null, true),
    button("Reprendre les réglages affichés", restore), details,
    fold("Retrouver un lieu C1", el("p", "Le code historique désigne la base seule. Conserver le lieu pour retrouver les ajouts."),
      input("Code C1", code, value => { code = value; }, "text"), button("Reproduire C1", () => apply(place(decode(code))))));
}

export function groupSettings(panel, buffer, catalog, apply) {
  const choices = Object.fromEntries([...catalog.values()].filter(r => ["model","variation"].includes(r.type)).map(r => [r.key,title(r)]));
  panel.append(el("h3", "Membres indispensables"),
    el("p", "Le premier membre est le repère. Pour les autres, distance en cases au repère. Utiliser 0–6 pour la plage la plus large."));
  const members = buffer.members;
  for (const [i, member] of members.entries()) {
    panel.append(select(i ? "Membre " + (i+1) : "Repère", choices, member.ref, key => { member.ref = key; }));
    if (i) panel.append(row(input("Éviter avant", member.min, n => { member.min = n; }),
      input("Proche jusqu’à", member.max, n => { member.max = n; })));
    if (members.length > 1) panel.append(button("Retirer " + (i+1), () => apply({ members:members.filter((_, n) => n !== i) })));
  }
  panel.append(button("Ajouter un membre", () => {
    check(members.length < 8, "Maximum de huit membres.");
    apply({ members:[...members, { ref:members[0].ref, min:1, max:4 }] });
  }), button("Appliquer au groupe", () => apply(buffer), null, true));
}
