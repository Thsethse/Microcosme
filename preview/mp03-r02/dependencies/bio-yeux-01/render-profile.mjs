import {character} from './render.mjs';

export const r02RenderVersion = 'bio-corps-06-r02-svg@1';
export const workshopRenderVersion = 'bio-corps-06-r02-svg@1/historical-eyes';
export const skinRenderVersion = 'bio-epure-03-l04-svg@1';
export const skinHistoricalEyesVersion = skinRenderVersion + '/historical-eyes';

export function workshopProfile(naturalEyes, withSkin) {
  if (withSkin) return naturalEyes ? skinRenderVersion : skinHistoricalEyesVersion;
  return naturalEyes ? r02RenderVersion : workshopRenderVersion;
}

export function hasNaturalEyes(profile) {
  return profile === r02RenderVersion || profile === skinRenderVersion;
}
const frames = {head: '-30 -65 220 225', tile: '-40 -85 240 355', mini: '-35 -68 230 245'};

export function renderView(input, {view = 'head', frame = frames[view], ...options}) {
  return character(input, {...options, headOnly: view !== 'tile', smallScale: view === 'mini'})
    .replace(/viewBox="[^"]*"/, `viewBox="${frame}"`);
}
