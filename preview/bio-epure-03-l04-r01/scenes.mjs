import {referenceAbdominals} from '../../bio-yeux-01/abdominals.mjs';
import {referenceStructure, structureControls} from '../../bio-yeux-01/body-structure.mjs';
import {referenceChest} from '../../bio-yeux-01/chest.mjs';
import {referencePectorals} from '../../bio-yeux-01/pectorals.mjs';
import {referenceThoraxDetails} from '../../bio-yeux-01/thorax-details.mjs';
import {initialProceduralFace} from '../../bio-yeux-01/procedural-face.mjs';
import {controls, model, presets} from '../bio-vis-p5-i6/model.mjs';

const extremes = (axes, end) => Object.fromEntries(Object.entries(axes).map(([key, axis]) => [key, axis[end]]));
export const morphologies = {
  neutral: {label: 'Neutre', face: {}, corpulence: 50, structure: referenceStructure},
  slender: {label: 'Allongé et mince', face: presets.tall.values, corpulence: 20, structure: {...referenceStructure, waist: 87}},
  broad: {label: 'Large et intermédiaire', face: presets.broad.values, corpulence: 69, structure: {...referenceStructure, thorax: 115, pelvis: 112}},
  min: {label: 'Minima du visage et du corps', face: extremes(controls, 'min'), corpulence: 0, structure: extremes(structureControls, 'min')},
  max: {label: 'Maxima du visage et du corps', face: extremes(controls, 'max'), corpulence: 100, structure: extremes(structureControls, 'max')}
};

export function sceneFor(body, morph = 'neutral', {style = 'p5-071', local = true, cosmetics = true, maturity = 34, legacy = false} = {}) {
  const isF = body === 'adult-f';
  const {face, corpulence, structure} = morphologies[morph];
  const input = {...face, body, style, arrangement: 'G', corpulence, structure};
  const options = {
    ...(legacy ? {} : initialProceduralFace()),
    hairColor: 'chatain-clair', beardCategory: isF ? 'F' : 'H'
  };
  if (local) {
    Object.assign(input, isF ? {chest: {...referenceChest, volume: 57}} : {pectorals: {...referencePectorals, volume: 65}});
    input.abdominals = {...referenceAbdominals, volume: 76};
    input.thoraxDetails = {...referenceThoraxDetails[body], pigment: 56};
    input.pubicHairLength = 49;
    Object.assign(options, {
      iris: {primary: 'vert', secondary: 'bleu', heterochromia: 'complete'},
      details: {lashes: {count: 2}, lower: {count: 1}, shadows: {intensity: 64, volume: 44}},
      beard: {length: 22, zones: {chin: true, moustache: true}},
      marks: [{id: 'm1', type: 'mole'}, {id: 'm2', type: 'birth', x: 79, y: 66},
        {id: 'm3', type: 'pigment', x: 28, y: 67}, {id: 'm4', type: 'freckles', density: 54},
        {id: 'm5', type: 'pigmentGroup', density: 28, zones: ['temples', 'jaw']}],
      scars: [{id: 's1', x: 31, y: 58, length: 39, width: 30, maturity, sutures: true},
        {id: 's2', mode: 'patch', x: 69, y: 58, length: 24, width: 25, maturity}],
      makeup: cosmetics ? {
        lips: {enabled: true, intensity: 49}, shadow: {enabled: true, colour: '#79549e', intensity: 45},
        liner: {enabled: true, colour: '#28272d'},
        blush: {enabled: true, colour: '#d78399', intensity: 55},
        paint: {elements: [{shape: 'star', x: 22, y: 63, colour: '#397e62', size: 38}]}
      } : null
    });
  }
  return {input, options};
}

export function closeViews(scene) {
  const {base: {head: {cx, cy, rx, ry}}, anchors} = model(scene.input);
  const chin = anchors.chin[1];
  return [
    ['head', 'Peau du visage, lèvres et paupières', [cx - rx * 1.21, cy - ry * .52, rx * 2.42, ry * 1.55].join(' ')],
    ['head', 'Marques, cicatrices et maquillage', [cx - rx * 1.08, cy - ry * .24, rx * 2.16, ry * 1.04].join(' ')],
    ['tile', 'Thorax, reliefs et aréoles', [cx - 62, chin - 5, 124, (249 - chin) * .55].join(' ')],
    ['tile', 'Abdominaux, plis et pilosité', [cx - 57, chin + (249 - chin) * .37, 114, (249 - chin) * .46].join(' ')]
  ];
}
