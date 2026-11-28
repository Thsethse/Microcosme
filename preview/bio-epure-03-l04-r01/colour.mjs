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

const dot = (a, b, c, vector) => a * vector[0] + b * vector[1] + c * vector[2];
const linear = n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
const srgb = n => n <= .0031308 ? 12.92 * n : 1.055 * n ** (1 / 2.4) - .055;
const rgb = hex => hex.slice(1).match(/../g).map(channel => Number.parseInt(channel, 16) / 255);
const hexOf = channels => '#' + channels.map(channel =>
  Math.round(Math.max(0, Math.min(1, channel)) * 255).toString(16).padStart(2, '0')).join('');

export function toLab(hex) {
  const input = rgb(hex).map(linear);
  const cone = [
    dot(.4122214708, .5363325363, .0514459929, input),
    dot(.2119034982, .6806995451, .1073969566, input),
    dot(.0883024619, .2817188376, .6299787005, input)
  ].map(Math.cbrt);
  return [
    dot(.2104542553, .7936177850, -.0040720468, cone),
    dot(1.9779984951, -2.4285922050, .4505937099, cone),
    dot(.0259040371, .7827717662, -.8086757660, cone)
  ];
}

function fromLab(lab) {
  const cone = [
    dot(1, .3963377774, .2158037573, lab),
    dot(1, -.1055613458, -.0638541728, lab),
    dot(1, -.0894841775, -1.2914855480, lab)
  ].map(value => value ** 3);
  return [
    dot(4.0767416621, -3.3077115913, .2309699292, cone),
    dot(-1.2684380046, 2.6097574011, -.3413193965, cone),
    dot(-.0041960863, -.7034186147, 1.7076147010, cone)
  ].map(srgb);
}

const inGamut = channels => channels.every(channel => channel >= -1e-7 && channel <= 1 + 1e-7);

export function renderColour(lab) {
  let channels = fromLab(lab);
  if (inGamut(channels)) return {hex: hexOf(channels), compressed: false};
  const [light, a, b] = lab;
  let low = 0, high = 1;
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;
    channels = fromLab([light, a * middle, b * middle]);
    if (inGamut(channels)) low = middle;
    else high = middle;
  }
  return {hex: hexOf(fromLab([light, a * low, b * low])), compressed: true};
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
