import {references, skinColour, standardTones, toLab} from './colour.mjs';
import {skinPaint, studyNoseColours} from './projection.mjs';
import {luminance} from '../../bio-col-01/palette.mjs';

let compressed = 0, reversals = 0, maximumReversal = 0, maxTonalDrift = 0;
const asChannels = colour => colour.match(/[\d.]+/g).map(Number);
const lightness = colour => 100 * toLab(colour)[0];
const distance = (a, b) => 100 * Math.hypot(...a.map((value, i) => value - b[i]));
const lightRange = [Infinity, -Infinity];
let noseReduced = 0, noseCeiling = 0;
const backgrounds = ['#fffdf8', '#474c55'];
const contrast = Object.fromEntries(backgrounds.map(colour => [colour, {ratio: Infinity}]));
for (let tonality = 0; tonality <= 100; tonality++) {
  let previous = Infinity;
  for (let step = 0; step <= 1000; step++) {
    const pigmentation = step / 10;
    const result = skinColour(pigmentation, tonality);
    compressed += Number(result.compressed);
    const light = lightness(result.hex);
    if (light > previous) {
      reversals++;
      maximumReversal = Math.max(maximumReversal, light - previous);
    }
    previous = light;
    maxTonalDrift = Math.max(maxTonalDrift, Math.abs(light - lightness(skinColour(pigmentation).hex)));
    const gap = light - lightness(skinPaint(result.hex).palette.contour);
    lightRange[0] = Math.min(lightRange[0], gap);
    lightRange[1] = Math.max(lightRange[1], gap);
  }
}
for (const {id, position} of references) for (const tone of standardTones) {
  const {hex} = skinColour(position, tone);
  const colours = studyNoseColours(hex, 100, 100);
  const peak = Math.max(...asChannels(colours.tip));
  if (asChannels(colours.tip)[0] < Math.min(255, Number.parseInt(hex.slice(1, 3), 16) * 1.105) - .001) noseReduced++;
  noseCeiling += Number(peak >= 255);
  const outline = skinPaint(hex).palette.contour;
  for (const background of backgrounds) {
    const a = luminance(outline), b = luminance(background);
    const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    if (ratio < contrast[background].ratio) contrast[background] = {id, tone, outline, ratio};
  }
}
const table = references.map(({id, position}) => {
  const samples = standardTones.map(tone => skinColour(position, tone));
  return {id, colours: samples.map(sample => sample.hex), lightness: lightness(samples[2].hex),
    extremeDistance: distance(toLab(samples[0].hex), toLab(samples[4].hex))};
});
console.log(JSON.stringify({
  samples: 101101, compressed, reversals, maximumReversal, maxTonalDrift, lightRange, noseReduced, noseCeiling, contrast, table
}, (key, value) => typeof value === 'number' ? Number(value.toFixed(5)) : value, 2));
