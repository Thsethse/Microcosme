import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {adultProfile, adultGeneratorVersion, validateAdultProfile} from '../adult-generation-profile.mjs';
import {generateAdult, createAdultGenerator, deriveAdultSeeds, adultReplayRequest} from '../adult-generator.mjs';
import {renderResident, parseResident, serializeResident, migrateResidentSkin, skinRenderVersion} from '../resident.mjs';
import {residentWitnesses} from '../resident-witnesses.mjs';
import {ordinaryChoices,choices} from '../catalogue.mjs';
import {normalizeIris} from '../iris.mjs';
import {normalizeMarks} from '../marks.mjs';
import {initialProceduralFace} from '../procedural-face.mjs';
import {createBoard,importIndividual} from '../../preview/bio-socle-03-r01/board.mjs';

const create = (seed='temoin-01', id='test-adulte') => generateAdult({id,seed}).resident;
const render = (resident,representation='portrait',instance='temoin') =>
  renderResident(resident,{representation,instance,renderVersion:skinRenderVersion});
const content = ({identity,...rest})=>rest;
const digest = value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('V05 · cent graines, processus distinct, ordre inverse et ID indépendant',()=>{
  const seeds=Array.from({length:97},(_,i)=>'BS03/R01/rejeu/'+String(i).padStart(3,'0'))
    .concat([' é  ', 'e\u0301', 'x'.repeat(128)]);
  const expected=Object.fromEntries(seeds.map(seed=>[seed,digest(content(create(seed)))]));
  render(create());
  const child = `import {generateAdult} from ${JSON.stringify(new URL('../adult-generator.mjs',import.meta.url).href)};
    import {createHash} from 'node:crypto';
    const seeds=JSON.parse(process.argv[1]);
    const results=seeds.map(seed=>{
      const {identity,...data}=generateAdult({id:'autre-instance',seed}).resident;
      return [seed,createHash('sha256').update(JSON.stringify(data)).digest('hex')];
    });
    console.log(JSON.stringify(Object.fromEntries(results)));`;
  const replay=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',child,JSON.stringify([...seeds].reverse())]));
  assert.deepEqual(replay,expected);
  const first=create();
  assert.equal(digest(content(first)),'9f8dbe5fd743a7e076bb29be37d964fcaafe5a0f4d30d9263b200e646899570e');
  assert.deepEqual(generateAdult(adultReplayRequest(first)).resident,first);
  assert.notDeepEqual(content(create('x')),content(create(' x ')));
  assert.throws(()=>create(''),/graine/i);
  assert.throws(()=>create('x'.repeat(129)),/graine/i);
  assert.equal(adultGeneratorVersion,'bio-socle-03.gen@1');
});

test('V06 · la planche utilise des identités distinctes fournies et des graines stables',()=>{
  const ids=Array.from({length:12},(_,i)=>'fixture-'+i);
  const seed='BS03/R01/iPad';
  const board=createBoard(seed,ids);
  assert.deepEqual(board.map(r=>r.identity.id),ids);
  assert.deepEqual(board.map(r=>r.generation.seed),deriveAdultSeeds(seed,12));
  assert.equal(new Set(board.map(r=>r.generation.seed)).size,12);
  assert.deepEqual(board,createBoard(seed,ids));
  assert.deepEqual(board.map(content),createBoard(seed,ids.map(id=>id+'bis')).map(content));
  assert.throws(()=>createBoard(seed,Array(12).fill('même')),/distinctes/);
});

test('V08–V11 · le lecteur garde la fiche, avec ou sans registre de rejeu',()=>{
  const formerNegativeZero=create('BS03/R01/stat/00031');
  assert.equal(formerNegativeZero.biology.face.eyes.tilt,0);
  assert.deepEqual(parseResident(serializeResident(formerNegativeZero)),formerNegativeZero);
  assert.equal(importIndividual,parseResident);
  const original=create();
  const saved=serializeResident(original);
  const changed=structuredClone(adultProfile);
  changed.version='test.adulte@2';
  changed.bodyWeights=original.biology.body==='adult-h'?[.000001,.999999]:[.999999,.000001];
  const registry=createAdultGenerator([adultProfile,changed]);
  const other=registry({id:original.identity.id,seed:original.generation.seed,profileVersion:changed.version}).resident;
  assert.notEqual(other.biology.body,original.biology.body);
  changed.bodyWeights=[.5,.5];
  assert.deepEqual(registry(adultReplayRequest(other)).resident,other);
  assert.deepEqual(registry(adultReplayRequest(original)).resident,original);
  const noReplay=createAdultGenerator([]);
  assert.throws(()=>noReplay(adultReplayRequest(original)),/profil.*inconnue/i);
  const unknown=structuredClone(original);
  unknown.generation.generatorVersion='ailleurs@9+profile=manquant@4';
  const imported=importIndividual(serializeResident(unknown));
  assert.deepEqual(imported,unknown);
  assert.throws(()=>generateAdult(adultReplayRequest(unknown)),/générateur.*inconnue/i);
  assert.deepEqual(importIndividual(saved),original);
  assert.equal(render(importIndividual(saved)),render(original));
  assert.throws(()=>importIndividual('{'),SyntaxError);
  assert.throws(()=>importIndividual(JSON.stringify({...original,version:41})),/format/i);
  assert.throws(()=>importIndividual(JSON.stringify({...original,biology:{...original.biology,skin:{pigmentation:101,tonality:0}}})),/pigmentation/i);
  assert.throws(()=>create('graine',' '),/identité/i);
  assert.throws(()=>generateAdult({seed:'s',id:'s',profileVersion:'inconnu'}),/profil/i);
  assert.throws(()=>validateAdultProfile({...adultProfile,bodyWeights:[.6,.6]}),/poids/i);
  assert.throws(()=>validateAdultProfile({...adultProfile,hairstyles:['p5-065:D',...adultProfile.hairstyles.slice(1)]}),/catalogue/i);
  assert.throws(()=>validateAdultProfile({...adultProfile,pupilShape:'ring'}),/catalogue/i);
  assert(!Object.hasOwn(original.generation,'profileVersion'));
});

test('V04/V12 · limites du socle, palettes et références historiques conservées',()=>{
  const references=initialProceduralFace();
  assert.equal(references.brows.height,6);
  for(const body of ['adult-h','adult-f']) {
    const skin=migrateResidentSkin(residentWitnesses().find(r=>r.biology.body===body));
    for(const {style,arrangement} of ordinaryChoices) {
      skin.voluntary.hairstyle={style,arrangement,accessories:true,contrast:true,monochrome:false};
      assert.deepEqual(parseResident(serializeResident(skin)),skin);
    }
    const {style,arrangement}=choices.find(o=>o.key==='p5-065:D');
    skin.voluntary.hairstyle={style,arrangement};
    assert.equal(parseResident(serializeResident(skin)).voluntary.hairstyle.style,'p5-065');
    for (const pupilShape of ['circle','vertical','horizontal','diamond','star','ring']) {
      skin.biology.face.iris=normalizeIris({pupilShape});
      assert.match(render(skin),new RegExp('data-pupil-shape="'+pupilShape+'"'));
    }
    const legacy=residentWitnesses().find(r=>r.biology.body===body);
    assert.equal(renderResident(legacy,{instance:'v1'}),renderResident(migrateResidentSkin(legacy),{instance:'v1'}));
    skin.biology.face={...references,iris:normalizeIris({})};
    for(const value of [0,100]) {
      skin.biology.skin={pigmentation:value,tonality:value};
      skin.biology.structure={neck:value?130:70,shoulders:value?130:70,thorax:value?130:70,waist:value?125:75,pelvis:value?130:70,base:100};
      skin.physical.pubicHairLength=value;
      const support=body==='adult-h'?'pectorals':'chest';
      skin.physical[support]={...skin.physical[support],volume:value};
      assert(render(skin,'pawn').includes('data-adult-body="'+body+'"'));
    }
    const other=body==='adult-h'?'chest':'pectorals';
    assert.throws(()=>serializeResident({...skin,physical:{...skin.physical,[other]:{}}}),/incompatibles/i);
  }
  const marks=Array.from({length:24},(_,i)=>({id:'m'+(i+1),type:'mole'}));
  assert.equal(normalizeMarks(marks).length,24);
  assert.throws(()=>normalizeMarks([...marks,{id:'m25',type:'mole'}]),/24/);
  assert.throws(()=>normalizeMarks([marks[0],marks[0]]),/dupliquée/);
});

test('V11 · une enveloppe impossible épuise exactement les seize propositions',()=>{
  const target=new URL('../adult-generator.mjs',import.meta.url).href;
  const eyeModule=new URL('../eyes.mjs',import.meta.url).href;
  const child=`import assert from 'node:assert/strict';
    import {registerHooks} from 'node:module';
    let attempts=0;
    globalThis.failEye=()=>{
      attempts++;
      throw new Error('Enveloppe faciale trop petite pour l’ouverture minimale');
    };
    const shim=${JSON.stringify('export * from '+JSON.stringify(eyeModule)+'; export const eyesFor=()=>globalThis.failEye();')};
    registerHooks({resolve(specifier,context,nextResolve){
      if(context.parentURL===${JSON.stringify(target)}&&specifier==='./eyes.mjs'){
        return {url:'data:text/javascript,'+encodeURIComponent(shim),shortCircuit:true};
      }
      return nextResolve(specifier,context);
    }});
    const {generateAdult}=await import(${JSON.stringify(target)});
    assert.throws(()=>generateAdult({id:'anatomie',seed:'enveloppe-forcée'}),
      /enveloppe-forcée.*yeux.*16 propositions/);
    assert.equal(attempts,16);`;
  execFileSync(process.execPath,['--input-type=module','-e',child]);
});
