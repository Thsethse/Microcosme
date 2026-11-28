import assert from 'node:assert/strict';
import {test} from 'node:test';
import {restoreAdultSettings} from '../adult-settings.mjs';
import {appearanceDocument, characterInput, parseAppearance, skinAppearanceVersion} from '../appearance.mjs';
import {browDrawVersion} from '../brows.mjs';
import {normalizeMakeup} from '../makeup.mjs';
import {r02RenderVersion, renderView, skinHistoricalEyesVersion, skinRenderVersion, workshopRenderVersion} from '../render-profile.mjs';
import {migrateResidentSkin, parseResident, renderResident, serializeResident, skinResidentVersion} from '../resident.mjs';
import {residentWitnesses} from '../resident-witnesses.mjs';
import {historical, references, skinColour} from '../skin-colour.mjs';
import {historicalSkin, validateSkin} from '../skin-settings.mjs';
import {parseWorkshop, skinWorkshopVersion, workshopDocument} from '../workshop-archive.mjs';
import {historicalDocuments, legacyAppearanceDefaults} from './legacy-appearance-fixtures.mjs';

const json = JSON.stringify;
const load = archive => parseWorkshop(json(archive), {migrateSkin:true});
const baseSkin = {version:1, pigmentation:300 / 11, tonality:50};
const preciseSkin = {pigmentation:900 / 11, tonality:76.12345678901235};
const views = [['portrait','head'], ['pawn','tile'], ['thumbnail','mini']];
const appearanceSet = historicalDocuments();
const selection = restoreAdultSettings({style:'p5-038', arrangement:'G', body:'standard'}, 'adult-h',
  {corpulence:32.125, pubicHairLength:43.125});
const settings = {...legacyAppearanceDefaults.basic, eyes:'round', form:'round',
  browsLatent:{height:94.875, arc:0, absent:true}, browsDraw:{seed:'archive · mémoire', version:browDrawVersion}};
const latest = withSkin => workshopDocument(selection, {...settings, skin:withSkin},
  new Map([['adult-f', {corpulence:64.875}]]), true);
const viewsFrom = (input, options) => views.map(([,view]) => renderView(input, {view, instance:'same', ...options}));

test('v1 à v22 se restaurent, migrent au neutre exact et produisent une apparence v23 stable', () => {
  assert.deepEqual(appearanceSet.map(item => item.version), Array.from({length:22}, (_, i) => i + 1));
  for (const document of appearanceSet) {
    const legacy = parseAppearance(json(document));
    const migrated = parseAppearance(json(document), {migrateSkin:true});
    assert.deepEqual(migrated, {...legacy, skin:historicalSkin});
    const active = appearanceDocument(migrated.selection, migrated);
    assert.equal(active.version, skinAppearanceVersion);
    assert.equal(active.renderer, skinRenderVersion);
    assert.deepEqual(active.skin, baseSkin);
    assert.deepEqual(appearanceDocument(legacy.selection, legacy),
      (() => { const restored = parseAppearance(json(active)); delete restored.skin; return appearanceDocument(restored.selection, restored); })(),
      'demandes et effectifs v' + document.version);
    const historical = load(document);
    assert.equal(historical.ambiguousRender, document.version === 22);
    if ([18,19,20].includes(document.version)) assert.deepEqual(historical.historicalSource, document);
    const outer = workshopDocument(historical.selection, historical, new Map(), true, historical.historicalSource);
    const cold = load(outer);
    assert.deepEqual(workshopDocument(cold.selection, cold, new Map(), true, cold.historicalSource), outer);
  }
});

test('atelier v1 conserve ses mémoires et le profil des yeux après migration en v2', () => {
  for (const naturalEyes of [true, false]) {
    const old = workshopDocument(selection, settings, new Map([['adult-f',{corpulence:64.875}]]), naturalEyes);
    assert.equal(old.version, 1);
    assert.equal(old.renderProfile, naturalEyes ? r02RenderVersion : workshopRenderVersion);
    const restored = load(old);
    assert.deepEqual(restored.skin, historicalSkin);
    const save = workshopDocument(restored.selection, restored, new Map(Object.entries(restored.inactiveBodies)), naturalEyes);
    assert.deepEqual(save.inactiveBodies, old.inactiveBodies);
    assert.equal(save.version, skinWorkshopVersion);
    assert.equal(save.renderProfile, naturalEyes ? skinRenderVersion : skinHistoricalEyesVersion);
    assert.equal(save.active.renderer, save.renderProfile);
    assert.deepEqual(save.active.brows, old.active.brows);
    const active = load(save.active);
    assert.equal(active.renderProfile, save.renderProfile);
    assert.deepEqual(active.skin, historicalSkin);
    assert.deepEqual(active.inactiveBodies, {});
  }
});

test('v23 et atelier v2 préservent la précision, les demandes latentes et le rendu à froid', () => {
  const initial = latest(preciseSkin);
  const cold = load(initial);
  const swapped = restoreAdultSettings(cold.selection.raw,'adult-f',cold.inactiveBodies['adult-f']);
  const result = workshopDocument(swapped, cold, new Map([['adult-h',{corpulence:32.125}]]), true);
  assert.deepEqual(result.active.skin, {version:1,...preciseSkin});
  assert.equal(result.active.character.corpulence, 64.875);
  assert.equal(result.inactiveBodies['adult-h'].corpulence, 32.125);
  assert.deepEqual(result.active.brows, initial.active.brows);
  const options = {...cold, naturalEyes:true};
  const skinHex = skinColour(preciseSkin.pigmentation, preciseSkin.tonality).hex;
  const projected = viewsFrom(characterInput(cold.selection), options);
  for (const svg of projected) assert(svg.includes(`fill="${skinHex}"`));
  assert.deepEqual(projected, viewsFrom(characterInput(load(initial).selection), {...load(initial), naturalEyes:true}));
  assert.deepEqual(workshopDocument(cold.selection, cold, new Map(Object.entries(cold.inactiveBodies)), true), initial);
  assert.deepEqual(Object.keys(initial.active.skin).sort(), ['pigmentation','tonality','version']);
});

test('résidents v1 migrent sans perdre identité, provenance, histoire et projections', () => {
  for (const old of residentWitnesses()) {
    old.generation = {seed:'graine archivée', generatorVersion:'fixture'};
    const version2 = migrateResidentSkin(old);
    assert.deepEqual(version2, {...old, version:skinResidentVersion, biology:{...old.biology, skin:historicalSkin}});
    assert.deepEqual(parseResident(json(old), {migrateSkin:true}), version2);
    assert.equal(migrateResidentSkin(version2), version2);
    assert.deepEqual(parseResident(serializeResident(old)), old);
    for (const [representation] of views) {
      const options = {representation, instance:'migrate'};
      assert.equal(renderResident(version2, options), renderResident(old, options));
    }
    assert.equal(old.version, 1);
    assert(!Object.hasOwn(old.biology,'skin'));
  }
});

test('une fiche teintée et une apparence issue du même porteur partagent les peintures du moteur', () => {
  const resident = migrateResidentSkin(residentWitnesses()[0]);
  resident.biology.skin = preciseSkin;
  resident.voluntary.makeup = normalizeMakeup({lips:{enabled:true}});
  const stored = parseResident(serializeResident(resident));
  assert.deepEqual(stored, resident);
  const adult = restoreAdultSettings({...resident.voluntary.hairstyle, body:'standard'}, resident.biology.body,
    {...resident.physical, structure:resident.biology.structure});
  const archive = workshopDocument(adult, {...legacyAppearanceDefaults.basic, ...resident.biology.face,
    form:'custom', skin:preciseSkin, makeup:resident.voluntary.makeup}, new Map(), true);
  const state = load(archive.active);
  for (const [representation, view] of views) {
    const options = {representation, instance:'transfer'};
    const direct = renderView(characterInput(state.selection), {...state, view, naturalEyes:true, boneReliefs:true,
      bellyFinish:true, pelvicDetails:true, hairColor:state.colour, rememberedHairColor:state.colour,
      instance:'resident-explicit-transfer'});
    assert.equal(renderResident(stored, options), direct);
    assert.throws(() => renderResident(stored, {...options, renderVersion:r02RenderVersion}), /pigmentation/i);
  }
});

test('les nouveaux lecteurs rejettent valeurs, structures et profils incompatibles', () => {
  const valid = latest(preciseSkin);
  for (const skin of [undefined, null, {}, {pigmentation:0}, {tonality:0}, {...preciseSkin, name:'Brun'},
    {...preciseSkin, pigmentation:'30'}, {...preciseSkin, tonality:null}, {...preciseSkin, tonality:101},
    {...preciseSkin, pigmentation:-.1}, {...preciseSkin, pigmentation:Infinity}]) {
    assert.throws(() => validateSkin(skin), /peau/i);
    const bad = structuredClone(valid);
    bad.active.skin = skin && {version:1, ...skin};
    assert.throws(() => load(bad), /pigmentation|tonalité/i);
    const resident = migrateResidentSkin(residentWitnesses()[0]);
    resident.biology.skin = skin;
    assert.throws(() => serializeResident(resident), /peau/i);
    assert.throws(() => parseResident(json(resident), {migrateSkin:true}), /peau/i);
  }
  assert.throws(() => load({...valid,renderProfile:skinHistoricalEyesVersion}), /profils graphiques/i);
  assert.throws(() => load({...valid, active:appearanceSet.at(-1)}), /apparence v23/i);
  assert.throws(() => load({...valid, active:{...valid.active, skin:{...valid.active.skin, version:2}}}), /pigmentation v1/i);
  assert.throws(() => load({...valid,version:1,renderProfile:r02RenderVersion}), /atelier v2/i);
  const oldWithUnversionedSkin = {...appearanceSet[0], skin:baseSkin};
  assert.throws(() => parseAppearance(json(oldWithUnversionedSkin), {migrateSkin:true}), /v23/i);
  const legacyResident = residentWitnesses()[0];
  assert.throws(() => parseResident(json({...legacyResident, biology:{...legacyResident.biology, skin:preciseSkin}}),
    {migrateSkin:true}), /habitant v2/i);
  assert.throws(() => load({...valid,inactiveBodies:{'adult-f':{skin:preciseSkin}}}), /inactive/i);
  assert.throws(() => load({...valid,skin:baseSkin}), /champs/i);
  const tampered = structuredClone(valid);
  tampered.active.brows.latent.height = 'relire';
  assert.throws(() => load(tampered), /incompatibles/i);
});

test('les douze ancrages gardent leur valeur exacte à travers les trois formats', () => {
  for (const reference of references) {
    const skin = {pigmentation:reference.position, tonality:50};
    const archive = latest(skin);
    const restored = load(archive);
    const complete = parseAppearance(json(archive.active));
    const resident = migrateResidentSkin(residentWitnesses()[0]);
    resident.biology.skin = skin;
    assert.deepEqual(parseResident(serializeResident(resident)).biology.skin, skin);
    for (const state of [restored, complete]) {
      assert.deepEqual(state.skin, skin);
      assert.equal(skinColour(state.skin.pigmentation, state.skin.tonality).hex, reference.hex);
    }
  }
  assert.equal(historical.position, 300 / 11);
});
