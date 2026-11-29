import {seededIndex} from './draw.mjs';
import {adultGeneratorVersion, adultProfileVersion, adultProfile, freezeProfile, pigmentKeys, validateAdultProfile} from './adult-generation-profile.mjs';
import {residentSchema, skinResidentVersion, serializeResident} from './resident.mjs';
import {characterInput} from './appearance.mjs';
import {restoreAdultSettings} from './adult-settings.mjs';
import {model, controls as morphControls} from '../preview/bio-vis-p5-i6/model.mjs';
import {structureControls} from './body-structure.mjs';
import {pectoralControls} from './pectorals.mjs';
import {chestControls} from './chest.mjs';
import {abdominalControls} from './abdominals.mjs';
import {referenceThoraxDetails, thoraxDetailControls} from './thorax-details.mjs';
import {references as skinReferences} from './skin-colour.mjs';
import {faceReferenceMarkup} from './render.mjs';
import {eyeControls, eyesFor, acceptsEyes} from './eyes.mjs';
import {irisControls, solveIris} from './iris.mjs';
import {detailControls, solveDetails} from './details.mjs';
import {browControls, solveBrows} from './brows.mjs';
import {browHeightRange, historicalBrowHeight} from './brow-height-control.mjs';
import {noseControls, solveNose, NoseFitError} from './nose.mjs';
import {mouthControls, solveMouth, MouthFitError} from './mouth.mjs';
import {beardControls, solveBeard} from './beard.mjs';
import {markTypes, markTones, markShapes, markZones, normalizeMarks, solveMarks} from './marks.mjs';
import {initialProceduralFace} from './procedural-face.mjs';

const word = 2 ** 32;
const attempts = 16;
const divisions = 12;
const defaults = initialProceduralFace();
const profileSeparator = '+profile=';

function seedValid(seed) {
  if (typeof seed !== 'string' || !seed.length || seed.length > 128) {
    throw new RangeError('Graine adulte requise (1 à 128 unités UTF-16).');
  }
}

function stream(seed, ...labels) {
  return seededIndex(JSON.stringify([adultGeneratorVersion, seed, ...labels]));
}

function seedHex(next) {
  return Array.from({length:4}, () => next(word).toString(16).padStart(8,'0')).join('');
}

export function deriveAdultSeeds(seed, count) {
  seedValid(seed);
  if (!Number.isSafeInteger(count) || count < 1 || count > 10000) throw new RangeError('Effectif de recette invalide.');
  const seeds = Array.from({length:count}, (_, index) => seedHex(stream(seed,'planche',index)));
  if (new Set(seeds).size !== seeds.length) throw new Error('Collision de graines individuelles.');
  return seeds;
}

export function adultReplayRequest(resident) {
  const code = resident?.generation?.generatorVersion;
  const parts = typeof code === 'string' && code.split(profileSeparator);
  if (!parts || parts.length !== 2 || !parts.every(part=>/^[A-Za-z0-9.@_-]+$/.test(part))) {
    throw new Error('Provenance composée absente ou incompatible avec le rejeu.');
  }
  return {id:resident.identity.id, seed:resident.generation.seed, generatorVersion:parts[0], profileVersion:parts[1]};
}

function weightedIndex(weights, rank) {
  let remaining = rank * weights.reduce((sum,weight)=>sum+weight,0);
  for (let index=0; index<weights.length-1; index++) {
    remaining -= weights[index];
    if (remaining < 0) return index;
  }
  return weights.length-1;
}

function roundedGrid(min, max, scale, inclusive = true) {
  const first = Math.ceil(min * scale - 1e-9);
  const last = inclusive ? Math.floor(max * scale + 1e-9) : Math.ceil(max * scale - 1e-9) - 1;
  return {first,last,scale};
}

function uniform(grid, rank) {
  return (grid.first + Math.floor(rank * (grid.last-grid.first+1))) / grid.scale;
}

function triangle(min, max, mode, rank) {
  const pivot = (mode-min)/(max-min);
  return rank < pivot ? min + Math.sqrt(rank*(max-min)*(mode-min))
    : max - Math.sqrt((1-rank)*(max-min)*(max-mode));
}

function centered(min, max, mode, rank, scale = 10, tail = .10, inclusive = true) {
  const grid = roundedGrid(min,max,scale,inclusive);
  if (grid.first === grid.last) return grid.first/scale;
  if (rank < tail) return uniform(grid, rank/tail);
  const continuous = triangle(min,max,mode,(rank-tail)/(1-tail));
  const rounded = Math.min(grid.last, Math.max(grid.first,Math.round(continuous*scale)));
  return rounded === 0 ? 0 : rounded/scale;
}

function band(group, rank) {
  const index = weightedIndex(group.weights,rank);
  return {index, min:group.limits[index], max:group.limits[index+1],
    inclusive:index===group.weights.length-1};
}

function morphValue({min,max}, profile, signedRank) {
  const sign = signedRank < .5 ? -1 : 1;
  const rank = signedRank*2 % 1;
  const {index,min:low,max:high,inclusive} = band(profile.morphology,rank);
  const residual = (rank-profile.morphology.weights.slice(0,index).reduce((sum,w)=>sum+w,0))/profile.morphology.weights[index];
  const span = sign < 0 ? 1-min : max-1;
  const offset = uniform(roundedGrid(span*low,span*high,1000,inclusive), Math.min(1-Number.EPSILON,Math.max(0,residual)));
  return (1000+sign*Math.round(offset*1000))/1000;
}

function choice(entries, rank) {
  return entries[weightedIndex(entries.map(([,weight])=>weight),rank)][0];
}

function sampleAxes(controls, rank, defaults = {}, tail = .10) {
  return Object.fromEntries(Object.entries(controls).map(([key,{min,max,neutral}])=>
    [key,centered(min,max,defaults[key]??neutral,rank(key),key==='irisRatio'?1000:10,tail)]));
}

function getRanks(seed) {
  return (...keys) => (stream(seed,...keys)(word)+.5)/word;
}

function shared(ranks, profile, family, axis, pivots, measurements) {
  const parent = pivots[axis];
  const usePivot = parent !== undefined && ranks(family,axis,'partage') < profile.sharedRank;
  const own = ranks(family,axis);
  const result = usePivot ? ranks(family,parent) : own;
  if (parent !== undefined) measurements[axis] = {used:usePivot,pivot:ranks(family,parent),result};
  return result;
}

function constitution(profile, ranks, body, diagnostics) {
  const structureLinks = {neck:'shoulders',thorax:'shoulders',waist:'pelvis'};
  const morphLinks = {forehead_width:'skull_width',temple_width:'skull_width',forehead_height:'skull_height',
    jowls:'cheek_width',jaw_width:'cheek_width'};
  const structure = Object.fromEntries(Object.entries(structureControls).map(([key,{min,max}])=>
    [key,key==='base'?100:centered(min,max,100,
      shared(ranks,profile,'ossature',key,structureLinks,diagnostics.structureRanks),1,1-profile.structureTriangular[body])]));
  const morphology = Object.fromEntries(Object.entries(morphControls).map(([key,control])=>
    [key,morphValue(control,profile,shared(ranks,profile,'morphologie',key,morphLinks,diagnostics.morphRanks))]));
  return {structure,morphology};
}

function physicalState(profile, ranks, body, diagnostics) {
  const fat = band(profile.corpulence,ranks('corpulence','classe'));
  const corpulence = uniform(roundedGrid(fat.min,fat.max,10,fat.inclusive),ranks('corpulence','valeur'));
  const volume = name => {
    const rank = shared(ranks,profile,'musculature',name,{pectorals:'abdominals'},diagnostics.muscleRanks);
    const {min,max,inclusive} = band(profile.muscle,rank);
    return centered(min,max,(min+max)/2,ranks('musculature',name,'valeur'),10,profile.uniformPart,inclusive);
  };
  const axes = (name, controls, modes) => sampleAxes(controls,key=>ranks(name,key),modes,profile.uniformPart);
  const abdominals = {...axes('abdominaux',abdominalControls),volume:volume('abdominals')};
  const {zero,mode} = profile.pubicHair[body];
  const pubicHairLength = ranks('pousse','zero') < zero ? 0 :
    centered(.1,100,mode,ranks('pousse','longueur'),10,profile.uniformPart);
  const thoraxDetails = axes('aréoles',thoraxDetailControls,referenceThoraxDetails['adult-'+body.toLowerCase()]);
  const supports = body === 'H'
    ? {pectorals:{...axes('pectoraux',pectoralControls),volume:volume('pectorals')}}
    : {chest:{...axes('poitrine',chestControls),volume:ranks('poitrine','zero')<profile.flatChest ? 0 :
      centered(.1,100,40,ranks('poitrine','volume-positif'),10,profile.uniformPart)}};
  return {corpulence,abdominals,thoraxDetails,pubicHairLength,...supports};
}

function skinForProfile(profile, ranks, anchor) {
  const position = skinReferences[anchor].position;
  const step = 100 / (divisions-1);
  const lo = Math.max(0,position-step/2), hi = Math.min(100,position+step/2);
  const exact = ranks('peau','exacte') < profile.skinAnchor;
  const pigmentation = exact ? position : uniform(roundedGrid(lo,hi,10,anchor===divisions-1),ranks('peau','pigmentation'));
  const tonality = centered(0,100,50,ranks('peau','tonalité'),10,profile.uniformPart);
  return {skin:{pigmentation,tonality},exact};
}

function detailsForProfile(profile, ranks) {
  const details = Object.fromEntries(Object.entries(detailControls).map(([group,controls])=>
    [group,sampleAxes(controls,key=>ranks('détails',group,key),{},profile.uniformPart)]));
  details.upper.count = weightedIndex(profile.upperFolds,ranks('détails','haut','compte'));
  details.lower.count = weightedIndex(profile.lowerFolds,ranks('détails','bas','compte'));
  details.lashes.count = weightedIndex(profile.lashCount,ranks('détails','cils','compte'));
  for (const [axis, p] of [['intensity',profile.markedShadows],['volume',profile.markedPuffs]]) {
    const rank = ranks('détails','marqué',axis);
    details.shadows[axis] = rank < p
      ? centered(60,100,72,ranks('détails','valeur',axis),10,profile.uniformPart)
      : ranks('détails','zéro',axis)<profile.unmarkedZero ? 0
        : centered(.1,60,20,ranks('détails','valeur',axis),10,profile.uniformPart,false);
  }
  return details;
}

function irisForProfile(profile, ranks, inks, opening, diagnostics) {
  const values = sampleAxes(irisControls,key=>ranks('iris',key),{},profile.uniformPart);
  const primary = choice(inks,ranks('iris','principal'));
  const heterochromia = ranks('iris','hétérochromie') < profile.heterochromia;
  const central = heterochromia && ranks('iris','centrale') < profile.centralHeterochromia;
  const iris = {...values, primary, pupilShape:profile.pupilShape,
    secondary:choice(heterochromia?inks.filter(([key])=>key!==primary):inks,ranks('iris','secondaire')),
    heterochromia:central?'central':heterochromia?'complete':'none'};
  diagnostics.irisMode = iris.heterochromia;
  if (central) {
    const steps = solveIris(opening,iris,true).domains.secondarySize.filter(size=>size>0);
    if (!steps.length) iris.heterochromia = 'complete';
    else {
      const t = x => x <= 0 ? 0 : x >= 80 ? 1 : x <= 50 ? x*x/4000 : 1-(80-x)**2/2400;
      const weights = steps.map(size => {
        const lo=Math.max(0,size-.5), hi=Math.min(80,size+.5);
        return (1-profile.uniformPart)*(t(hi)-t(lo))+profile.uniformPart*(hi-lo)/80;
      });
      iris.secondarySize=steps[weightedIndex(weights,ranks('iris','taille-centrale'))];
    }
  }
  diagnostics.irisEffective = solveIris(opening,iris).effective.heterochromia;
  return iris;
}

function browsForProfile(profile, ranks, inks, face, opening, source, naturalHairColor, diagnostics) {
  const values=sampleAxes(browControls,key=>ranks('sourcils',key),{},profile.uniformPart);
  const anchor=ranks('sourcils','ancre')<profile.browAnchor;
  const height=anchor?50:centered(0,100,50,ranks('sourcils','hauteur-recentrée'),10,profile.uniformPart);
  const request={...values,absent:false,slit:false,monobrow:ranks('sourcils','mono')<profile.monobrow,
    colourMode:['linked','darker','independent'][weightedIndex(profile.linkedColours,ranks('sourcils','lien'))],
    colour:choice(inks,ranks('sourcils','pigment'))};
  const colours={source,hairColor:naturalHairColor,rememberedHairColor:naturalHairColor};
  const domain=browHeightRange(legacy=>solveBrows(face,opening,{...request,height:legacy},colours).effective.height);
  request.height=historicalBrowHeight(height,domain);
  request.absent=ranks('sourcils','absence')<profile.absentBrows;
  diagnostics.browLevel=height;
  diagnostics.browAnchor=anchor;
  return request;
}

function fittedFace(profile, ranks, input, face, markup, details, diagnostics) {
  const draw = (name,controls,index,initial) => sampleAxes(controls,key=>ranks(name,index,key),initial,profile.uniformPart);
  let opening, eyes;
  function exhausted(phase, cause) {
    return new Error(`Enveloppe irréalisable · ${phase} · 16 propositions`, {cause});
  }
  for (let index=0; index<attempts; index++) {
    eyes=draw('yeux',eyeControls,index,defaults.eyes);
    try {
      opening=eyesFor(input,eyes);
      if (!acceptsEyes(opening.face,opening.effective)) throw new Error('Ouverture effective inadmissible.');
      diagnostics.eyeChanges=opening.corrected.length;
      diagnostics.eyeAttempts=index+1;
      break;
    } catch(error) {
      if (error.message!=='Enveloppe faciale trop petite pour l’ouverture minimale') throw error;
      if (index===attempts-1) throw exhausted('yeux',error);
    }
  }
  const detailResult=solveDetails(opening,details);
  diagnostics.shadowsEffective=detailResult.effective.shadows;
  let nose, mouth, noseResult, mouthResult;
  let noseIndex=0, mouthIndex=0;
  while (true) {
    nose=draw('nez',noseControls,noseIndex,defaults.nose);
    mouth=draw('bouche',mouthControls,mouthIndex,defaults.mouth);
    try {
      noseResult=solveNose(face,opening,nose,{mouth,eyeDetails:detailResult,markup});
      mouthResult=solveMouth(face,opening,mouth,{markup,noseBounds:noseResult.geometry.anatomy,preserveMouth:true});
      break;
    } catch(error) {
      if (error instanceof NoseFitError) {
        if (++noseIndex>=attempts) throw exhausted('nez',error);
      } else if (error instanceof MouthFitError) {
        if (++mouthIndex>=attempts) throw exhausted('bouche',error);
      } else throw error;
    }
  }
  diagnostics.noseAttempts=noseIndex+1;
  diagnostics.mouthAttempts=mouthIndex+1;
  return {eyes,nose,mouth,opening,detailResult,noseResult,mouthResult};
}

function beardForProfile(profile,ranks,inks,face,opening,options,diagnostics) {
  const {weights,limits,zones,shavedAmongHidden}=profile.beard;
  const category=weightedIndex(weights,ranks('barbe','classe'));
  const shaved=category===0 && ranks('barbe','rasé')<shavedAmongHidden;
  const latentClass=shaved?weightedIndex(weights.slice(1),ranks('barbe','classe-latente'))+1:category;
  const density=latentClass===0?0:centered(limits[latentClass-1],limits[latentClass],
    (limits[latentClass-1]+limits[latentClass])/2,ranks('barbe','densité'),10,profile.uniformPart,latentClass===3);
  const fields=Object.keys(zones);
  const masks=Array.from({length:63},(_,i)=>i+1);
  const maskWeights=masks.map(mask=>fields.reduce((p,key,index)=>p*((mask>>index)&1?zones[key]:1-zones[key]),1));
  const colourMode=['hair','darker','independent'][weightedIndex(profile.linkedColours,ranks('barbe','lien'))];
  const colour=choice(inks,ranks('barbe','pigment'));
  let beard;
  let visible=false;
  for (let index=0; index<attempts; index++) {
    const mask=masks[weightedIndex(maskWeights,ranks('barbe',index,'zones'))];
    beard={...sampleAxes(beardControls,key=>ranks('barbe',index,key),{},profile.uniformPart),density,colourMode,colour,
      zones:Object.fromEntries(fields.map((key,bit)=>[key,Boolean((mask>>bit)&1)]))};
    if (category===0) break;
    visible=Boolean(solveBeard(face,opening,beard,options).path);
    if (visible) break;
  }
  diagnostics.beardClass=category;
  diagnostics.beardVisible=visible;
  return {beard,shaved};
}

function marksForProfile(profile,ranks,seed,anchor,face,opening,options,diagnostics) {
  const {gates,freckleInfluence,extra,reference}=profile.marks;
  const z=(2*anchor-11)/11;
  const counts=Object.fromEntries(Object.entries(gates)
    .filter(([type,p])=>ranks('marques',type,'présence')<(type==='freckles'?p-freckleInfluence*z:p))
    .map(([type])=>[type,1]));
  const types=Object.keys(counts);
  const extras=types.length>0 && ranks('marques','ajout')<extra;
  diagnostics.markExtras=extras;
  if (extras) {
    const capacity=24-types.length;
    const extrasCount=1+weightedIndex(Array.from({length:capacity},(_,i)=>2**(capacity-i-1)),ranks('marques','nombre'));
    for (let index=0;index<extrasCount;index++) {
      counts[types[stream(seed,'marques','type supplémentaire',index)(types.length)]]++;
    }
  }
  diagnostics.markPresence=types;
  const marks=[];
  const visible=new Set();
  for (const type of types) for (let position=0;position<counts[type];position++) {
    const spec=markTypes[type];
    const id='m'+(marks.length+1);
    const draw=(key,...suffix)=>ranks('marques',type,position,key,...suffix);
    const center=(key,lo,hi,mode)=>centered(lo,hi,mode,draw(key),10,profile.uniformPart);
    const option=(referenceKey,keys,key) => choice(keys.map(value=>
      [value,value===referenceKey?reference:(1-reference)/3]),draw(key));
    const common={id,type,shape:option(spec.shape,Object.keys(markShapes),'forme'),
      tone:option(spec.tone,Object.keys(markTones),'teinte'),
      size:center('taille',0,100,spec.size),intensity:center('intensité',.1,100,spec.intensity??68)};
    let mark;
    if (spec.form==='group') {
      const keys=Object.keys(markZones);
      const mask=1+stream(seed,'marques',type,position,'masque')(63);
      const zones=draw('zones de référence')<reference?spec.zones:keys.filter((_,bit)=>(mask>>bit)&1);
      [mark]=normalizeMarks([{...common,zones,seed:seedHex(stream(seed,'marques',type,position,'graine')),
        density:center('densité',.1,100,spec.density),extent:center('étendue',0,100,72),
        sizeVariation:center('variation',0,100,spec.sizeVariation)}]);
      if (solveMarks(face,opening,[mark],options).marks[0].points.length) visible.add(type);
    } else {
      const shape={elongation:center('allongement',0,100,42),irregularity:center('irrégularité',0,100,57),
        angle:center('angle',0,180,23)};
      for (let index=0;index<attempts;index++) {
        const coordinate=(key)=>centered(0,100,spec[key],draw(key,index),10,profile.uniformPart);
        [mark]=normalizeMarks([{...common,...shape,x:coordinate('x'),y:coordinate('y')}]);
        if (solveMarks(face,opening,[mark],options).marks[0].points.length) {
          visible.add(type);
          break;
        }
      }
    }
    marks.push(mark);
  }
  diagnostics.markVisible=[...visible];
  return marks;
}

function generate(profile, id, seed) {
  const ranks=getRanks(seed);
  const body=profile.bodies[weightedIndex(profile.bodyWeights,ranks('base'))];
  const carrier=body==='adult-h'?'H':'F';
  const diagnostics={structureRanks:{},morphRanks:{},muscleRanks:{}};
  const {structure,morphology}=constitution(profile,ranks,carrier,diagnostics);
  const physical=physicalState(profile,ranks,carrier,diagnostics);
  const anchor=stream(seed,'peau','ancre')(divisions);
  const {skin,exact}=skinForProfile(profile,ranks,anchor);
  diagnostics.anchor=anchor;
  diagnostics.skinAnchorExact=exact;
  const hairInks=pigmentKeys(profile.hair,profile.pigmentInfluence,anchor);
  const irisInks=pigmentKeys(profile.iris,profile.pigmentInfluence,anchor);
  const naturalHairColor=choice(hairInks,ranks('cheveux','pigment'));
  const [style,arrangement]=profile.hairstyles[stream(seed,'cheveux','coupe')(profile.hairstyles.length)].split(':');
  const hairstyle={style,arrangement,...Object.fromEntries(Object.entries(profile.hairOptions).map(([key,p])=>
    [key,ranks('cheveux',key)<p]))};
  const voluntary={hairstyle};

  const input=characterInput(restoreAdultSettings({...morphology,...hairstyle,body:'standard'},body,{structure,...physical}));
  const face=model(input);
  const markup=faceReferenceMarkup(face);
  const details=detailsForProfile(profile,ranks);
  const {eyes,nose,mouth,opening,detailResult,noseResult,mouthResult}=
    fittedFace(profile,ranks,input,face,markup,details,diagnostics);
  const iris=irisForProfile(profile,ranks,irisInks,opening,diagnostics);
  const brows=browsForProfile(profile,ranks,hairInks,face,opening,markup,naturalHairColor,diagnostics);
  const facialContext={markup,noseResult,mouthResult};
  if (carrier==='H') {
    const {beard,shaved}=beardForProfile(profile,ranks,hairInks,face,opening,
      {...facialContext,detailResult,source:markup,hairColor:naturalHairColor,rememberedHairColor:naturalHairColor},
      diagnostics);
    physical.beard=beard;
    if (shaved) voluntary.shaved=true;
  }
  const marks=marksForProfile(profile,ranks,seed,anchor,face,opening,facialContext,diagnostics);
  const resident={
    schema:residentSchema, version:skinResidentVersion, identity:{id},
    biology:{body,structure,morphology,skin,naturalHairColor,face:{eyes,iris,details,brows,nose,mouth},
      ...(marks.length?{marks}:{})},
    physical, acquired:{}, voluntary, history:[],
    generation:{seed,generatorVersion:adultGeneratorVersion+profileSeparator+profile.version}
  };
  serializeResident(resident);
  return {resident,diagnostics};
}

export function createAdultGenerator(profiles = [adultProfile]) {
  const registry=new Map();
  for (const profile of profiles) {
    const immutable=freezeProfile(structuredClone(validateAdultProfile(profile)));
    if (registry.has(immutable.version)) throw new RangeError('Version de profil adulte dupliquée.');
    registry.set(immutable.version,immutable);
  }
  return function generateAdult({id,seed,generatorVersion=adultGeneratorVersion,profileVersion=adultProfileVersion}={}) {
    seedValid(seed);
    if (typeof id!=='string'||!id.trim()) throw new TypeError('Identité adulte non blanche requise.');
    if (generatorVersion!==adultGeneratorVersion) throw new RangeError('Version du générateur adulte inconnue.');
    const profile=registry.get(profileVersion);
    if (!profile) throw new RangeError('Version de profil adulte inconnue.');
    try {
      return generate(profile,id,seed);
    } catch(error) {
      throw new Error(`Génération adulte · graine ${JSON.stringify(seed)} · ${error.message}`,{cause:error});
    }
  };
}

export const generateAdult = createAdultGenerator();
