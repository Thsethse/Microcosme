import {identical} from '../../bio-yeux-01/appearance.mjs';
import {ordinaryChoices} from '../../bio-yeux-01/catalogue.mjs';
import {serializeResident} from '../../bio-yeux-01/resident.mjs';
import {normalizeScars, scarPresets} from '../../bio-yeux-01/scars.mjs';

export const playerSource = 'Intervention expérimentale du joueur';
export const creationSource = 'Génération de la population expérimentale';
export const transformations = Object.freeze({T1: 'Musculature', T2: 'Coiffure', T3: 'Cicatrice'});
export const hairstyles = ordinaryChoices;
const ordinary = new Map(hairstyles.map(entry => [entry.key, entry]));
const muscle = ['physical.abdominals.volume', 'physical.pectorals.volume'];
const hair = ['voluntary.hairstyle.style', 'voluntary.hairstyle.arrangement'];
const scars = 'acquired.scars';

export function exactRecord(value, keys, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).length !== keys.length || keys.some(key => !Object.hasOwn(value, key))) {
    throw new Error(label + ' · structure invalide.');
  }
}

export function initialJournal(resident) {
  return [{type: 'creation', source: creationSource, changes: [
    {field: 'identity', before: null, after: resident.identity},
    {field: 'generation', before: null, after: resident.generation}
  ]}];
}

function get(resident, field) {
  return field.split('.').reduce((value, key) => value?.[key], resident) ?? null;
}

function set(resident, field, value) {
  const [first, ...rest] = field.split('.');
  const copy = {...resident};
  if (rest.length) copy[first] = set(resident[first], rest.join('.'), value);
  else if (value === null) delete copy[first];
  else copy[first] = value;
  return copy;
}

function muscleFields(resident) {
  return muscle.filter(field => get(resident, field) !== null);
}

const validVolume = value => Number.isFinite(value) && value >= 0 && value <= 100;
const hairKey = resident => hair.map(field => get(resident, field)).join(':');

function verifyChange(resident, event) {
  exactRecord(event, ['type', 'source', 'changes'], 'Événement');
  const {type, source, changes} = event;
  if (source !== playerSource || !Array.isArray(changes) || !changes.length) {
    throw new Error('Origine ou valeurs de transformation invalides.');
  }
  const fields = changes.map(change => {
    exactRecord(change, ['field', 'before', 'after'], 'Champ transformé');
    const {field, before, after} = change;
    if (typeof field !== 'string' || identical(before, after) || !identical(after, get(resident, field))) {
      throw new Error('Valeurs avant/après incohérentes.');
    }
    return field;
  });
  if (new Set(fields).size !== fields.length) throw new Error('Champ historique dupliqué.');
  if (type === 'T1') {
    if (fields.some(field => !muscleFields(resident).includes(field)) ||
        changes.some(({before, after}) => !validVolume(before) || !validVolume(after)) ||
        new Set(muscleFields(resident).map(field => get(resident, field))).size !== 1) {
      throw new Error('Historique musculaire incompatible.');
    }
    return fields;
  }
  if (type === 'T2') {
    if (fields.some(field => !hair.includes(field)) || !ordinary.has(hairKey(resident)) ||
        changes.some(({before}) => typeof before !== 'string' || !before)) {
      throw new Error('Historique de coiffure incompatible.');
    }
    return fields;
  }
  if (type === 'T3' && fields.length === 1 && fields[0] === scars) {
    const {before, after} = changes[0];
    const previous = before === null ? [] : before;
    if (Array.isArray(previous) && Array.isArray(after) && after.length === previous.length + 1 &&
        identical(after.slice(0, -1), previous) && identical(after, normalizeScars(after))) {
      return [scars + '.' + after.at(-1).id];
    }
  }
  throw new Error('Historique de transformation incompatible.');
}

export function validateJournal(resident, journal) {
  if (!Array.isArray(journal) || !journal.length) throw new Error('Journal de création manquant.');
  let current = resident;
  let end = resident.history.length;
  for (let index = journal.length - 1; index > 0; index--) {
    const event = journal[index];
    const targets = verifyChange(current, event);
    const expected = targets.map(target => ({target, source: event.source}));
    if (end < expected.length || !identical(resident.history.slice(end - expected.length, end), expected)) {
      throw new Error('Le journal et la provenance résident v2 divergent.');
    }
    end -= expected.length;
    for (const {field, before} of event.changes) current = set(current, field, before);
  }
  if (end !== 0 || !identical([journal[0]], initialJournal(current))) {
    throw new Error('Création et provenance initiale incohérentes.');
  }
  if (current.acquired.scars?.length) throw new Error('Cicatrice sans origine dans le journal.');
  if (journal.length > 1) serializeResident({...current, history: []});
}

export function prepareIntervention(resident, type, value) {
  let changes;
  if (type === 'T1') {
    if (!validVolume(value)) throw new Error('Le volume doit être compris entre 0 et 100.');
    changes = muscleFields(resident).map(field => [field, value]);
  } else if (type === 'T2') {
    if (!ordinary.has(value)) throw new Error('Choisissez une coiffure du catalogue ordinaire.');
    changes = hair.map((field, index) => [field, value.split(':')[index]]);
  } else if (type === 'T3') {
    const previous = resident.acquired.scars ?? [];
    if (previous.length >= 16) throw new Error('La fiche contient déjà seize cicatrices.');
    let index = 1;
    while (previous.some(scar => scar.id === 's' + index)) index++;
    const id = 's' + index;
    const [x, y] = value;
    const [scar] = normalizeScars([{
      ...scarPresets.linear.values, id, seed: 'BIO-SOCLE-04-R01/' + id, x, y, intensity: 84
    }]);
    changes = [[scars, [...previous, scar]]];
  } else {
    throw new Error('Transformation inconnue.');
  }

  const event = {
    type, source: playerSource,
    changes: changes.map(([field, after]) => ({field, before: get(resident, field), after}))
      .filter(({before, after}) => !identical(before, after))
  };
  if (!event.changes.length) throw new Error('Aucun réglage ne change.');
  let proposed = resident;
  for (const {field, after} of event.changes) proposed = set(proposed, field, after);
  const targets = verifyChange(proposed, event);
  const history = targets.map(target => ({target, source: event.source}));
  proposed = {...proposed, history: [...resident.history, ...history]};
  serializeResident(proposed);
  return {resident: proposed, event};
}
