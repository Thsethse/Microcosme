import { define, decode, limits } from "../cl-02-compositions/contract.mjs";
import { composeLibrary } from "../cl-02-compositions/generator.mjs";
import { initialize, inspect } from "../cl-02-compositions/properties.mjs";
import { between, requireValid as check } from "../cl-02-morphologie/contract.mjs";
import { profiles } from "../cl-02-morphologie/profiles.mjs";
import { figure } from "./model.mjs";

export const place = (base = define("forest", 310)) => ({ base, group: null, replacements: {}, opening: null });
export const group = keys => ({ members: keys.map(ref => ({ ref, min: 1, max: 4 })) });

export function references(type, data) {
  if (type === "group") return data.members.map(m => m.ref);
  if (type === "place") return [...(data.group ? [data.group] : []), ...Object.values(data.replacements)];
  return [];
}

export function resolve(catalog, ref, types) {
  const row = catalog.get(ref);
  check(row && types.includes(row.type), "Dépendance absente ou incompatible · " + ref);
  return row;
}

export function scene(data, catalog, custom = null) {
  const { base, replacements, opening } = data;
  check(JSON.stringify(decode(base.ref)) === JSON.stringify(base) &&
    (data.group === null || typeof data.group === "string" && data.group.length) &&
    (opening === null || Number.isFinite(opening)) && replacements?.constructor === Object,
    "Contexte de composition invalide.");
  const sources = new Map();
  function source(ref) {
    if (!sources.has(ref)) {
      const row = resolve(catalog, ref, ["model", "variation"]);
      figure(row.data);
      sources.set(ref, row.data);
    }
    return sources.get(ref).model.profile;
  }
  for (const [profile, ref] of Object.entries(replacements))
    check(Object.hasOwn(profiles, profile) && source(ref) === profile, "Profil de remplacement incompatible.");
  const spec = custom ?? (data.group && resolve(catalog, data.group, ["group"]).data);
  let members;
  if (spec) {
    check(Array.isArray(spec.members) && spec.members.length && spec.members.length <= limits.members,
      "Choisir de un à huit membres.");
    members = spec.members.map(({ ref, min, max }) => {
      check(between(min, 0, max) && between(max, 0, 6), "Distances contradictoires (0 à 6 cases).");
      return { ref, profile: source(ref), min, max };
    });
  }
  const ref = "A1." + JSON.stringify([base.ref, opening, replacements, data.group, members]);
  const result = composeLibrary(base, { members, replacements, opening, sources, ref });
  const state = initialize(result);
  return { ...inspect(result.plan, state), state };
}

export function groupView(spec, catalog) {
  const view = scene(place(define("forest", 310, { width: 12, height: 9, density: 80 })), catalog, spec);
  const items = view.items.filter(item => item.group);
  return { ...view, items, plan: { ...view.plan, items } };
}
