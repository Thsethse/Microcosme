import {oklab as toLab, srgbFromOKLab} from '../../bio-col-01/palette.mjs';

export {toLab};

export const references = [
  ['Ivoire rosé', '#f5e1d3'], ['Beige rosé', '#edcbb8'], ['Beige pêche', '#e5bba0'],
  ['Beige doré', '#dbbf88'], ['Beige chaud', '#cfa77e'], ['Beige ambré', '#bc906b'],
  ['Brun clair', '#aa7955'], ['Brun cuivré', '#956447'], ['Brun chaud', '#805039'],
  ['Brun profond', '#69402e'], ['Brun sombre', '#503126'], ['Brun intense', '#38241e']
].map(([name, hex], index) => ({
  id: String(index + 1).padStart(2, '0'), name, hex, position: index * 100 / 11
}));

export const historical = references[3];
export const standardTones = [0, 25, 50, 75, 100];

const hexOf = channels => '#' + channels.map(channel =>
  Math.round(Math.max(0, Math.min(1, channel)) * 255).toString(16).padStart(2, '0')).join('');

const inGamut = channels => channels.every(channel => channel >= -1e-7 && channel <= 1 + 1e-7);

export function renderColour(lab) {
  let channels = srgbFromOKLab(lab);
  if (inGamut(channels)) return {hex: hexOf(channels), compressed: false};
  const [light, a, b] = lab;
  let low = 0, high = 1;
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;
    channels = srgbFromOKLab([light, a * middle, b * middle]);
    if (inGamut(channels)) low = middle;
    else high = middle;
  }
  return {hex: hexOf(srgbFromOKLab([light, a * low, b * low])), compressed: true};
}

const anchors = references.map(({hex}) => toLab(hex));

export function skinColour(pigmentation, tonality = 50) {
  if (![pigmentation, tonality].every(value => Number.isFinite(value) && value >= 0 && value <= 100)) {
    throw new RangeError('La pigmentation et la tonalité doivent être comprises entre 0 et 100.');
  }
  const index = Math.min(10, Math.floor(pigmentation * 11 / 100));
  const part = pigmentation * 11 / 100 - index;
  const lab = anchors[index].map((value, channel) => value + (anchors[index + 1][channel] - value) * part);
  const reference = references.find(item => item.position === pigmentation);
  if (tonality === 50 && reference) return {hex: reference.hex, lab: anchors[references.indexOf(reference)], compressed: false};

  // Preserve perceptual lightness. Reduce chromatic travel at both ends.
  const shift = (tonality - 50) / 50 * (.64 + .36 * Math.sin(Math.PI * pigmentation / 100));
  lab[1] -= .012 * shift;
  lab[2] += .0135 * shift;
  return {...renderColour(lab), lab};
}

export function contrastColour(skin, oldInk, strength = 1) {
  if (skin === historical.hex) return oldInk;
  const base = toLab(skin), former = toLab(historical.hex), ink = toLab(oldInk);
  return renderColour(base.map((value, index) => value + (ink[index] - former[index]) * strength)).hex;
}
