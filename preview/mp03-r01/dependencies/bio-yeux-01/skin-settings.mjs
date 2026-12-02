import {historical} from './skin-colour.mjs';

export const historicalSkin = Object.freeze({pigmentation: historical.position, tonality: 50});

export function validateSkin(value) {
  if (!value || ![Object.prototype, null].includes(Object.getPrototypeOf(value)) ||
      Object.keys(value).length !== 2 || !Object.hasOwn(value, 'pigmentation') || !Object.hasOwn(value, 'tonality')) {
    throw new Error('Pigmentation de la peau · pigmentation et tonalité requises.');
  }
  for (const [key, label] of [['pigmentation', 'Pigmentation'], ['tonality', 'Tonalité']]) {
    if (!Number.isFinite(value[key]) || value[key] < 0 || value[key] > 100) {
      throw new RangeError(`${label} de la peau · nombre fini entre 0 et 100 requis.`);
    }
  }
  return value;
}

export function isHistoricalSkin({pigmentation, tonality}) {
  return pigmentation === historicalSkin.pigmentation && tonality === historicalSkin.tonality;
}
