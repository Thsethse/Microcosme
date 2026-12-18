import { primitives, surfaces, requireValid as check } from "../cl-02-morphologie/contract.mjs";
import { extract, tree, locate } from "./model.mjs";
import { drawing } from "./drawing.mjs";
import { el, row, button, input, select, options, fold } from "./ui.mjs";

const names = { trunk:"Tronc", fork:"Fourche", twig:"Rameau", root:"Racines", leaf:"Feuille", tuft:"Bouquet",
  bough:"Branche", spray:"Ramille", stone:"Pierre", mass:"Bloc", blade:"Brin", mound:"Sol", ripple:"Reflet",
  water:"Eau", clump:"Touffe", stalk:"Tige", bloom:"Fleur", petal:"Pétale", fruit:"Fruit" };
const rules = { support:"Support", direction:"Direction", taper:"Effilement", envelope:"Enveloppe",
  transform:"Répétition", asymmetry:"Asymétrie" };
const variables = { spread:"Largeur", stature:"Hauteur", tilt:"Angle", hue:"Teinte", saturation:"Saturation", lightness:"Clarté" };
const f = n => +n.toFixed(3);
export function info(data) {
  const { model } = data, { individual } = drawing(data);
  const { objective:o, graphic:{ bounds:b } } = individual;
  return fold("Propriétés et référence",
    el("p", "Origine L01 · " + individual.id + " · " + individual.metrics.cost + " formes. Les retouches sont conservées dans la définition complète."),
    el("p", "Dérivé · dessin " + f(b.width) + " × " + f(b.height) + " · monde " + f(o.world.width) + " × " + f(o.world.height) +
      " cases · emprise Ø " + f(o.footprint.diameter) + " · couvert estimé " + f(o.coverage.span)),
    el("p", "Fixe · " + model.traits.material + (o.passable ? " · traversable, accès sur place" : " · obstacle, accès adjacent") +
      (o.resource ? " · " + (o.resource.edible ? "comestible" : "potable") + " × " + o.resource.capacity : "") +
      (o.landmark ? " · repère" : "") + " · protection déclarée " + o.protection));
}

export function inspector(panel, item, { modify, choose, savePart }) {
  const { data, address } = item.value;
  const { model:m } = data, { part, link, index, links } = locate(m, address);
  const number = (title, get, key, fallback = 0) => input(title, get(m, link, part)[key] ?? fallback,
    v => modify((...args) => { get(...args)[key] = v; }));
  const main = m => m.transform, attachment = (_, l) => l, shape = (_, l, p) => p;
  const object = m => m.traits;
  const list = el("div", "", "tree");
  for (const entry of tree(m)) {
    const { link:l, depth } = entry;
    const label = m.components[l.to].name || names[l.to] || l.to;
    const b = button(label + (l.repeat ? " × " + l.repeat.count : ""), () => choose(entry.address),
      entry.address.join() === address.join());
    b.style.paddingLeft = (10 + 13 * depth) + "px";
    list.append(b);
  }
  panel.append(row(number("Largeur ×", main, "x"), number("Hauteur ×", main, "y")), info(data),
    el("h3", "Hiérarchie · attaches"), list,
    input("Nom du composant", part.name || names[link.to] || link.to, v => modify((m,l,p) => {
      check(v.trim() && v.length <= 60, "Nom vide ou trop long.");
      p.name = v.trim();
    }), "text"),
    row(number("Largeur", shape, "width"), number("Hauteur", shape, "height")),
    row(number("Angle °", attachment, "angle"), number("Échelle ×", attachment, "scale", 1)),
    row(button("Dupliquer", () => modify("duplicate")), button("Supprimer", () => modify("remove"))));
  const actions = row();
  if (index) actions.append(button("Monter", () => modify("up")));
  if (index + 1 < links.length) actions.append(button("Descendre", () => modify("down")),
    button("Grouper le suivant sous ce lien", () => modify("group")));
  panel.append(actions, button("Conserver le composant", () => savePart(extract(data, address), part.name || names[link.to] || link.to)));
  const advanced = fold("Forme et ancrage",
    el("p", "La forme est partagée par ses attaches. Les décalages suivent le repère du parent. Grouper rattache le lien suivant à cette forme."),
    select("Primitive", options(primitives), part.shape, v => modify((m,l,p) => { p.shape = v; })),
    select("Surface", options(surfaces), part.surface ?? "smooth", v => modify((m,l,p) => { p.surface = v; })),
    row(number("Ancrage 0–1", attachment, "at"), number("Calque", attachment, "layer")),
    row(number("Décalage X", attachment, "x"), number("Décalage Y", attachment, "y")),
    row(number("Courbure", shape, "bend"), number("Asymétrie", shape, "skew")),
    row(number("Effilement", shape, "taper", part.shape === "trapezoid" ? .45 : 0), number("Arrondi", shape, "round")),
    row(number("Irrégularité", shape, "irregularity"), number("Rotation globale", main, "angle")),
    select("Répétition", { none:"Aucune", linear:"Linéaire", radial:"Radiale", scatter:"Dispersée", tiers:"Étagée" },
      link.repeat?.mode ?? "none", mode => modify((m,l) => {
        if (mode === "none") delete l.repeat;
        else l.repeat = { mode, count:l.repeat?.count ?? 2, turn:32, spacing:mode === "tiers" ? (1-l.at)/2 : 5 };
      })));
  const repeat = (_, l) => l.repeat;
  if (link.repeat) advanced.append(row(number("Nombre", repeat, "count"), number("Écart", repeat, "spacing")),
    number("Ouverture °", repeat, "turn"));
  const pigment = (m,l,p) => m.palette.roles[p.role];
  const palette = fold("Pigments intrinsèques", select("Rôle", options(Object.keys(m.palette.roles)), part.role,
    v => modify((m,l,p) => { p.role = v; })), number("Teinte °", pigment, 0),
    row(number("Saturation %", pigment, 1), number("Clarté %", pigment, 2)));
  const natural = fold("Cohérence naturelle · 0 à 1", row(...Object.entries(rules).map(([k,n]) => number(n, m => m.rules, k))));
  const variable = fold("Variables individuelles", el("p", "Bornes autour de 1 pour les dimensions, de 0 pour les autres. Même groupe = tirage partagé."));
  for (const [key, label] of Object.entries(variables)) {
    const param = m => m.parameters[key], p = param(m);
    variable.append(el("h3", label), row(number("Min", param, "min"), number("Max", param, "max")),
      row(select("Loi", { uniform:"Uniforme", center:"Centrée", low:"Orientée" }, p.distribution,
        v => modify(m => { param(m).distribution = v; })),
      input("Groupe", p.group, v => modify(m => { param(m).group = v; }), "text")));
  }
  const traits = fold("Propriétés objectives", row(number("Unité monde", object, "unit"), number("Emprise ×", object, "footprint")),
    number("Protection 0–1", object, "protection"));
  if (m.traits.resource) traits.append(number("Capacité", m => m.traits.resource, "capacity"));
  panel.append(advanced, palette, natural, variable, traits);
}
