import {controls as morphControls} from '../../preview/bio-vis-p5-i6/model.mjs';
import {abdominalControls} from '../abdominals.mjs';
import {restoreAdultSettings} from '../adult-settings.mjs';
import {beardPresets, normalizeBeard} from '../beard.mjs';
import {structureControls} from '../body-structure.mjs';
import {chestControls} from '../chest.mjs';
import {normalizeDetails} from '../details.mjs';
import {eyeControls, normalizeEyes} from '../eyes.mjs';
import {normalizeIris} from '../iris.mjs';
import {normalizeMakeup} from '../makeup.mjs';
import {normalizeMarks} from '../marks.mjs';
import {normalizeMouth} from '../mouth.mjs';
import {normalizeNose} from '../nose.mjs';
import {pectoralControls} from '../pectorals.mjs';
import {initialProceduralFace} from '../procedural-face.mjs';
import {residentSchema, skinResidentVersion} from '../resident.mjs';
import {normalizeScars, scarPresets} from '../scars.mjs';
import {historicalSkin} from '../skin-settings.mjs';
import {thoraxDetailControls} from '../thorax-details.mjs';

export const representations = {portrait: 'head', pawn: 'tile', thumbnail: 'mini'};
export const bases = ['adult-h', 'adult-f'];
export const levels = [0, .37125, .5, 1];

function axes(controls, ratio, round = value => value) {
  return Object.fromEntries(Object.entries(controls).map(([key, {min, max}]) =>
    [key, round(min + (max - min) * ratio)]));
}

export function bodySettings(body, ratio) {
  return {
    structure: axes(structureControls, ratio, Math.round),
    corpulence: 100 * ratio,
    thoraxDetails: axes(thoraxDetailControls, ratio),
    abdominals: axes(abdominalControls, ratio),
    pubicHairLength: 100 * ratio,
    ...(body === 'adult-f' ? {chest: axes(chestControls, ratio)} : {pectorals: axes(pectoralControls, ratio)})
  };
}

export function combinedResident(body, ratio) {
  const {structure, ...physical} = bodySettings(body, ratio);
  const defaults = initialProceduralFace();
  const atReference = ratio === .5;
  return {
    schema: residentSchema,
    version: skinResidentVersion,
    identity: {id: 'convergence-' + body + '-' + ratio},
    biology: {
      body, structure, morphology: axes(morphControls, ratio),
      skin: atReference ? {...historicalSkin} : {pigmentation: 100 * ratio, tonality: 100 * (1 - ratio)},
      naturalHairColor: 'chatain-clair',
      face: {
        ...defaults,
        eyes: atReference ? defaults.eyes : normalizeEyes(axes(eyeControls, ratio)),
        iris: normalizeIris({heterochromia:'central', secondarySize:37.125}),
        details: normalizeDetails({}),
        brows: {...defaults.brows, height: ratio === 1 ? 94.875 : defaults.brows.height},
        nose: normalizeNose({length:55 + 95 * ratio, wings:60 + 100 * ratio}),
        mouth: normalizeMouth({width:60 + 70 * ratio, upper:40 + 142 * ratio})
      },
      marks: normalizeMarks([{id:'m1',type:'freckles',seed:'convergence · rousseur'}])
    },
    physical: {
      ...physical,
      beard: normalizeBeard({...beardPresets.short.values, colourMode:'independent', colour:'brun-sombre'})
    },
    acquired: {
      marks: normalizeMarks([{id:'m2',type:'mole',x:31.125,y:71.75}]),
      scars: normalizeScars([{id:'s1',seed:'convergence · cicatrice',...scarPresets.sutured.values,maturity:100*ratio}])
    },
    voluntary: {
      hairstyle: {style:'p5-061', arrangement: ratio === 1 ? 'D' : 'G'},
      dye: 'bleu-vif',
      shaved: body === 'adult-f' && atReference,
      makeup: normalizeMakeup({
        lips:{enabled:true},
        shadow:{enabled:true},
        liner:{enabled:true},
        blush:{enabled:true},
        paint:{enabled:true,elements:[{shape:'star',x:26.125,mirror:true},{shape:'ring',x:73.25}]}
      })
    },
    history: [{target:'acquired.scars.s1', source:'Événement du témoin de test'}],
    generation: {seed:'métadonnée du témoin', generatorVersion:'version étrangère au lecteur'}
  };
}

export function atelierInputs(resident) {
  const {biology, physical: {beard, ...body}, acquired, voluntary} = resident;
  const selection = restoreAdultSettings({...biology.morphology,...voluntary.hairstyle,body:'standard'},
    biology.body, {...body, structure:biology.structure});
  const settings = {
    ...biology.face, form:'custom', skin:biology.skin, flat:true, colour:voluntary.dye,
    beard:voluntary.shaved ? undefined : beard, beardCategory:'H',
    marks:[...biology.marks, ...acquired.marks], scars:acquired.scars, makeup:voluntary.makeup
  };
  return {selection, settings};
}
