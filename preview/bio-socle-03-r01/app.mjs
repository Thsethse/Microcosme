import {createBoard, importIndividual} from './board.mjs';
import {serializeResident, renderResident, skinRenderVersion} from '../../bio-yeux-01/resident.mjs';
import {adultGeneratorVersion, adultProfileVersion} from '../../bio-yeux-01/adult-generation-profile.mjs';
import {swatch} from '../../bio-col-01/palette.mjs';
import {irisPalette} from '../../bio-yeux-01/iris.mjs';
import {choice} from '../../bio-yeux-01/catalogue.mjs';
import {skinColour} from '../../bio-yeux-01/skin-colour.mjs';

const q=id=>document.getElementById(id);
const percent=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1,style:'percent'});
const paint=(resident, representation)=>renderResident(resident,{
  representation, ...(resident.version===2 ? {renderVersion:skinRenderVersion} : {})
});
let board=[];
let selected;

function safe(action) {
  q('error').hidden=true;
  try { action(); }
  catch(error) {
    q('error').textContent=error.message;
    q('error').hidden=false;
  }
}

function show(resident,index) {
  const views=Object.fromEntries(['portrait','pawn','thumbnail'].map(key=>[key,paint(resident,key)]));
  const {biology,physical,voluntary}=resident;
  const parts=[
    ['Base adulte',biology.body==='adult-h'?'H':'F'],
    ['Corpulence',physical.corpulence===undefined?'—':percent.format(physical.corpulence/100)],
    ['Peau',biology.skin?skinColour(biology.skin.pigmentation,biology.skin.tonality).hex:'Référence historique'],
    ['Cheveux',swatch(biology.naturalHairColor).name],
    ['Iris',irisPalette.find(({id})=>id===biology.face.iris?.primary)?.label??'Historique'],
    ['Coiffure',choice(voluntary.hairstyle.style+':'+voluntary.hairstyle.arrangement).name],
    ['Identifiant',resident.identity.id],
    ['Graine individuelle',resident.generation?.seed??'—'],
    ['Provenance',resident.generation?.generatorVersion??'—']
  ];
  const attributes=document.createDocumentFragment();
  for(const [label,value] of parts) {
    const item=document.createElement('div');
    const dt=document.createElement('dt'), dd=document.createElement('dd');
    dt.textContent=label;
    dd.textContent=value;
    item.append(dt,dd);
    attributes.append(item);
  }
  for (const [key,svg] of Object.entries(views)) q(key).innerHTML=svg;
  q('attributes').replaceChildren(attributes);
  q('individual-title').textContent=index===undefined?'Fiche restaurée':'Fiche '+(index+1);
  q('individual').hidden=false;
  selected=resident;
  for (const button of q('cards').children) {
    button.setAttribute('aria-pressed',String(Number(button.dataset.index)===index));
  }
}

function drawBoard() {
  const seed=q('seed').value;
  const ids=Array.from({length:12},()=>crypto.randomUUID());
  const next=createBoard(seed,ids);
  const fragment=document.createDocumentFragment();
  for(const [index,resident] of next.entries()) {
    const item=document.createElement('button');
    item.type='button';
    item.dataset.index=index;
    item.className='card';
    item.innerHTML=paint(resident,'thumbnail');
    const name=document.createElement('span');
    name.textContent='Fiche '+(index+1);
    item.append(name);
    fragment.append(item);
  }
  q('cards').replaceChildren(fragment);
  board=next;
  q('board').hidden=false;
  show(board[0],0);
  q('notice').textContent='Planche générée avec la graine '+seed;
}

function restore(text) {
  safe(()=>{
    show(importIndividual(text));
    q('notice').textContent='Fiche individuelle restaurée.';
    q('individual-title').focus();
  });
}

q('generate-form').addEventListener('submit',event=>{
  event.preventDefault();
  safe(drawBoard);
});
q('random').addEventListener('click',()=>{
  const random=new Uint32Array(4);
  crypto.getRandomValues(random);
  q('seed').value=Array.from(random,part=>part.toString(16).padStart(8,'0')).join('');
  safe(drawBoard);
});
q('cards').addEventListener('click',event=>{
  const button=event.target.closest('button[data-index]');
  if(button) safe(()=>show(board[Number(button.dataset.index)],Number(button.dataset.index)));
});
q('restore-form').addEventListener('submit',event=>{
  event.preventDefault();
  restore(q('archive').value);
});
q('archive-file').addEventListener('change',async event=>{
  const file=event.target.files[0];
  if(!file) return;
  try {
    const text=await file.text();
    q('archive').value=text;
    restore(text);
  } catch(error) {
    safe(()=>{throw error});
  } finally { event.target.value=''; }
});
q('export').addEventListener('click',()=>safe(()=>{
  const json=serializeResident(selected);
  q('archive').value=json;
  const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='microcosme-habitant.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  q('notice').textContent='Fiche exportée. Le JSON reste disponible dans le formulaire de restauration.';
}));

q('versions').textContent=`Données v2 · ${adultGeneratorVersion} · ${adultProfileVersion} · ${skinRenderVersion}`;
