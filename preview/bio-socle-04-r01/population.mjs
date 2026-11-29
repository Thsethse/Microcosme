import {deriveAdultSeeds, generateAdult} from '../../bio-yeux-01/adult-generator.mjs';
import {parseResident, skinResidentVersion} from '../../bio-yeux-01/resident.mjs';
import {exactRecord, initialJournal, validateJournal} from './interventions.mjs';

export const populationSchema = 'microcosme.experimental-population';
export const populationVersion = 1;
export const storageKey = 'microcosme.bio-socle-04-r01.population';
export const scene = Object.freeze({id: 'clairiere-r01', width: 1440, height: 900});

const positions = [
  [339,235], [681,191], [1056,230], [526,363], [873,346], [1174,387],
  [278,480], [681,506], [994,509], [453,648], [818,689], [1148,655],
  [182,195], [499,155], [862,175], [1240,192], [228,343], [380,362],
  [694,332], [1019,363], [1300,496], [133,512], [445,511], [824,501],
  [1134,538], [235,664], [615,665], [977,668], [353,786], [696,796]
];

function newId() {
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function reserveId(id, used) {
  if (typeof id !== 'string' || !id.trim()) throw new Error('Identité persistante requise.');
  if (used.has(id)) throw new Error('Identité dupliquée · ' + id);
  used.add(id);
}

function addResidents(population, end, {allocateId = newId, generate = generateAdult} = {}) {
  const used = new Set([population.id, ...population.residents.map(entry => entry.resident.identity.id)]);
  const seeds = deriveAdultSeeds(population.seed, end);
  const occupied = new Set(population.residents.map(({position: {x, y}}) => x + ',' + y));
  const freePositions = positions.filter(([x, y]) => !occupied.has(x + ',' + y));
  const entries = seeds.slice(population.residents.length).map((seed, offset) => {
    const id = allocateId();
    reserveId(id, used);
    const [x, y] = freePositions[offset];
    const resident = generate({id, seed}).resident;
    return {position: {x, y}, resident, journal: initialJournal(resident)};
  });
  return {...population, residents: [...population.residents, ...entries]};
}

export function createPopulation(seed, {allocateId = newId, generate = generateAdult} = {}) {
  const id = allocateId();
  reserveId(id, new Set());
  return addResidents({
    schema: populationSchema, version: populationVersion, id, seed, scene: scene.id, residents: []
  }, 12, {allocateId, generate});
}

export function expandPopulation(population, options) {
  if (population.residents.length !== 12) throw new Error('La clairière accueille déjà 30 adultes.');
  return addResidents(population, 30, options);
}

export function parsePopulation(text) {
  const population = JSON.parse(text);
  exactRecord(population, ['schema', 'version', 'id', 'seed', 'scene', 'residents'], 'Population');
  if (population.schema !== populationSchema || population.version !== populationVersion || population.scene !== scene.id) {
    throw new Error('Format, version ou scène de population incompatible.');
  }
  if (typeof population.seed !== 'string' || !population.seed.length || population.seed.length > 128) {
    throw new Error('Graine de population invalide (1 à 128 unités UTF-16).');
  }
  if (!Array.isArray(population.residents) || ![12, 30].includes(population.residents.length)) {
    throw new Error('Une population doit avoir 12 ou 30 adultes.');
  }
  const used = new Set();
  const occupied = new Set();
  reserveId(population.id, used);
  for (const [index, entry] of population.residents.entries()) {
    try {
      exactRecord(entry, ['position', 'resident', 'journal'], 'Entrée individuelle');
      exactRecord(entry.position, ['x', 'y'], 'Position');
      const {x, y} = entry.position;
      if (!Number.isFinite(x) || x < 0 || x > scene.width ||
          !Number.isFinite(y) || y < 0 || y > scene.height || occupied.has(x + ',' + y)) {
        throw new Error('Position invalide ou dupliquée.');
      }
      occupied.add(x + ',' + y);
      if (entry.resident?.version !== skinResidentVersion) throw new Error('Une fiche résident v2 est requise.');
      parseResident(JSON.stringify(entry.resident));
      reserveId(entry.resident.identity.id, used);
      validateJournal(entry.resident, entry.journal);
    } catch (error) {
      throw new Error('Adulte ' + (index + 1) + ' · ' + error.message);
    }
  }
  return population;
}

export function savePopulation(storage, population, expected) {
  const text = JSON.stringify(population);
  if (storage.getItem(storageKey) !== expected) {
    throw new Error('La sauvegarde a changé dans un autre onglet. Rechargez avant de continuer.');
  }
  storage.setItem(storageKey, text);
  return text;
}
