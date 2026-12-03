import {rgb} from '../bio-col-01/palette.mjs';
import {noseColours} from './nose.mjs';
import {contrastColour, historical, toLab} from './skin-colour.mjs';

const oldContour = '#c2a873';
const oldLip = '#af4b32';

export function skinNoseColours(skin, fills, lines) {
  const colours = noseColours(skin, fills, lines);
  const base = rgb(skin).map(channel => channel * 255);
  const highlights = {root: [.035, .023, .013], tip: [.105, .074, .038]};
  for (const [role, ratios] of Object.entries(highlights)) {
    const wanted = ratios.map((ratio, i) => base[i] * ratio * fills / 100);
    const scale = Math.min(1, ...wanted.map((delta, i) => delta > 0 ? .9 * (255 - base[i]) / delta : 1));
    if (scale < 1) colours[role] = 'rgb(' + base.map((value, i) => +(value + scale * wanted[i]).toFixed(3)).join(',') + ')';
  }
  return colours;
}

export function skinPaint(skin) {
  const contour = contrastColour(skin, oldContour);
  const lipScale = Math.min(1, toLab(skin)[0] / toLab(historical.hex)[0]);
  const lip = contrastColour(skin, oldLip, lipScale);
  const inks = new Map([[historical.hex, skin], [oldContour, contour], [oldLip, lip]]);
  return {
    palette: {skin, contour},
    noseColours: skin === historical.hex ? undefined : skinNoseColours,
    facePaint(markup) {
      if (skin === historical.hex) return markup;
      // Only the inherited facial subassembly is in scope here. Natural
      // eyelids, highlights, marks and scars use the real paint functions.
      return markup.replace(/<(?:path|ellipse)\b[^>]*\/>/g, tag => {
        if (/data-brow-side=|stroke-width="2\.[26]"/.test(tag)) return tag;
        return tag.replace(/\b(fill|stroke)="(#[\da-f]{6})"/g, (match, attr, colour) => {
          return inks.has(colour) ? `${attr}="${inks.get(colour)}"` : match;
        });
      });
    }
  };
}
