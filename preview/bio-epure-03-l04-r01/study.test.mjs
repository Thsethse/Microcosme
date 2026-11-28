import assert from 'node:assert/strict';
import {test} from 'node:test';
import {references, historical, skinColour, standardTones, toLab} from './colour.mjs';
import {picture, skinPaint, studyNoseColours, views} from './projection.mjs';
import {morphologies, sceneFor} from './scenes.mjs';

const anchor = {pigmentation: historical.position, tonality: 50};
const noInk = svg => svg.replace(/\b(fill|stroke|stop-color)="(?:#[a-f\d]+|rgb\([^)]+\))"/gi, '$1="colour"');

function groups(svg, attribute) {
  return [...svg.matchAll(attribute)].map(match => {
    const start = match.index;
    let depth = 0;
    for (const tag of svg.slice(start).matchAll(/<g[\s>]|<\/g>/g)) {
      depth += tag[0] === '</g>' ? -1 : 1;
      if (depth === 0) return svg.slice(start, start + tag.index + 4);
    }
    assert.fail('Groupe SVG incomplet');
  });
}

test('les douze ancrages et la tonalité naturelle conservent leur hex exact', () => {
  assert.deepEqual(references.map(item => item.hex), [
    '#f5e1d3', '#edcbb8', '#e5bba0', '#dbbf88', '#cfa77e', '#bc906b',
    '#aa7955', '#956447', '#805039', '#69402e', '#503126', '#38241e'
  ]);
  for (const [index, item] of references.entries()) {
    assert.equal(item.id, String(index + 1).padStart(2, '0'));
    assert.equal(item.position, index * 100 / 11);
    assert.equal(skinColour(item.position, 50).hex, item.hex);
  }
  assert.equal(historical.position, 300 / 11);
  for (const args of [[-1, 50], [50, 101], [Infinity, 50], ['0', 0], [50, NaN]]) {
    assert.throws(() => skinColour(...args), RangeError);
  }
});

test('la clarté continue décroît, la tonalité conserve L et les écarts sRGB sont bornés', () => {
  let reversals = 0, reversal = 0, tonalDrift = 0;
  for (let tone = 0; tone <= 100; tone++) {
    let previous = Infinity, quantized = Infinity;
    for (let step = 0; step <= 1000; step++) {
      const pigmentation = step / 10;
      const sample = skinColour(pigmentation, tone);
      assert(sample.lab[0] < previous);
      assert.equal(sample.lab[0], skinColour(pigmentation, 50).lab[0]);
      assert.equal(sample.compressed, false);
      previous = sample.lab[0];
      const current = toLab(sample.hex)[0];
      if (current > quantized) {
        reversals++;
        reversal = Math.max(reversal, (current - quantized) * 100);
      }
      quantized = current;
      tonalDrift = Math.max(tonalDrift, Math.abs(current - previous) * 100);
    }
  }
  assert.equal(reversals, 402);
  assert(reversal < .21 && tonalDrift < .29);
  for (const item of references) {
    const middle = skinColour(item.position, 50).lab;
    const rose = skinColour(item.position, 0).lab, gold = skinColour(item.position, 100).lab;
    assert(rose[1] > middle[1] && middle[1] > gold[1]);
    assert(rose[2] < middle[2] && middle[2] < gold[2]);
  }
});

test('l’aplat et le contour suivent la peau, le reflet du nez garde une marge', () => {
  for (const item of references) for (const tone of standardTones) {
    const skin = skinColour(item.position, tone).hex;
    const {contour} = skinPaint(skin).palette;
    const gap = 100 * (toLab(skin)[0] - toLab(contour)[0]);
    assert(gap > 7.1 && gap < 7.7);
    for (const colour of Object.values(studyNoseColours(skin, 100, 100))) {
      assert(colour.match(/[\d.]+/g).map(Number).every(value => value >= 0 && value < 255));
    }
  }
  const sample = {pigmentation: 100, tonality: 75};
  for (const body of ['adult-h', 'adult-f']) {
    const svg = picture(sceneFor(body, 'broad'), 'tile', 'body', sample);
    const {hex} = skinColour(sample.pigmentation, sample.tonality);
    const {contour} = skinPaint(hex).palette;
    assert.match(svg, new RegExp(`data-adult-body="${body}"><path d="[^"]+" fill="${hex}"`));
    assert.match(svg, new RegExp(`class="head-shape"><path d="[^"]+" fill="${hex}" stroke="${contour}"`));
    if (body === 'adult-f') assert.match(svg, new RegExp(`data-chest-surface d="[^"]+" fill="${hex}"`));
  }
});

test('04 / 50 passe par la palette d’étude et rend les mêmes octets aux trois échelles', () => {
  let checks = 0;
  for (const body of ['adult-h', 'adult-f']) for (const morph of Object.keys(morphologies)) {
    for (const legacy of [false, true]) for (const [view] of views) {
      const scene = sceneFor(body, morph, {legacy});
      assert.equal(picture(scene, view, 'compare', anchor), picture(scene, view, 'compare'), body + morph + view + legacy);
      checks++;
    }
  }
  assert.equal(checks, 60);
});

test('les tons extrêmes gardent la géométrie, masques, identifiants, opacités et encres indépendantes', () => {
  const checks = [
    /<g data-layer="(?:rear|volume|front|sides|color|texture|lengths|accessories[^"]*)"/g,
    /<g data-bio-(?:iris|brows|beard|makeup)=/g, /<g data-pubic-hair=/g, /<g data-lash-count=/g
  ];
  for (const body of ['adult-h', 'adult-f']) for (const legacy of [false, true]) {
    const scene = sceneFor(body, 'neutral', {legacy});
    const input = structuredClone(scene);
    for (const [view] of views) {
      const old = picture(scene, view, 'geometry');
      for (const sample of [{pigmentation: 0, tonality: 0}, {pigmentation: 100, tonality: 100}]) {
        const rendered = picture(scene, view, 'geometry', sample);
        assert.equal(noInk(rendered), noInk(old));
        for (const key of checks) assert.deepEqual(groups(rendered, key), groups(old, key));
        const eyeWhite = svg => [...svg.matchAll(/<(?:ellipse|path) [^>]*fill="#ebebeb"[^>]*>/g)].map(result => result[0]);
        assert.deepEqual(eyeWhite(rendered), eyeWhite(old));
        if (legacy) {
          const sourceBrowInk = svg => [...groups(svg, /<g class="head-shape"/g)[0].matchAll(/<path [^>]*stroke-width="2\.[26]"[^>]*>/g)]
            .map(result => result[0]);
          assert(sourceBrowInk(old).length >= 2);
          assert.deepEqual(sourceBrowInk(rendered), sourceBrowInk(old));
        }
        assert.notEqual(rendered, old);
      }
    }
    assert.deepEqual(scene, input);
  }
});

test('les détails actifs dérivent leur encre, avec les mêmes repères de maturation', () => {
  for (const body of ['adult-h', 'adult-f']) {
    const scene = sceneFor(body, 'neutral', {maturity: 34, cosmetics: false});
    const low = picture(scene, 'tile', 'detail', {pigmentation: 0, tonality: 0});
    const high = picture(scene, 'tile', 'detail', {pigmentation: 100, tonality: 100});
    for (const keyword of ['data-nose-region', 'data-mouth-part', 'data-eye-anatomy', 'data-eye-detail',
      'data-bone-family', 'data-abdominal-part', 'data-belly-details', 'data-areola', 'data-nipple', 'data-pelvic-details',
      'data-mark-id', 'data-scar-id']) {
      assert(low.includes(keyword) && high.includes(keyword), keyword);
    }
    for (const pattern of [/<g data-bio-marks=/g, /<g data-bio-scars=/g, /<g data-thorax-details=/g,
      /<g data-bio-nose=/g, /<g data-bio-mouth=/g, /<g data-bone-reliefs=/g, /<g data-belly-details=/g,
      /<g data-pelvic-details=/g, /<g data-bio-details=/g]) {
      const first = groups(low, pattern), second = groups(high, pattern);
      assert(first.length > 0, String(pattern));
      assert.notDeepEqual(first, second, String(pattern));
    }
    const later = picture(sceneFor(body, 'neutral', {maturity: 100, cosmetics: false}), 'tile', 'detail', {pigmentation: 100, tonality: 100});
    assert.notDeepEqual(groups(later, /<g data-bio-scars=/g), groups(high, /<g data-bio-scars=/g));
  }
});
