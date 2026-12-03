import {ordinaryChoices} from './catalogue.mjs';
import {palette} from '../bio-col-01/palette.mjs';
import {irisPalette} from './iris.mjs';

export const adultGeneratorVersion = 'bio-socle-03.gen@1';
export const adultProfileVersion = 'bio-socle-03.adulte@1.0.0';

export function freezeProfile(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freezeProfile);
    Object.freeze(value);
  }
  return value;
}

export const adultProfile = freezeProfile({
  version: adultProfileVersion,
  catalogueRevision: 'e4d0657647c2b3654ff26467d9fd581db3704f55',
  bodies: ['adult-h', 'adult-f'],
  bodyWeights: [.5, .5],
  corpulence: {limits: [0,20,35,60,75,90,100], weights: [.05,.15,.40,.25,.12,.03]},
  muscle: {limits: [0,20,45,70,85,100], weights: [.25,.40,.25,.08,.02]},
  morphology: {limits: [0,.20,.55,1], weights: [.6,.3,.1]},
  sharedRank: .15,
  uniformPart: .10,
  structureTriangular: {H: .85, F: .90},
  flatChest: .15,
  pubicHair: {H: {zero:.25, mode:35}, F: {zero:.40, mode:25}},
  skinAnchor: .20,
  pigmentInfluence: .10,
  hair: [
    {id:'noir', weight:.30, score:1, keys:['noir-profond','noir-ebene']},
    {id:'brun', weight:.35, score:.4, keys:['brun-sombre','brun-chocolat','chatain','chatain-clair']},
    {id:'blond', weight:.20, score:-1, keys:['blond-cendre','blond-dore','blond-pale']},
    {id:'roux', weight:.10, score:-.4, keys:['roux-cuivre','roux-auburn']},
    {id:'gris-blanc', weight:.05, score:0, keys:['gris-acier','gris-perle','blanc-ivoire']}
  ],
  iris: [
    {id:'brun', weight:.40, score:1, keys:['brun-sombre','marron']},
    {id:'noisette-ambre', weight:.20, score:.3, keys:['noisette','ambre']},
    {id:'bleu', weight:.20, score:-1, keys:['bleu','bleu-clair']},
    {id:'vert', weight:.15, score:-.6, keys:['vert']},
    {id:'gris', weight:.05, score:-.2, keys:['gris']}
  ],
  heterochromia: .02,
  centralHeterochromia: .5,
  pupilShape: 'circle',
  upperFolds: [.10,.80,.10],
  lowerFolds: [.80,.17,.03],
  lashCount: [.10,.70,.17,.03],
  markedShadows: .12,
  markedPuffs: .08,
  unmarkedZero: .65,
  browAnchor: .20,
  absentBrows: .01,
  monobrow: .04,
  linkedColours: [.85,.12,.03],
  beard: {weights:[.40,.25,.25,.10], shavedAmongHidden:.25, limits:[.1,35,70,100],
    zones:{sideburns:.55,cheeks:.55,moustache:.35,soulPatch:.22,chin:.62,jaw:.55}},
  marks: {gates:{mole:.35,birth:.05,pigment:.02,freckles:.15,pigmentGroup:.01},
    freckleInfluence:.03, extra:.01, reference:.85},
  hairOptions: {accessories:.80,contrast:.85,monochrome:.03},
  hairstyles: `
afro:U asym_long:U bob:U braids:U bun:U classic:U curls:U fringe_bob:U long_curls:U long_straight:U mid_waves:U p5-019:D
p5-019:G p5-020:D p5-020:G p5-021:D p5-022:D p5-022:G p5-023:D p5-023:G p5-024:D p5-024:G p5-025:D p5-025:G
p5-026:D p5-026:G p5-027:D p5-027:G p5-028:D p5-028:G p5-029:D p5-029:G p5-030:D p5-030:G p5-031:D p5-031:G
p5-032:D p5-032:G p5-033:D p5-033:G p5-034:D p5-034:G p5-035:D p5-035:G p5-036:D p5-036:G p5-037:D p5-037:G
p5-038:D p5-038:G p5-039:D p5-039:G p5-040:D p5-040:G p5-041:D p5-041:G p5-042:D p5-042:G p5-043:D p5-043:G
p5-044:D p5-044:G p5-045:D p5-045:G p5-046:D p5-046:G p5-047:D p5-047:G p5-048:D p5-048:G p5-049:D p5-049:G
p5-050:D p5-051:D p5-051:G p5-052:D p5-052:G p5-053:D p5-053:G p5-054:D p5-054:G p5-055:D p5-055:G p5-056:D
p5-056:G p5-057:D p5-057:G p5-058:D p5-058:G p5-059:D p5-060:D p5-060:G p5-061:D p5-062:G p5-063:D p5-063:G
p5-064:D p5-064:G p5-065:G p5-066:D p5-066:G p5-067:D p5-067:G p5-068:D p5-068:G p5-069:D p5-069:G p5-070:D
p5-071:D p5-071:G p5-072:D p5-072:G pony:U shaved:U short:U side_braid:U waist_curls:U waist_straight:U waist_waves:U
`.trim().split(/\s+/)
});

export function pigmentWeights(families, influence, anchor) {
  const mean = families.reduce((sum, {weight,score}) => sum + weight * score, 0);
  const z = (2 * anchor - 11) / 11;
  return families.map(({weight,score}) => weight * (1 + influence * z * (score - mean)));
}

export function pigmentKeys(families, influence, anchor) {
  const weights = pigmentWeights(families, influence, anchor);
  return families.flatMap(({keys}, index) => keys.map(key => [key, weights[index] / keys.length]));
}

function checkWeights(weights, label) {
  if (!weights.length || weights.some(weight => !Number.isFinite(weight) || weight <= 0) ||
      Math.abs(weights.reduce((sum, value) => sum + value, 0) - 1) > 1e-12) {
    throw new RangeError(`Poids de profil invalides · ${label}`);
  }
}

export function validateAdultProfile(profile) {
  if (typeof profile?.version !== 'string' || !/^[A-Za-z0-9.@_-]+$/.test(profile.version)) {
    throw new TypeError('Version de profil adulte invalide.');
  }
  function shape(value, reference, path) {
    if (typeof reference === 'number') {
      if (!Number.isFinite(value)) throw new RangeError(`Nombre de profil invalide · ${path}`);
    } else if (Array.isArray(reference) || (reference && typeof reference === 'object')) {
      if (!value || Array.isArray(value) !== Array.isArray(reference) ||
          Object.keys(value).length !== Object.keys(reference).length) {
        throw new TypeError(`Structure de profil invalide · ${path}`);
      }
      for (const key of Object.keys(reference)) shape(value[key], reference[key], `${path}.${key}`);
    } else if (typeof value !== typeof reference) {
      throw new TypeError(`Champ de profil invalide · ${path}`);
    }
  }
  shape(profile, adultProfile, 'profil');
  const groups = ['bodyWeights','upperFolds','lowerFolds','lashCount','linkedColours'];
  for (const key of groups) checkWeights(profile[key], key);
  for (const key of ['corpulence','muscle','morphology']) {
    const {limits,weights} = profile[key];
    checkWeights(weights,key);
    if (limits[0] !== 0 || limits.at(-1) !== adultProfile[key].limits.at(-1) ||
        limits.some((limit,index) => index && limit <= limits[index-1])) {
      throw new RangeError(`Limites de profil invalides · ${key}`);
    }
  }
  const probabilities = [
    profile.sharedRank, profile.uniformPart, ...Object.values(profile.structureTriangular),
    profile.flatChest, ...Object.values(profile.pubicHair).map(({zero})=>zero), profile.skinAnchor,
    profile.heterochromia, profile.centralHeterochromia, profile.markedShadows, profile.markedPuffs,
    profile.unmarkedZero, profile.browAnchor, profile.absentBrows, profile.monobrow,
    profile.beard.shavedAmongHidden, ...Object.values(profile.beard.zones),
    ...Object.values(profile.marks.gates), profile.marks.extra, profile.marks.reference,
    ...Object.values(profile.hairOptions)
  ];
  if (probabilities.some(p=>p<0||p>1) || profile.marks.freckleInfluence < 0 ||
      profile.marks.freckleInfluence > Math.min(profile.marks.gates.freckles,1-profile.marks.gates.freckles) ||
      profile.pigmentInfluence < 0 ||
      Object.values(profile.pubicHair).some(({mode})=>mode<.1||mode>100) ||
      profile.beard.limits[0]!==.1 || profile.beard.limits.at(-1)!==100 ||
      profile.beard.limits.some((limit,index)=>index&&limit<=profile.beard.limits[index-1]) ||
      Object.values(profile.beard.zones).every(p=>p===0)) {
    throw new RangeError('Limites de profil adulte invalides.');
  }
  checkWeights(profile.beard.weights,'pilosité');
  const keyList = keys => [...keys].sort().join(' ');
  if (profile.pupilShape !== 'circle' || profile.bodies.join(' ') !== 'adult-h adult-f' ||
      profile.hairstyles.join(' ') !== keyList(ordinaryChoices.map(({key})=>key))) {
    throw new RangeError('Catalogue ou porteur du profil adulte invalide.');
  }
  const palettes = [
    [profile.hair,palette.filter(item=>item.category==='natural')],
    [profile.iris,irisPalette.filter(item=>item.family==='natural')]
  ];
  for (const [families, available] of palettes) {
    if (keyList(families.flatMap(({keys})=>keys)) !== keyList(available.map(({id})=>id)) ||
        new Set(families.map(({id})=>id)).size !== families.length) {
      throw new RangeError('Palette naturelle de profil invalide.');
    }
    checkWeights(families.map(({weight})=>weight),'pigments nominaux');
    for (const anchor of [0,11]) checkWeights(pigmentWeights(families,profile.pigmentInfluence,anchor),'pigments conditionnés');
  }
  if (profile.version === adultProfileVersion && JSON.stringify(profile) !== JSON.stringify(adultProfile)) {
    throw new RangeError('Le profil adulte initial est immuable.');
  }
  return profile;
}
