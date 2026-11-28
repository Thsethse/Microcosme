import {renderView} from '../../bio-yeux-01/render-profile.mjs';

export {skinPaint, skinNoseColours as studyNoseColours} from '../../bio-yeux-01/skin-paint.mjs';

export const views = [
  ['head', 'Portrait · 300 px'],
  ['tile', 'Corps · 178 px'],
  ['mini', 'Miniature · 70 × 70 px']
];

export function picture(scene, view, instance, sample, frame) {
  const options = {
    ...scene.options, view, frame, instance, naturalEyes: true,
    boneReliefs: true, bellyFinish: true, pelvicDetails: true
  };
  if (sample) options.skin = sample;
  return renderView(scene.input, options);
}
