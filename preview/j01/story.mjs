import { identifier } from "../mp03-dev/game.mjs";
import { asResident, founderCount, generatedAppearance } from "../mp04-dev/genesis.mjs";
import { emptyFounder } from "../mp04-r02-dev/genesis.mjs";
import { exact } from "../mp05-dev/validation.mjs";
import { O01 } from "../mp06-dev/profile.mjs";
import { dispositions } from "../mp07-dev/profile.mjs";
import * as mp08 from "../mp08-dev/story.mjs";
import { generateTerritory, openTerritory, randomSeed } from "./territory.mjs";

const schema = "microcosme.j01";
const names = ["Alix", "Aube", "Basile", "Céleste", "Dorian", "Éloïse", "Iris", "Maël", "Noé", "Soline",
  "Ada", "Béril", "Cléo", "Elian", "Gabin", "Ida", "Léon", "Lison", "Malo", "Nils", "Orane", "Perrine",
  "Rémi", "Silvère", "Sohan", "Tess", "Yaël", "Yuna", "Zélie", "Gaël"];
export const speeds = Object.freeze([...O01.speeds, O01.candidateSpeed]);
export const initialTempo = Object.freeze({ speed: 1, paused: false, remaining: O01.stepMs });
export const maxSaveBytes = 12 * 1024 * 1024;

export function prepare({ seed = randomSeed(), id, rngState, allocate = identifier } = {},
    generate = generateTerritory) {
  const territory = generate(seed);
  const draft = mp08.newStory({ id, rngState, domain: territory });
  return regenerate({ territory, draft: { ...draft, place: territory.places[0].id,
    anchor: territory.data.sanctuary }, founders: Array(founderCount).fill(null) }, null, allocate);
}

export function regenerate(group, slot = null, allocate = identifier) {
  if (slot !== null && (!Number.isInteger(slot) || slot < 0 || slot >= founderCount)) {
    throw new Error("Fondateur introuvable.");
  }
  const excluded = new Set(group.founders.flatMap((founder) => founder ? [founder.name] : []));
  const options = names.filter((name) => !excluded.has(name));
  const founders = group.founders.map((former, index) => {
    if (slot !== null && slot !== index) return former;
    const id = allocate();
    const pick = Number.parseInt(id.slice(0, 8), 16) % options.length;
    return { id, name: options.splice(pick, 1)[0], appearance: generatedAppearance(id),
      traits: dispositions(id, index) };
  });
  return { ...group, founders };
}

export function birth(group) {
  const { territory, founders, draft } = group;
  const ready = {
    ...draft,
    founders: founders.map(({ name, appearance }) => ({ ...emptyFounder, name, appearance, matter: "terre", ready: true })),
    modelage: founders.map(({ traits }) => traits),
  };
  const ids = founders.map(({ id }) => id);
  const ritual = mp08.finishRitual(ready, territory);
  return { ...mp08.incarnate(ritual.story, () => ids.shift(), undefined, territory), territory,
    tempo: { ...initialTempo } };
}

export const founderResident = ({ appearance, id }) => asResident(appearance, id);

export function snapshot(session, tempo = session.tempo, version = schema) {
  return JSON.stringify({ schema: version, territory: session.territory.data, tempo,
    game: JSON.parse(mp08.snapshot(session)) });
}

export function restore(raw, edition = { schema, name: "J01", open: openTerritory }) {
  if (typeof raw !== "string" || raw.length > maxSaveBytes) throw new Error("Taille de sauvegarde invalide.");
  const data = JSON.parse(raw);
  if (!exact(data, ["schema", "territory", "tempo", "game"]) || data.schema !== edition.schema) {
    throw new Error(`Cette sauvegarde ne correspond pas à Microcosme ${edition.name}.`);
  }
  const { tempo } = data;
  if (!exact(tempo, ["speed", "paused", "remaining"]) || !speeds.includes(tempo.speed) ||
      typeof tempo.paused !== "boolean" || !Number.isFinite(tempo.remaining) ||
      tempo.remaining < 0 || tempo.remaining > O01.stepMs / tempo.speed) throw new Error("Horloge invalide.");
  const territory = edition.open(data.territory);
  const session = mp08.restore(JSON.stringify(data.game), undefined, territory);
  if (!session.world) throw new Error("Cette sauvegarde ne contient pas de partie jouable.");
  return { ...session, territory, tempo };
}
