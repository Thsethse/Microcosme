import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {adultSettings, restoreAdultSettings} from '../adult-settings.mjs';
import {characterInput} from '../appearance.mjs';
import {browHeightRange, historicalBrowHeight} from '../brow-height-control.mjs';
import {browsFor} from '../brows.mjs';
import {acceptsEyes, faceEnvelope} from '../eyes.mjs';
import {renderView} from '../render-profile.mjs';
import {parseResident, renderResident, serializeResident} from '../resident.mjs';
import {skinColour} from '../skin-colour.mjs';
import {historicalSkin} from '../skin-settings.mjs';
import {parseWorkshop, workshopDocument} from '../workshop-archive.mjs';
import {atelierInputs, bases, bodySettings, combinedResident, levels, representations} from './convergence-fixtures.mjs';

function images(selection, settings, instance = 'resident-explicit-convergence') {
  return Object.values(representations).map(view => renderView(characterInput(selection), {
    view, ...settings, instance, naturalEyes:true, boneReliefs:true, bellyFinish:true, pelvicDetails:true,
    hairColor:settings.colour, rememberedHairColor:settings.colour
  }));
}

function assertSVG(svg) {
  assert.match(svg, /^<svg /);
  assert.doesNotMatch(svg, /\b(?:NaN|Infinity|undefined)\b/);
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
  assert.equal(ids.length, new Set(ids).size);
  const references = [...svg.matchAll(/url\(#([^)]+)\)/g)].map(([, id]) => id);
  for (const id of references) assert(ids.includes(id), id);
}

for (const body of bases) for (const ratio of levels) {
  test(`convergence · ${body}, niveau ${ratio} · atelier, fiche et trois projections identiques à froid`, () => {
    const resident = combinedResident(body, ratio);
    const {selection, settings} = atelierInputs(resident);
    const other = bases.find(base => base !== body);
    const prefs = new Map([[other,bodySettings(other, 1 - ratio)]]);
    const archive = workshopDocument(selection, settings, prefs, true);
    const cold = parseWorkshop(JSON.stringify(archive), {migrateSkin:true});
    assert.deepEqual(workshopDocument(cold.selection, cold, prefs, true), archive);
    assert.deepEqual(cold.inactiveBodies, Object.fromEntries(prefs));
    assert.deepEqual(cold.skin, resident.biology.skin);
    assert.deepEqual(archive.active.eyes.requested, resident.biology.face.eyes);
    assert(acceptsEyes(faceEnvelope(characterInput(cold.selection)), archive.active.eyes.effective));
    if (ratio === 1) assert.notDeepEqual(archive.active.eyes.effective, archive.active.eyes.requested);

    const coldResident = parseResident(serializeResident(resident));
    assert.deepEqual(coldResident, resident);
    const same = images(selection,settings);
    const again = Object.keys(representations).map(representation =>
      renderResident(coldResident, {representation,instance:'convergence'}));
    assert.deepEqual(again, same);
    assert.deepEqual(images(cold.selection,cold), same);
    for (const svg of same) {
      assertSVG(svg);
      assert(svg.includes(`fill="${skinColour(settings.skin.pigmentation,settings.skin.tonality).hex}"`));
      for (const tag of ['data-bio-eye','data-bio-iris','data-bio-brows','data-bio-nose','data-bio-mouth','data-bio-makeup']) {
        assert(svg.includes(tag), tag);
      }
    }
    for (const tag of ['data-bio-marks','data-bio-scars']) assert(same[0].includes(tag), tag);
    assert(same[1].includes(`data-adult-body="${body}"`));
    if (ratio > 0) {
      for (const tag of [body === 'adult-h' ? 'data-pectorals' : 'data-chest', 'data-abdominals','data-pubic-hair']) {
        assert(same[1].includes(tag), tag);
      }
    }
    if (ratio === .5) {
      const input = characterInput(selection);
      const effectiveHeight = height => browsFor(input, settings.eyes, {...settings.brows,height},
        {hairColor:settings.colour, rememberedHairColor:settings.colour}).effective.height;
      const anchor = historicalBrowHeight(50, browHeightRange(effectiveHeight));
      assert.equal(anchor, 6);
      assert.deepEqual(same, images(selection, {...settings,brows:{...settings.brows,height:anchor},skin:historicalSkin}));
      assert.deepEqual(same, images(selection, {...settings,skin:undefined}));
    }
    const swapped = restoreAdultSettings(cold.selection.raw, other, cold.inactiveBodies[other]);
    const next = workshopDocument(swapped, cold, new Map([[body,adultSettings(cold.selection.state)]]), true);
    assert.deepEqual(next.active.skin, archive.active.skin);
    assert.deepEqual(next.inactiveBodies[body], adultSettings(selection.state));
  });
}

test('convergence · neuf calques latents conservent les données et se reprojettent avec leurs réserves', () => {
  const {selection, settings} = atelierInputs(combinedResident('adult-h', .37125));
  const prefs = new Map([['adult-f',bodySettings('adult-f', .875)]]);
  const archived = {...settings};
  const layers = ['iris','details','brows','mouth','nose','beard','marks','scars','makeup'];
  for (const key of layers) {
    archived[key + 'Latent'] = archived[key];
    delete archived[key];
  }
  const source = workshopDocument(selection, archived, prefs, true);
  const cold = parseWorkshop(JSON.stringify(source), {migrateSkin:true});
  assert.deepEqual(workshopDocument(cold.selection, cold, prefs, true), source);
  assert.notDeepEqual(images(cold.selection,cold), images(selection,settings));
  for (const key of layers) {
    assert.deepEqual(cold[key + 'Latent'], settings[key], key);
    cold[key] = cold[key + 'Latent'];
  }
  assert.deepEqual(images(cold.selection,cold), images(selection,settings));
});

test('convergence · la matrice couvre chaque famille des 1 282 destinations et les six arbitrages', () => {
  const read = path => readFileSync(new URL('../../docs/ai/bio-epure-03/' + path, import.meta.url), 'utf8');
  const counts = new Map();
  for (const [, family] of read('l02/MATRICE.md').matchAll(/^\| `([A-J])/gm)) {
    counts.set(family, (counts.get(family) ?? 0) + 1);
  }
  const matrix = read('l05/MATRICE_CONFORMITE.md');
  const documented = [...matrix.matchAll(/^\| ([A-J]) \| (\d+) \|/gm)]
    .map(([, family, count]) => [family, Number(count)]);
  assert.deepEqual(new Map(documented), counts);
  assert.equal([...counts.values()].reduce((sum, count) => sum + count, 0), 1282);
  for (const id of ['E01','E02','E03','E04','E05','E06','E07','E08','E09','E10','E-TRANS-01',
    ...Array.from({length:6}, (_, index) => 'L05-A0' + (index + 1))]) {
    assert(matrix.includes(id), id);
  }
});
