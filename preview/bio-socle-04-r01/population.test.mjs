import assert from 'node:assert/strict';
import {test} from 'node:test';
import {deriveAdultSeeds, generateAdult} from '../../bio-yeux-01/adult-generator.mjs';
import {renderResident, serializeResident} from '../../bio-yeux-01/resident.mjs';
import {createPopulation, expandPopulation, parsePopulation, savePopulation, storageKey} from './population.mjs';
import {hairstyles, playerSource, prepareIntervention} from './interventions.mjs';

const seed = 'BS04/R01/recette';
const generated = createPopulation(seed);
const copy = value => structuredClone(value);
const parse = population => parsePopulation(JSON.stringify(population));

function edit(population, index, type, value) {
  const entry = population.residents[index];
  const {resident, event} = prepareIntervention(entry.resident, type, value);
  const entries = [...population.residents];
  entries[index] = {...entry, resident, journal: [...entry.journal, event]};
  return {...population, residents: entries};
}

test('V01–V02 · 12 fiches canoniques, profil épinglé et identités indépendantes', () => {
  assert.equal(generated.residents.length, 12);
  const sameSeed = createPopulation(seed);
  const ids = [generated.id, sameSeed.id];
  deriveAdultSeeds(seed, 12).forEach((individualSeed, index) => {
    const {resident} = generated.residents[index];
    const sameResident = sameSeed.residents[index].resident;
    ids.push(resident.identity.id, sameResident.identity.id);
    assert.equal(resident.version, 2);
    assert.equal(resident.generation.generatorVersion, 'bio-socle-03.gen@1+profile=bio-socle-03.adulte@1.0.0');
    assert.deepEqual(resident, generateAdult({id: resident.identity.id, seed: individualSeed}).resident);
    assert.deepEqual(resident, {...sameResident, identity: resident.identity});
  });
  assert.equal(new Set(ids).size, 26);
  assert.throws(() => createPopulation(seed, {allocateId: () => 'doublon'}), /dupliquée/);
});

test('V05–V08 · transformations ciblées des deux bases, 29 autres adultes intacts', () => {
  const expanded = expandPopulation(generated);
  const find = body => expanded.residents.findIndex(({resident}) =>
    resident.biology.body === body && resident.biology.marks?.some(({type}) => type === 'mole'));
  for (const body of ['adult-h', 'adult-f']) {
    const index = find(body);
    assert(index >= 0, body + ' avec grain de beauté requis');
    const reference = expanded.residents[index];
    const check = (oldPopulation, newPopulation, makeExpected) => {
      const before = oldPopulation.residents[index];
      const after = newPopulation.residents[index];
      const expected = copy(before.resident);
      makeExpected(expected);
      expected.history = after.resident.history;
      assert.deepEqual(after.resident, expected);
      assert.deepEqual(after.position, before.position);
      assert(after.resident.history.slice(before.resident.history.length).every(event => event.source === playerSource));
      assert.deepEqual(newPopulation.residents.filter((_, i) => i !== index), oldPopulation.residents.filter((_, i) => i !== index));
      assert.deepEqual(parse(newPopulation), newPopulation);
    };
    const first = edit(expanded, index, 'T1', 86);
    check(expanded, first, expected => {
      expected.physical.abdominals.volume = 86;
      if (body === 'adult-h') expected.physical.pectorals.volume = 86;
    });
    const hair = hairstyles.find(({style}) => style !== reference.resident.voluntary.hairstyle.style);
    const second = edit(first, index, 'T2', hair.key);
    check(first, second, expected => {
      Object.assign(expected.voluntary.hairstyle, {style: hair.style, arrangement: hair.arrangement});
    });
    const third = edit(second, index, 'T3', [72, 68]);
    const final = third.residents[index];
    check(second, third, expected => { expected.acquired.scars = final.resident.acquired.scars; });
    assert.equal(final.resident.acquired.scars.length, 1);
    assert.deepEqual(final.journal.map(event => event.type), ['creation', 'T1', 'T2', 'T3']);
    assert.equal(final.journal[0].changes[0].after.id, reference.resident.identity.id);
    for (const representation of ['portrait', 'pawn', 'thumbnail']) {
      const svg = renderResident(final.resident, {representation, instance: 'test-' + representation});
      assert.match(svg, /data-scar-id="s1"/);
      const initial = renderResident(reference.resident, {representation});
      for (const mark of reference.resident.biology.marks) {
        if (initial.includes('data-mark-id="' + mark.id + '"')) assert(svg.includes('data-mark-id="' + mark.id + '"'));
      }
    }
    const bad = copy(third);
    bad.residents[index].journal[1].changes[0].after = 43;
    assert.throws(() => parse(bad), /incohérentes/);
    const missing = copy(third);
    missing.residents[index].resident.history.pop();
    assert.throws(() => parse(missing), /divergent/);
    assert.equal(reference.journal.length, 1);
    assert.equal(reference.resident.history.length, 0);
  }
});

test('V09 · agrandissement conserve chaque fiche, journal et position et appelle 18 fois la génération', () => {
  const origin = edit(generated, 0, 'T1', 90);
  let calls = 0;
  const expanded = expandPopulation(origin, {generate: options => { calls++; return generateAdult(options); }});
  assert.equal(calls, 18);
  assert.equal(expanded.residents.length, 30);
  assert.equal(expanded.id, origin.id);
  assert.deepEqual(expanded.residents.slice(0, 12), origin.residents);
  assert.deepEqual(parse(expanded), expanded);
  assert.throws(() => expandPopulation(expanded), /déjà 30/);
  const shifted = copy(origin);
  shifted.residents[0].position = {x: 182, y: 195};
  assert.deepEqual(parse(expandPopulation(shifted)).residents.slice(0, 12), shifted.residents);
});

test('V10 · lecture et sauvegarde intégrales, même avec provenance de génération inconnue', () => {
  const a = copy(expandPopulation(generated));
  const entry = a.residents[7];
  entry.resident.generation.generatorVersion = 'profil.indisponible@1';
  entry.journal[0].changes[1].after.generatorVersion = 'profil.indisponible@1';
  const local = new Map([['jeu-existant', 'intact']]);
  const storage = {setItem: (key, value) => local.set(key, value), getItem: key => local.get(key) ?? null};
  const text = savePopulation(storage, a, null);
  const restored = parsePopulation(local.get(storageKey));
  assert.deepEqual(restored, a);
  assert.equal(local.get('jeu-existant'), 'intact');
  assert.equal(serializeResident(restored.residents[7].resident), serializeResident(entry.resident));
  assert.throws(() => savePopulation(storage, generated, null), /autre onglet/);
  assert.equal(local.get(storageKey), text);
});

test('V11 · archives invalides, doublons, formats étrangers et panne de lecture diagnostiqués', () => {
  const variants = [
    [a => { a.version = 5; }, /incompatible/],
    [a => { a.scene = 'ailleurs'; }, /incompatible/],
    [a => { a.residents.pop(); }, /12 ou 30/],
    [a => { a.residents[1] = a.residents[0]; }, /Position/],
    [a => { a.residents[1].resident = a.residents[0].resident; }, /Identité dupliquée/],
    [a => { a.residents[1].resident.version = 1; }, /v2/],
    [a => { a.residents[1].resident.biology.skin.pigmentation = 200; }, /Pigmentation/],
    [a => { a.residents[1].resident.history.push({source: 'étranger', target: 'biology.skin'}); }, /incohérentes/],
    [a => { a.residents[1].journal[0].changes[0].after = {id: 'incohérent'}; }, /incohérentes/]
  ];
  for (const [alter, error] of variants) {
    const population = copy(generated);
    alter(population);
    assert.throws(() => parse(population), error);
  }
  assert.throws(() => parsePopulation('{'), SyntaxError);
  const untracked = copy(generated);
  const original = untracked.residents[0].resident;
  original.acquired.scars = prepareIntervention(original, 'T3', [72, 68]).resident.acquired.scars;
  assert.throws(() => parse(untracked), /Cicatrice sans origine/);
  assert.throws(() => savePopulation({getItem() { throw new Error('Stockage interdit'); }}, generated, null), /Stockage interdit/);
});
