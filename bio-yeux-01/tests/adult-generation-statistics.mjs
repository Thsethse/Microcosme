import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {writeFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
import {adultProfile as p, pigmentKeys, pigmentWeights} from '../adult-generation-profile.mjs';
import {generateAdult, adultReplayRequest} from '../adult-generator.mjs';
import {parseResident,serializeResident} from '../resident.mjs';
import {controls as morphControls} from '../../preview/bio-vis-p5-i6/model.mjs';
import {eyeControls} from '../eyes.mjs';
import {irisControls} from '../iris.mjs';
import {detailControls} from '../details.mjs';
import {browControls} from '../brows.mjs';
import {noseControls} from '../nose.mjs';
import {mouthControls} from '../mouth.mjs';
import {structureControls} from '../body-structure.mjs';
import {abdominalControls} from '../abdominals.mjs';
import {pectoralControls} from '../pectorals.mjs';
import {chestControls} from '../chest.mjs';
import {thoraxDetailControls, referenceThoraxDetails} from '../thorax-details.mjs';
import {beardControls} from '../beard.mjs';
import {markShapes,markTones,markTypes} from '../marks.mjs';
import {initialProceduralFace} from '../procedural-face.mjs';

const N=10000;
const alpha=.01;
const all=()=>true, male=r=>r.resident.biology.body==='adult-h', female=r=>!male(r);
const manifest=[];
const statistics=r=>r.diagnostics;
const can=r=>r.resident;
const face=r=>can(r).biology.face;
const physical=r=>can(r).physical;
const morph=r=>can(r).biology.morphology;
const style=r=>can(r).voluntary.hairstyle;
const bodyFilters=[['H',male],['F',female]];
const beard=r=>physical(r).beard;
const contains=(x,a,b,last)=>x>=a-1e-10 && (last?x<=b+1e-10:x<b-1e-10);
function frequency(id, expected, observed, subset=all, documented=true) {
  manifest.push({id,test:'binomial',expected,observed,subset,documented});
}
function categorical(id,weights,read,subset) {
  weights.forEach((expected,i)=>frequency(id+'/'+i,expected,r=>read(r)===i,subset));
}
function axesClass(id, group, read, subset) {
  group.weights.forEach((expected,index)=>frequency(id+'/'+index,expected,
    r=>contains(read(r),group.limits[index],group.limits[index+1],index===group.weights.length-1),subset));
}
categorical('base',p.bodyWeights,r=>male(r)?0:1);
axesClass('corpulence',p.corpulence,r=>physical(r).corpulence);
for (const [key,subset] of bodyFilters) axesClass('abdominaux/'+key,p.muscle,r=>physical(r).abdominals.volume,subset);
axesClass('pectoraux/H',p.muscle,r=>physical(r).pectorals.volume,male);
for (const [key,{min,max}] of Object.entries(morphControls)) {
  const distance=r=>morph(r)[key]<1?(1-morph(r)[key])/(1-min):(morph(r)[key]-1)/(max-1);
  axesClass('morphologie/'+key,p.morphology,distance);
}
categorical('ancre de peau',Array(12).fill(1/12),r=>statistics(r).anchor);
frequency('atome de peau',p.skinAnchor,r=>statistics(r).skinAnchorExact);
frequency('poitrine plate/F',p.flatChest,r=>physical(r).chest.volume===0,female);
for (const [key,subset] of bodyFilters) frequency('pousse nulle/'+key,p.pubicHair[key].zero,r=>physical(r).pubicHairLength===0,subset);
for (const [name, groups, key] of [
  ['cheveux',p.hair,r=>can(r).biology.naturalHairColor],
  ['iris principal',p.iris,r=>face(r).iris.primary]
]) {
  for (const group of groups) {
    frequency(name+'/'+group.id,group.weight,r=>group.keys.includes(key(r)));
    for (const single of group.keys) frequency(name+'/clé/'+single,group.weight/group.keys.length,r=>key(r)===single);
  }
  for (let anchor=0;anchor<12;anchor++) {
    const subset=r=>statistics(r).anchor===anchor;
    const weights=pigmentWeights(groups,p.pigmentInfluence,anchor);
    groups.forEach(({id,keys},index)=>frequency(name+'/'+anchor+'/'+id,weights[index],r=>keys.includes(key(r)),subset));
    for (const [single,weight] of pigmentKeys(groups,p.pigmentInfluence,anchor)) {
      frequency(name+'/'+anchor+'/clé/'+single,weight,r=>key(r)===single,subset);
    }
  }
}
for (let anchor=0;anchor<12;anchor++) {
  const keys=pigmentKeys(p.iris,p.pigmentInfluence,anchor);
  const atAnchor=r=>statistics(r).anchor===anchor;
  for (const [key,expected] of keys) {
    frequency('iris secondaire sans hétérochromie/'+anchor+'/'+key,expected,r=>face(r).iris.secondary===key,
      r=>atAnchor(r)&&face(r).iris.heterochromia==='none');
    for (const [excluded,removed] of keys) if (key!==excluded) {
      frequency('iris secondaire hétérochrome/'+anchor+'/'+excluded+'/'+key,expected/(1-removed),r=>face(r).iris.secondary===key,
        r=>atAnchor(r)&&face(r).iris.heterochromia!=='none'&&face(r).iris.primary===excluded,false);
    }
  }
}
for (const [key,expected] of Object.entries(p.marks.gates)) {
  frequency('marques/'+key,expected,r=>statistics(r).markPresence.includes(key));
  if (key==='freckles') for(let anchor=0;anchor<12;anchor++) {
    frequency('rousseur/'+anchor,expected-p.marks.freckleInfluence*(2*anchor-11)/11,
      r=>statistics(r).markPresence.includes(key),r=>statistics(r).anchor===anchor);
  }
}
frequency('marques supplémentaires',p.marks.extra,r=>statistics(r).markExtras,r=>statistics(r).markPresence.length>0);
frequency('absence sourcils',p.absentBrows,r=>face(r).brows.absent);
frequency('monosourcil',p.monobrow,r=>face(r).brows.monobrow);
frequency('ancre sourcils',p.browAnchor,r=>statistics(r).browAnchor);
frequency('hétérochromie',p.heterochromia,r=>face(r).iris.heterochromia!=='none');
frequency('hétérochromie centrale initiale',p.centralHeterochromia,r=>statistics(r).irisMode==='central',r=>statistics(r).irisMode!=='none');
frequency('cernes marqués',p.markedShadows,r=>face(r).details.shadows.intensity>=60);
frequency('poches marquées',p.markedPuffs,r=>face(r).details.shadows.volume>=60);
for (const field of ['intensity','volume']) frequency('état inférieur nul/'+field,p.unmarkedZero,
  r=>face(r).details.shadows[field]===0,r=>face(r).details.shadows[field]<60);
categorical('plis supérieurs',p.upperFolds,r=>face(r).details.upper.count);
categorical('plis inférieurs',p.lowerFolds,r=>face(r).details.lower.count);
categorical('cils',p.lashCount,r=>face(r).details.lashes.count);
categorical('barbe',p.beard.weights,r=>statistics(r).beardClass,male);
frequency('rasage parmi les barbes non visibles',p.beard.shavedAmongHidden,r=>can(r).voluntary.shaved===true,
  r=>male(r)&&statistics(r).beardClass===0);
categorical('mode pigment sourcil',p.linkedColours,r=>['linked','darker','independent'].indexOf(face(r).brows.colourMode));
categorical('mode pigment barbe',p.linkedColours,r=>['hair','darker','independent'].indexOf(beard(r).colourMode),male);
for (const [key,expected] of Object.entries(p.hairOptions)) {
  frequency('option de coiffure/'+key,expected,r=>style(r)[key]);
  for(const [name,subset] of bodyFilters) frequency('option de coiffure/'+name+'/'+key,expected,r=>style(r)[key],subset);
}

function triangleCDF(x,min,max,mode) {
  if(x<=min) return 0;
  if(x>=max) return 1;
  return x<=mode?(x-min)**2/((max-min)*(mode-min)):1-(max-x)**2/((max-min)*(max-mode));
}
function grid(id,min,max,mode,read,{scale=10,tail=p.uniformPart,subset=all,inclusive=true}={}) {
  const first=Math.ceil(min*scale-1e-9);
  const last=inclusive?Math.floor(max*scale+1e-9):Math.ceil(max*scale-1e-9)-1;
  function cdf(tick) {
    if (tick===last) return 1;
    return tail*(tick-first+1)/(last-first+1)+(1-tail)*triangleCDF((tick+.5)/scale,min,max,mode);
  }
  for (const quantile of [.25,.5,.75]) {
    let tick=first;
    while (cdf(tick)<quantile) tick++;
    frequency(id+'/CDF'+quantile,cdf(tick),r=>read(r)<=tick/scale,subset);
  }
}
function allAxes(prefix,controls,read,options={}) {
  for (const [key,{min,max,neutral}] of Object.entries(controls)) {
    if (options.exclude?.includes(key)) continue;
    grid(prefix+'/'+key,min,max,options.modes?.[key]??neutral,r=>read(r)[key],{...options,scale:key==='irisRatio'?1000:10});
  }
}
const defaults=initialProceduralFace();
allAxes('yeux',eyeControls,r=>face(r).eyes,{modes:defaults.eyes});
allAxes('iris',irisControls,r=>face(r).iris,{exclude:['secondarySize']});
grid('iris secondaire latent',0,80,50,r=>face(r).iris.secondarySize,{subset:r=>statistics(r).irisMode!=='central'});
for(const [group,controls] of Object.entries(detailControls)) {
  allAxes('détails/'+group,controls,r=>face(r).details[group],{exclude:['count','intensity','volume'].filter(k=>group==='shadows'||k==='count')});
}
for(const key of ['intensity','volume']) {
  grid('détails/marqué/'+key,60,100,72,r=>face(r).details.shadows[key],{subset:r=>face(r).details.shadows[key]>=60});
  grid('détails/modéré/'+key,.1,60,20,r=>face(r).details.shadows[key],{subset:r=>face(r).details.shadows[key]>0&&face(r).details.shadows[key]<60,inclusive:false});
}
allAxes('sourcils',browControls,r=>face(r).brows,{exclude:['height']});
grid('hauteur recentrée',0,100,50,r=>statistics(r).browLevel,{subset:r=>!statistics(r).browAnchor});
allAxes('nez',noseControls,r=>face(r).nose);
allAxes('bouche',mouthControls,r=>face(r).mouth);
grid('tonalité',0,100,50,r=>can(r).biology.skin.tonality);
allAxes('abdominaux',abdominalControls,r=>physical(r).abdominals,{exclude:['volume']});
allAxes('pectoraux',pectoralControls,r=>physical(r).pectorals,{exclude:['volume'],subset:male});
allAxes('poitrine',chestControls,r=>physical(r).chest,{exclude:['volume'],subset:female});
grid('poitrine positive',.1,100,40,r=>physical(r).chest.volume,{subset:r=>female(r)&&physical(r).chest.volume>0});
allAxes('barbe',beardControls,r=>beard(r),{exclude:['density'],subset:male});
for (const [name,subset] of bodyFilters) {
  allAxes('aréoles/'+name,thoraxDetailControls,r=>physical(r).thoraxDetails,
    {subset,modes:referenceThoraxDetails['adult-'+name.toLowerCase()]});
  for(const [key,{min,max}] of Object.entries(structureControls)) if(key!=='base') {
    grid('ossature/'+name+'/'+key,min,max,100,r=>can(r).biology.structure[key],
      {subset,scale:1,tail:1-p.structureTriangular[name]});
  }
  grid('pousse positive/'+name,.1,100,p.pubicHair[name].mode,r=>physical(r).pubicHairLength,
    {subset:r=>subset(r)&&physical(r).pubicHairLength>0});
}
for (const [prefix,links] of Object.entries({
  structureRanks:['neck','thorax','waist'],morphRanks:['forehead_width','forehead_height','temple_width','jowls','jaw_width'],
  muscleRanks:['pectorals']
})) for (const key of links) {
  frequency('porte de rang/'+prefix+'/'+key,p.sharedRank,r=>statistics(r)[prefix][key].used,prefix==='muscleRanks'?male:all);
}

// Preserve the stricter original cutoff as a separate check. Additional
// coverage must never make a previously measured test easier to pass.
const baseTestCount=manifest.filter(test=>test.documented).length;
const baseManifestLength=manifest.length;
for (const [key,subset,read] of [
  ['sourcil',all,r=>face(r).brows.colour],
  ['barbe',male,r=>beard(r).colour]
]) {
  for(let anchor=0;anchor<12;anchor++) for(const [pigment,expected] of pigmentKeys(p.hair,p.pigmentInfluence,anchor)) {
    frequency('pigment mémorisé/'+key+'/'+anchor+'/'+pigment,expected,r=>read(r)===pigment,
      r=>subset(r)&&statistics(r).anchor===anchor);
  }
}
for (const [name,reader,subset,group] of [
  ['corpulence',r=>physical(r).corpulence,all,p.corpulence],
  ['abdominaux',r=>physical(r).abdominals.volume,all,p.muscle],
  ['pectoraux',r=>physical(r).pectorals.volume,male,p.muscle]
]) for (let i=0;i<group.weights.length;i++) {
  const min=group.limits[i], max=group.limits[i+1], inclusive=i===group.weights.length-1;
  grid('classe/'+name+'/'+i,min,max,(min+max)/2,reader,{
    subset:r=>subset(r)&&contains(reader(r),min,max,inclusive),inclusive,
    tail:name==='corpulence'?1:p.uniformPart
  });
}
for(const [type,spec] of Object.entries(markTypes)) {
  const first=r=>can(r).biology.marks?.find(mark=>mark.type===type);
  const subset=r=>Boolean(first(r));
  for(const [key,table] of [['shape',markShapes],['tone',markTones]]) for(const option of Object.keys(table)) {
    frequency('marque/'+type+'/'+key+'/'+option,option===spec[key]?p.marks.reference:(1-p.marks.reference)/3,
      r=>first(r)[key]===option,subset);
  }
  grid('marque/'+type+'/taille',0,100,spec.size,r=>first(r).size,{subset});
  grid('marque/'+type+'/intensité',.1,100,spec.intensity??68,r=>first(r).intensity,{subset});
  if(spec.form==='group') {
    frequency('marque/'+type+'/zones de référence',p.marks.reference+(1-p.marks.reference)/63,
      r=>JSON.stringify([...first(r).zones].sort())===JSON.stringify([...spec.zones].sort()),subset);
    for(const [axis,min,mode] of [['density',.1,spec.density],['extent',0,72],['sizeVariation',0,spec.sizeVariation]]) {
      grid('marque/'+type+'/'+axis,min,100,mode,r=>first(r)[axis],{subset});
    }
  } else {
    for(const [axis,max,mode] of [['elongation',100,42],['irregularity',100,57],['angle',180,23]]) {
      grid('marque/'+type+'/'+axis,0,max,mode,r=>first(r)[axis],{subset});
    }
  }
}

const multinomial = [['H',male],['F',female],['ensemble',all]];
const corrected = alpha/(manifest.filter(test=>test.documented).length+multinomial.length);
const originalCutoff=alpha/(baseTestCount+multinomial.length);

const evidencePath=process.argv[2];
if (!evidencePath) throw new Error('Indiquez le chemin du rapport JSON.');
writeFileSync(evidencePath+'.manifest.json',JSON.stringify({
  seedPattern:'BS03/R01/stat/00000–09999',N,alpha,corrected,originalCutoff,
  thresholds:{rank:.06,moleEffective:[.33,.37],moleLoss:.01,eyesLoss:.005,shadowsLoss:.02,beardLoss:.02},
  tests:manifest.map(({id,test,expected,documented})=>({id,test,expected,documented})),
  multinomial:multinomial.map(([name])=>name)
},null,2)+'\n');

function exactBinomial(n, p, observed) {
  if (p===0 || p===1) return observed===n*p?1:0;
  const masses=new Float64Array(n+1);
  const mode=Math.floor((n+1)*p);
  masses[mode]=1;
  for(let i=mode;i>0;i--) masses[i-1]=masses[i]*i/(n-i+1)*(1-p)/p;
  for(let i=mode;i<n;i++) masses[i+1]=masses[i]*(n-i)/(i+1)*p/(1-p);
  const sum=masses.reduce((total,x)=>total+x,0);
  const critical=masses[observed]*(1+1e-10);
  const ratio=masses.reduce((value,mass)=>value+(mass<=critical?mass:0),0)/sum;
  return ratio;
}

function midRanks(values) {
  const order=values.map((value,index)=>[value,index]).sort((a,b)=>a[0]-b[0]);
  const result=new Float64Array(values.length);
  for(let first=0;first<order.length;) {
    let end=first+1;
    while(end<order.length&&order[end][0]===order[first][0]) end++;
    for(let i=first;i<end;i++) result[order[i][1]]=(first+end-1)/2;
    first=end;
  }
  return result;
}
function spearman(rows,x,y) {
  const a=midRanks(rows.map(x)), b=midRanks(rows.map(y)), mean=(rows.length-1)/2;
  let xx=0,yy=0,xy=0;
  for(let i=0;i<a.length;i++) {
    const u=a[i]-mean,v=b[i]-mean;
    xx+=u*u; yy+=v*v; xy+=u*v;
  }
  return xy/Math.sqrt(xx*yy);
}

// Pearson with 118 degrees of freedom (integer shape 59 for the upper gamma tail).
function pearsonTail(statistic) {
  const x=statistic/2;
  let term=1,sum=1;
  for(let k=1;k<59;k++) {
    term*=x/k;
    sum+=term;
  }
  return Math.exp(-x)*sum;
}

const started=performance.now(), rows=[], errors=[], ids=new Set();
for (let i=0;i<N;i++) {
  const id='stat-'+i, seed='BS03/R01/stat/'+String(i).padStart(5,'0');
  try {
    const value=generateAdult({id,seed});
    const r=value.resident;
    const saved=serializeResident(r);
    const restored=parseResident(saved);
    assert(isDeepStrictEqual(restored,r));
    assert.equal(r.biology.face.iris.pupilShape,'circle');
    assert.equal(r.biology.structure.base,100);
    assert(p.bodies.includes(r.biology.body));
    assert(r.biology.face.nose && r.biology.face.mouth);
    assert.equal(Object.hasOwn(r.physical,'chest'),r.biology.body==='adult-f');
    assert.equal(Object.hasOwn(r.physical,'pectorals'),r.biology.body==='adult-h');
    assert.equal(Object.hasOwn(r.physical,'beard'),r.biology.body==='adult-h');
    assert.equal(Object.keys(r.acquired).length,0);
    assert.equal(r.history.length,0);
    assert(!('makeup' in r.voluntary)&&!('dye' in r.voluntary));
    assert(!ids.has(r.identity.id));
    assert.equal(adultReplayRequest(r).seed,seed);
    const key=style(value).style+':'+style(value).arrangement;
    assert(p.hairstyles.includes(key));
    const anchor=Math.round(r.biology.skin.pigmentation*11/100);
    assert.equal(anchor,value.diagnostics.anchor);
    assert(p.hair.some(group=>group.keys.includes(r.biology.naturalHairColor)));
    assert(p.iris.some(group=>group.keys.includes(r.biology.face.iris.primary)));
    assert(p.iris.some(group=>group.keys.includes(r.biology.face.iris.secondary)));
    if (r.biology.face.iris.heterochromia!=='none') assert.notEqual(r.biology.face.iris.primary,r.biology.face.iris.secondary);
    ids.add(r.identity.id);
    rows.push(value);
  } catch(error) {
    errors.push({seed,id,message:error.message,cause:error.cause?.message});
  }
}
const milliseconds=performance.now()-started;
const counts=manifest.map(({id,expected,documented,observed,subset},index)=>{
  let n=0,count=0;
  for (const row of rows) if(subset(row)) {
    n++;
    if(observed(row)) count++;
  }
  const evaluated=documented && n*Math.min(expected,1-expected)>=5;
  const pValue=evaluated?exactBinomial(n,expected,count):null;
  const threshold=index < baseManifestLength ? originalCutoff : corrected;
  return {id,n,count,expected,rate:count/(n||1),pValue,threshold,passed:pValue===null?null:pValue>=threshold};
});
const hairCounts=multinomial.map(([group,filter])=>{
  const subset=rows.filter(filter), expected=subset.length/p.hairstyles.length;
  const byKey=Object.fromEntries(p.hairstyles.map(key=>[key,0]));
  for(const r of subset) byKey[style(r).style+':'+style(r).arrangement]++;
  const statistic=Object.values(byKey).reduce((sum,count)=>sum+(count-expected)**2/expected,0);
  assert(expected>=5,'Consulter la branche Monte-Carlo du protocole en cas d’effectif bas.');
  const value=pearsonTail(statistic);
  return {group,n:subset.length,counts:byKey,expected,statistic,pValue:value,passed:value>=originalCutoff};
});
const correlations=[];
for(const [prefix,keys] of Object.entries({
  structureRanks:['neck','thorax','waist'],morphRanks:['forehead_width','forehead_height','temple_width','jowls','jaw_width'],
  muscleRanks:['pectorals']
})) for(const key of keys) {
  const subset=prefix==='muscleRanks'?rows.filter(male):rows;
  const get=r=>statistics(r)[prefix][key];
  const rho=spearman(subset,r=>get(r).pivot,r=>get(r).result);
  correlations.push({id:prefix+'/'+key,n:subset.length,rho,target:.15,passed:subset.length>=2000&&Math.abs(rho-.15)<=.06});
}
function independent(id,subset,x,y) {
  const rho=spearman(subset,x,y);
  correlations.push({id,n:subset.length,rho,target:0,passed:subset.length>=2000&&Math.abs(rho)<=.06});
}
for(const key of Object.keys(structureControls).filter(k=>k!=='base')) {
  const structure=r=>can(r).biology.structure[key];
  independent('ossature/corpulence/'+key,rows,structure,r=>physical(r).corpulence);
  independent('ossature/abdominaux/'+key,rows,structure,r=>physical(r).abdominals.volume);
  independent('ossature/pectoraux/'+key,rows.filter(male),structure,r=>physical(r).pectorals.volume);
}
independent('corpulence/abdominaux',rows,r=>physical(r).corpulence,r=>physical(r).abdominals.volume);
independent('corpulence/pectoraux',rows.filter(male),r=>physical(r).corpulence,r=>physical(r).pectorals.volume);
independent('corpulence/poitrine',rows.filter(female),r=>physical(r).corpulence,r=>physical(r).chest.volume);
for(const key of Object.keys(morphControls)) {
  independent('corpulence/morpho/'+key,rows,r=>physical(r).corpulence,r=>morph(r)[key]);
  independent('peau/morpho/'+key,rows,r=>can(r).biology.skin.pigmentation,r=>morph(r)[key]);
}
for(const key of Object.keys(p.hairOptions)) independent('H-F/option/'+key,rows,r=>+male(r),r=>+style(r)[key]);

function effectsRow(id, subset,wanted,shown,maxLoss,range) {
  const request=subset.filter(wanted).length;
  const effective=subset.filter(shown).length;
  const lost=subset.filter(r=>wanted(r)&&!shown(r)).length;
  const rate=effective/subset.length;
  return {id,n:subset.length,request,effective,lost,rate,maxLoss,
    passed:lost/subset.length<=maxLoss&&(!range||rate>=range[0]&&rate<=range[1])};
}
const effects=[
  effectsRow('grain de beauté',rows,r=>statistics(r).markPresence.includes('mole'),r=>statistics(r).markVisible.includes('mole'),.01,[.33,.37]),
  effectsRow('cernes',rows,r=>face(r).details.shadows.intensity>=60,r=>statistics(r).shadowsEffective.intensity>=60,.02),
  effectsRow('poches',rows,r=>face(r).details.shadows.volume>=60,r=>statistics(r).shadowsEffective.volume>=60,.02),
  effectsRow('hétérochromie',rows,r=>statistics(r).irisMode!=='none',r=>statistics(r).irisEffective!=='none',.005),
  ...[1,2,3].map(index=>effectsRow('barbe/'+index,rows.filter(male),r=>statistics(r).beardClass===index,
    r=>statistics(r).beardClass===index&&statistics(r).beardVisible,.02))
];
const observations={
  eyeAdjustments:rows.filter(r=>statistics(r).eyeChanges).length,
  localRetries:Object.fromEntries(['eye','nose','mouth'].map(key=>[key,rows.filter(r=>statistics(r)[key+'Attempts']>1).length])),
  centralToComplete:rows.filter(r=>statistics(r).irisMode==='central'&&face(r).iris.heterochromia==='complete').length,
  marks:['mole','birth','pigment','freckles','pigmentGroup'].map(type=>({
    type,requested:rows.filter(r=>statistics(r).markPresence.includes(type)).length,
    visible:rows.filter(r=>statistics(r).markVisible.includes(type)).length
  })),
  monobrowRequested:rows.filter(r=>face(r).brows.monobrow).length,
  monobrowPresent:rows.filter(r=>face(r).brows.monobrow&&!face(r).brows.absent).length
};
const summary={expected:N,completed:rows.length,milliseconds,corrected,originalCutoff,errors,counts,hairCounts,correlations,effects,observations};
writeFileSync(evidencePath,JSON.stringify(summary,null,2)+'\n');
const deviations=[...counts,...hairCounts,...correlations,...effects].filter(result=>result.passed===false);
console.log(JSON.stringify({completed:rows.length,milliseconds,errors:errors.slice(0,10),errorsCount:errors.length,
  tested:counts.filter(row=>row.passed!==null).length,descriptive:counts.filter(row=>row.passed===null).length,
  deviations,observations},null,2));
if(errors.length||deviations.length) process.exitCode=1;
