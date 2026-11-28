import {palette, swatch} from '../bio-col-01/palette.mjs';
import {choices, ordinaryChoices, choice, restoreSelection, selectOrdinary, exportSelection} from './catalogue.mjs';
import {controls, bodies, model, presets} from '../preview/bio-vis-p5-i6/model.mjs';
import {priorityCase} from '../preview/bio-vis-p5-i6/i5/i4/i3/i2/i1/base/r1/coverage.mjs';
import {hasNaturalEyes, renderView, workshopProfile} from './render-profile.mjs';
import {adultBodies, isAdultBody} from './adult-body.mjs';
import {mountBodyStudy, mountStudyPanel, renderBodyStudy} from './body-study.mjs';
import {referenceStructure, structureControls} from './body-structure.mjs';
import {corpulenceStops, referenceCorpulence} from './body-corpulence.mjs';
import {corpulenceStudyStructures, renderCorpulenceStudy} from './corpulence-study.mjs';
import {chestControls, chestStops, referenceChest} from './chest.mjs';
import {chestStudySkins, renderChestStudy} from './chest-study.mjs';
import {pectoralControls, referencePectorals} from './pectorals.mjs';
import {renderPectoralStudy} from './pectorals-study.mjs';
import {referenceThoraxDetails, thoraxDetailControls} from './thorax-details.mjs';
import {renderThoraxDetailsStudy, thoraxDetailFrame} from './thorax-details-study.mjs';
import {renderBoneReliefStudy} from './bone-relief-study.mjs';
import {abdominalControls, referenceAbdominals} from './abdominals.mjs';
import {renderAbdominalStudy} from './abdominal-study.mjs';
import {pelvicDetailFrame, renderBellyDetailStudy, renderPelvicStudy} from './belly-detail-study.mjs';
import {pubicHairStops, referencePubicHairLength} from './pelvic-details.mjs';
import {pelvicCloseup, pelvicStudyHair, renderPelvicAnatomyStudy} from './pelvic-anatomy-study.mjs';
import {renderStructureStudy} from './structure-study.mjs';
import {characterInput} from './appearance.mjs';
import {adultSettings} from './adult-settings.mjs';
import {parseWorkshop, workshopDocument} from './workshop-archive.mjs';
import {mountResidentPreview} from './resident-preview.mjs';
import {currentDraw, drawEyes, legacyDraw} from './draw.mjs';
import {eyeChanges, eyeDomains, eyeProposal} from './eye-domain.mjs';
import {availableOptions} from './availability.mjs';
import {mountIrisEditor} from './iris-editor.mjs';
import {mountDetailsEditor} from './details-editor.mjs';
import {mountBrowsEditor} from './brows-editor.mjs';
import {mountMouthEditor} from './mouth-editor.mjs';
import {mountNoseEditor} from './nose-editor.mjs';
import {mountBeardEditor} from './beard-editor.mjs';
import {mountMarksEditor} from './marks-editor.mjs';
import {mountFreckleStudy} from './marks-study.mjs';
import {mountScarsEditor} from './scars-editor.mjs';
import {mountScarStudy} from './scars-study.mjs';
import {mountMakeupEditor} from './makeup-editor.mjs';
import {mountMakeupStudy} from './makeup-study.mjs';
import {mountEyeContourStudy} from './eye-contour-study.mjs';
import {eyeControls, eyePresets, eyesFor, normalizeEyes} from './eyes.mjs';
import {mountEditorSpaces} from './editor-spaces.mjs';
import {initialAdultBody, mountCommandLayout, saveAdultBody, syncConditionalCommands} from './editor-commands.mjs';
import {initialProceduralFace} from './procedural-face.mjs';
import {mountSkinEditor} from './skin-editor.mjs';
import {historicalSkin} from './skin-settings.mjs';

const q = selector => document.querySelector(selector);
const spacesTemplate = q('#editor-spaces');
const commandLayout = spacesTemplate?.hasAttribute('data-command-layout');
const proceduralFace = commandLayout && spacesTemplate.hasAttribute('data-procedural-face');
const globalSkin = commandLayout && spacesTemplate.hasAttribute('data-global-skin');
const inCreation = trigger => commandLayout && trigger?.closest('[data-editor-space=creation]');
const studyOpen = panel => panel.open && !panel.closest('[data-editor-space][hidden]');
const naturalEyes = q('#atelier').hasAttribute('data-natural-eyes');
let characterNaturalEyes = naturalEyes;
let skin = globalSkin ? {...historicalSkin} : undefined;
let skinFrame;
const eyeFormat = new Intl.NumberFormat('fr-FR', {minimumFractionDigits: 1, maximumFractionDigits: 1});
const format = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 2});
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const neutral = normalizeEyes({});
const eyeEntries = Object.entries(eyePresets);
const otherLabels = {historical: 'Historique', minimum: 'Extrême minimum', maximum: 'Extrême maximum', custom: 'Personnalisé'};
const axes = Object.keys(controls);
const extrema = property => Object.fromEntries(Object.entries(eyeControls).map(([key, range]) => [key, range[property]]));
const morphs = {
  neutral: {name: 'Neutre', values: {}},
  ipad: {name: 'Cas iPad combiné', values: Object.fromEntries(axes.map(key => [key, priorityCase[key]]))},
  tall: presets.tall,
  broad: presets.broad,
  min: {name: 'Tous les minima', values: Object.fromEntries(axes.map(key => [key, controls[key].min]))},
  max: {name: 'Tous les maxima', values: Object.fromEntries(axes.map(key => [key, controls[key].max]))}
};
const bodyPreferences = new Map();
let historicalSource;
const variety = ['p5-038:G','p5-048:G','curls:U','waist_waves:U','braids:U','p5-041:G','p5-056:D','p5-061:D',
  'p5-071:G','p5-029:G','p5-034:G','p5-051:G','p5-058:G','p5-068:G','p5-024:D','p5-058:D'];
let selection = restoreSelection(
  {style: 'p5-038', arrangement: 'G', body: 'standard', accessories: true, contrast: true},
  commandLayout ? initialAdultBody() : undefined
);
let eyes = null, selectedForm = 'historical', colour = 'chatain-clair', category = 'natural';
let serial = 0, draw = null, morphForm = 'neutral';
let pending = null, editingValues, eyePoints = {}, available = {};
const fullPrecision = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 16});

function options(selector, entries) {
  for (const [value, text] of entries) q(selector).add(new Option(text, value));
}

function sliders(selector, entries, step, changed, type) {
  for (const [key, range] of entries) {
    const label = document.createElement('label');
    label.className = 'slider';
    label.innerHTML = `<span>${range.label}<output for="${type}-${key}"></output></span><input id="${type}-${key}" type="range" min="${range.min}" max="${range.max}" step="${step}" aria-label="${escape(range.label)}">`;
    const slider = label.querySelector('input');
    if (type === 'eye') {
      const hint = document.createElement('small');
      hint.id = 'eye-domain-' + key;
      hint.className = 'eye-domain';
      label.append(hint);
      slider.setAttribute('aria-describedby', hint.id);
    }
    slider.addEventListener('input', event => changed(key, event.target.valueAsNumber));
    q(selector).append(label);
  }
}

function inputFor(key) {
  return characterInput(selection, key);
}

function svg({key, body, structure, corpulence, chest, pectorals, thoraxDetails, abdominals, pubicHairLength, chestStudySkin, chestRevision, beforeCorpulenceCorrection, boneReliefs = body===undefined, bellyFinish = body===undefined, pelvicDetails = body===undefined, view = 'head', value = eyes, frame, guides = false, hair = activeColour(), decorative = false, fixedBase = false, pigment = null, details = null, brows = null, mouth = null, nose = null, beard = null, beardCategory, marks = null, scars = null, makeup = null, skin: paintSkin = skin, eyeProfile = characterNaturalEyes} = {}) {
  const input = inputFor(key);
  if (body !== undefined) {
    input.body = body;
    input.structure = structure;
    input.corpulence = corpulence;
    input.chest = chest;
    input.pectorals = pectorals;
    input.thoraxDetails = thoraxDetails;
    input.abdominals = abdominals;
    input.pubicHairLength = pubicHairLength;
  }
  if (fixedBase && input.structure) input.structure = {...input.structure, base: referenceStructure.base};
  const result = renderView(input, {
    view, frame,
    eyes: value, iris:pigment, details, brows, mouth, nose, beard, beardCategory, marks, scars, makeup, eyeEnvelopes: guides, hairColor: hair, rememberedHairColor: colour,
    skin: paintSkin, naturalEyes: eyeProfile, beforeCorpulenceCorrection, chestRevision, chestStudySkin, boneReliefs, bellyFinish, pelvicDetails, instance: 'atelier-yeux-' + (++serial)
  });
  return decorative ? result.replace('<svg ', '<svg aria-hidden="true" focusable="false" ') : result;
}

function activeColour() {
  return q('#flat-mode').checked ? colour : 'historical';
}

function displayValue(key, value) {
  return (commandLayout ? eyeFormat : format).format(value) + (eyeControls[key].unit === '°' ? '°' : ' %');
}

function clearProposal() {
  pending = null;
  q('#eye-proposal').hidden = true;
}

function showProposal(changes, apply, reason, trigger) {
  pending = {apply, trigger};
  q('#eye-proposal').hidden = false;
  q('#eye-proposal-status').textContent = reason;
  q('#eye-proposal-values').replaceChildren(...changes.map(({key, before, after}) => {
    const item = document.createElement('li');
    const unit = eyeControls[key].unit === '°' ? '°' : ' %';
    item.textContent = `${eyeControls[key].label} · ${fullPrecision.format(before)} → ${fullPrecision.format(after)}${unit}`;
    return item;
  }));
  q('#eye-confirm').focus({preventScroll: true});
  q('#eye-proposal').scrollIntoView({block: 'nearest'});
}

function setEyes(form, value, origin = null) {
  clearProposal();
  draw = origin;
  selectedForm = form;
  eyes = value;
  renderEyes();
}

function requestEyes(form, value, trigger, origin = null) {
  const face = eyesFor(inputFor(), null).face;
  const proposal = eyeProposal(face, value);
  const apply = () => setEyes(form, value, origin);
  if (!proposal.changes.length || inCreation(trigger)) {
    apply();
    return;
  }
  syncEyePreset();
  showProposal(proposal.changes, apply,
    'La demande dépasse les limites du visage. Voici les écarts entre valeurs demandées et proposées.', trigger);
}

function intervalText(intervals, key) {
  return intervals.map(([min, max]) => min === max ? displayValue(key, min) :
    `${format.format(min)} à ${displayValue(key, max)}`).join(' ou ');
}

function syncEyePreset() {
  const held = commandLayout && ['historical', 'minimum', 'maximum'].includes(selectedForm);
  const select = q('#eye-preset');
  if (held) select.querySelector('[value=reference]').textContent = otherLabels[selectedForm] + ' · référence chargée';
  select.value = held ? 'reference' : selectedForm;
}

function renderEyes() {
  syncEyePreset();
  const result = eyesFor(inputFor(), eyes);
  editingValues = result.effective ?? eyeProposal(result.face, neutral).effective;
  const domains = eyeDomains(result.face, editingValues);
  if (!q('#eye-request-panel').open) syncRequest();
  for (const [key, range] of Object.entries(eyeControls)) {
    const {intervals, points} = domains[key];
    const current = editingValues[key];
    const slider = q('#eye-' + key);
    if (commandLayout) {
      slider.min = range.min;
      slider.max = range.max;
      slider.step = 'any';
      slider.value = result.requested?.[key] ?? current;
      slider.disabled = false;
    } else {
      // Preserve the original indexed slider in the earlier distributions.
      eyePoints[key] = points.includes(current) ? points : [...points, current].sort((a, b) => a - b);
      slider.min = 0;
      slider.max = eyePoints[key].length - 1;
      slider.value = eyePoints[key].indexOf(current);
      slider.disabled = eyePoints[key].length <= 1;
    }
    q('#eye-domain-' + key).textContent = !intervals.length ? 'Aucun pas entier direct · ajustement conjoint possible.' :
      `Admissible en direct · ${intervalText(intervals, key)}${slider.disabled ? ' · valeur unique' : ''}`;

    const taper = key === 'taper' && (current === range.min ? 'Arrondi' : current === range.max ? 'Pointu' : '');
    const shown = taper ? (commandLayout ? `${taper} · ${displayValue(key, current)}` : taper) : displayValue(key, current);
    const adjusted = result.corrected.includes(key);
    const requested = adjusted ? displayValue(key, result.requested[key]) : null;
    slider.setAttribute('aria-valuetext', adjusted ? `${requested} demandé, ${shown} effectif` : shown);
    q(`output[for="eye-${key}"]`).textContent = adjusted ? `${requested} → ${shown}` : shown;
  }
  if (spacesTemplate) {
    q('#eye-precision').innerHTML = Object.entries(eyeControls).map(([key, {label}]) => {
      const unit = eyeControls[key].unit === '°' ? '°' : ' %';
      const exact = value => fullPrecision.format(value) + unit;
      const requested = result.requested ? exact(result.requested[key]) : 'Historique';
      return `<tr><th scope="row">${escape(label)}</th><td>${requested}</td><td>${exact(editingValues[key])}</td>
        <td>${escape(q('#eye-domain-' + key).textContent)}</td></tr>`;
    }).join('');
  }
  const status = q('#eye-status');
  const text = !eyes ? 'Rendu historique actif. Déplacer un curseur démarre une forme personnalisée.' :
    result.corrected.length ? (commandLayout ? 'Ajustement anatomique appliqué. Les valeurs demandées restent en mémoire.' : 'Les valeurs à droite sont les valeurs appliquées.') : 'Toutes les valeurs demandées sont appliquées.';
  if (status.textContent !== text) status.textContent = text;
  for (const button of document.querySelectorAll('[data-eye-form]')) {
    button.setAttribute('aria-pressed', String(button.dataset.eyeForm === selectedForm));
  }
  irisEditor.refresh();
  detailsEditor.refresh();
  browsEditor.refresh();
  noseEditor.refresh();
  mouthEditor.refresh();
  renderComparison();
}


function renderComparison() {
  if (skinFrame !== undefined) {
    cancelAnimationFrame(skinFrame);
    skinFrame = undefined;
  }
  const guides = q('#eye-guides').checked;
  const background = q('#background').value;
  const comparisonPanel = q('#editor-comparison');
  const compare = !comparisonPanel || studyOpen(comparisonPanel);
  const comparison = q('#comparison');
  comparison.dataset.eyes = selectedForm;
  comparison.className = 'comparison ' + background;
  q('#guide-note').hidden = !guides;
  const pigment=irisEditor.value();
  const details = detailsEditor.value();
  const brows = browsEditor.value();
  const mouth = mouthEditor.value();
  const nose = noseEditor.value();
  beardEditor.refresh();
  const beard=beardEditor.value(), beardCategory=beardEditor.category();
  marksEditor.refresh();
  const marks=marksEditor.value();
  scarsEditor.refresh();
  const scars=scarsEditor.value();
  makeupEditor.refresh();
  const makeup = makeupEditor.value();
  const compareMakeup = makeup && q('#makeup-before-mode').value === 'same';
  q('#makeup-before-wrap').hidden = !makeup;
  const compareScars=!!scars && q('#scars-before-mode').value==='same';
  q('#scars-before-wrap').hidden=!scars;
  const compareMarks=!scars && !!marks && q('#marks-before-mode').value==='same';
  q('#marks-before-wrap').hidden=!marks||!!scars;
  q('#beard-before-wrap').hidden=!beard||!!marks||!!scars;
  const compareBeard=!scars && !marks && !!beard && q('#beard-before-mode').value==='same';
  q('#nose-before-wrap').hidden=!nose || !!beard || !!marks || !!scars;
  const compareNose = !scars && !marks && !beard && !!nose && q('#nose-before-mode').value === 'same';
  const compareMouth = !scars && !marks && !beard && !nose && !!mouth && q('#mouth-before-mode').value === 'same';
  const compareBrows = !scars && !marks && !beard && !nose && !mouth && !!brows && q('#brows-before-mode').value === 'same';
  const compareDetails = !scars && !marks && !beard && !nose && !mouth && !brows && !!details && q('#details-before-mode').value === 'same';
  const sameOpening = !scars && !marks && !beard && !nose && !mouth && !brows && !details && !!pigment && q('#iris-before-mode').value === 'same';
  q('#mouth-before-wrap').hidden = !mouth || !!nose || !!beard || !!marks || !!scars;
  q('#brows-before-wrap').hidden = !brows || !!mouth || !!nose || !!beard || !!marks || !!scars;
  q('#details-before-wrap').hidden = !details || !!brows || !!mouth || !!nose || !!beard || !!marks || !!scars;
  q('#iris-before-mode').parentElement.hidden = !!details || !!brows || !!mouth || !!nose || !!beard || !!marks || !!scars;
  const sizes = (settings, withGuides = guides) => [['head', 'Tête · 300 px'], ['tile', 'Corps · 178 px'], ['mini', 'Miniature · 70 × 70 px']]
    .map(([view, caption]) => `<figure><div class="surface ${view}">${svg({view, guides: withGuides, ...settings})}</div><figcaption>${caption}</figcaption></figure>`).join('');
  const title = makeup ? 'Visage maquillé' : scars ? 'Cicatrices' : marks ? 'Marques cutanées' : beard ? 'Pilosité personnalisée' : nose ? 'Nez personnalisé' : mouth ? 'Bouche personnalisée' : brows ? 'Sourcils personnalisés' :
    details ? 'Détails personnalisés' : pigment ? 'Iris personnalisés' : eyePresets[selectedForm]?.label ?? otherLabels[selectedForm];
  const before = compareMakeup ? 'Visage actuel sans maquillage' : makeup ? 'Historique' : compareScars ? 'Visage actuel sans cicatrices' : compareMarks ? 'Visage actuel sans marques' : compareBeard ? 'Visage actuel, imberbe' : compareNose ? 'Nez historique' : compareMouth ? 'Bouche historique' : compareBrows ? 'Sourcils historiques' :
    compareDetails ? 'Contours historiques' : sameOpening ? 'Pigments historiques' : 'Historique';
  const comparisonReference = {
    value:compareScars||compareMarks||compareBeard||compareNose||compareMouth||compareBrows||compareDetails||sameOpening?eyes:null,
    pigment:compareScars||compareMarks||compareBeard||compareNose||compareMouth||compareBrows||compareDetails?pigment:null,
    details:compareScars||compareMarks||compareBeard||compareNose||compareMouth||compareBrows?details:null,
    brows:compareScars||compareMarks||compareBeard||compareNose||compareMouth?brows:null,
    mouth:compareScars||compareMarks||compareBeard||compareNose?mouth:null,
    nose:compareScars||compareMarks||compareBeard?nose:null,
    beard:compareScars||compareMarks?beard:null,
    marks:compareScars?marks:null,
    beardCategory
  };
  const current = {value:eyes,pigment,details,brows,mouth,nose,beard,beardCategory,marks,scars};
  const referenceSettings = compareMakeup ? current : makeup ? {value:null} : comparisonReference;
  const after = (withGuides, fixedBase = false) => `<article data-side="after"><h3>${title}</h3>${sizes({...current, makeup, fixedBase}, withGuides)}</article>`;
  if (compare) {
    const beforeSettings = before === 'Historique' ? {...referenceSettings, skin:null} : referenceSettings;
    comparison.innerHTML = `<article data-side="before"><h3>${before}</h3>${sizes(beforeSettings)}</article>${after(guides)}`;
  }
  const currentView = q('#editor-current');
  if (currentView) {
    currentView.className = 'comparison ' + background;
    if (!commandLayout || isAdultBody(selection.state.body)) currentView.innerHTML = after(false, commandLayout);
    else currentView.replaceChildren();
  }

  const renderBody = settings => svg({...current, makeup, ...settings});
  const renderStudyBody = settings => renderBody({...settings, skin:null, eyeProfile:naturalEyes});
  if (isAdultBody(selection.state.body)) {
    const preview = q('#structure-live');
    preview.className = 'surface tile ' + background;
    preview.innerHTML = renderBody({view:'tile', fixedBase:commandLayout});
    const detailPreview=q('#thorax-live-detail');
    detailPreview.hidden=!selection.state.thoraxDetails;
    detailPreview.className='surface thorax-detail '+background;
    if (!detailPreview.hidden) detailPreview.innerHTML=renderBody({view:'tile',frame:thoraxDetailFrame,fixedBase:commandLayout});
    const abdomen=q('#abdominal-live-detail');
    abdomen.className='surface pelvic-detail '+background;
    abdomen.innerHTML=renderBody({view:'tile',frame:pelvicDetailFrame,fixedBase:commandLayout});
    const pelvis=q('#pubic-live-detail');
    pelvis.className='surface pubic-detail '+background;
    pelvis.innerHTML=renderBody({view:'tile',frame:pelvicCloseup,fixedBase:commandLayout});
  }
  const bodyStudy = q('#planche-corps');
  if (studyOpen(bodyStudy)) {
    renderBodyStudy(bodyStudy, {render:renderStudyBody, chin:model(inputFor()).anchors.chin, bodies, background});
  }
  const structureStudy = q('#planche-ossature');
  if (studyOpen(structureStudy)) renderStructureStudy(structureStudy, {render:renderStudyBody, background});
  const corpulenceStudy = q('#planche-corpulence');
  if (studyOpen(corpulenceStudy)) renderCorpulenceStudy(corpulenceStudy, {render:renderStudyBody, background});
  const chestStudy = q('#planche-poitrine');
  if (studyOpen(chestStudy)) renderChestStudy(chestStudy, {render:renderStudyBody, background});
  const pectoralStudy=q('#planche-pectoraux');
  if (studyOpen(pectoralStudy)) renderPectoralStudy(pectoralStudy,{render:renderStudyBody,background});
  const thoraxDetailsStudy=q('#planche-details-thorax');
  if (studyOpen(thoraxDetailsStudy)) renderThoraxDetailsStudy(thoraxDetailsStudy,{render:renderStudyBody,background});
  const boneReliefStudy=q('#planche-reliefs-osseux');
  if (studyOpen(boneReliefStudy)) renderBoneReliefStudy(boneReliefStudy,{render:renderStudyBody,background});
  const abdominalStudy=q('#planche-abdominaux');
  if (studyOpen(abdominalStudy)) renderAbdominalStudy(abdominalStudy,{render:renderStudyBody,background});
  const bellyDetailStudy=q('#planche-pli-nombril');
  if (studyOpen(bellyDetailStudy)) renderBellyDetailStudy(bellyDetailStudy,{render:renderStudyBody,background});
  const pelvicStudy=q('#diagnostic-pelvien');
  if (studyOpen(pelvicStudy)) renderPelvicStudy(pelvicStudy,{render:renderStudyBody,chin:model(inputFor('shaved:U')).anchors.chin,background});
  const pubicStudy=q('#planche-anatomie-pelvienne');
  if (studyOpen(pubicStudy)) renderPelvicAnatomyStudy(pubicStudy,{render:renderStudyBody,background});

  const {envelopes:[left,right],maxWidth,reference}=eyesFor(inputFor(),null).face;
  const x=left.x-maxWidth/2-2, width=right.x+maxWidth/2+2-x;
  const zoom=q('#iris-zoom');
  zoom.className='surface '+q('#background').value;
  zoom.innerHTML=svg({frame:`${x} ${left.y-8} ${width} 16`,pigment});
  const detailZoom=q('#details-zoom');
  detailZoom.className='surface '+q('#background').value;
  const top=Math.min(left.top,right.top)-1.5, bottom=Math.max(left.bottom,right.bottom)+.7;
  const pad=Math.max(maxWidth,reference.width)*.65+2.35;
  detailZoom.innerHTML=svg({frame:`${left.x-pad} ${top} ${right.x-left.x+2*pad} ${bottom-top}`,pigment,details});
  const browZoom=q('#brows-zoom');
  browZoom.className='surface '+q('#background').value;
  const browTop=left.y-reference.height*2.18, browBottom=left.y+reference.height*.36;
  browZoom.innerHTML=svg({frame:`${left.x-pad} ${browTop} ${right.x-left.x+2*pad} ${browBottom-browTop}`,pigment,details,brows});
  const mouthZoom=q('#mouth-zoom');
  mouthZoom.className='surface '+q('#background').value;
  const {base:{head,anchors},anchors:{chin}}=model(inputFor());
  const mouthTop=anchors.nose[1]-head.ry*.16, mouthBottom=chin[1]+2.5, mouthPad=head.rx*.68;
  mouthZoom.innerHTML=svg({frame:`${anchors.mouth[0]-mouthPad} ${mouthTop} ${mouthPad*2} ${mouthBottom-mouthTop}`,
    pigment,details,brows,mouth,nose});
  const noseZoom=q('#nose-zoom');
  noseZoom.className='surface '+q('#background').value;
  const noseTop=anchors.nose[1]-head.ry*.36, noseBottom=anchors.mouth[1]+head.ry*.16;
  noseZoom.innerHTML=svg({frame:`${anchors.nose[0]-mouthPad} ${noseTop} ${mouthPad*2} ${noseBottom-noseTop}`,
    pigment,details,brows,mouth,nose});
  const beardZoom=q('#beard-zoom');
  beardZoom.className='surface '+q('#background').value;
  const beardTop=head.cy-head.ry*.27, beardBottom=chin[1]+head.ry*.52, beardHalf=head.rx*1.25;
  beardZoom.innerHTML=svg({frame:`${head.cx-beardHalf} ${beardTop} ${beardHalf*2} ${beardBottom-beardTop}`,
    pigment,details,brows,mouth,nose,beard,beardCategory});
  const markZoom=q('#marks-zoom');
  markZoom.classList.toggle('dark',q('#background').value==='dark');
  markZoom.classList.toggle('light',q('#background').value==='light');
  const markHalf=head.rx*1.29, markTop=head.cy-head.ry*1.03;
  markZoom.innerHTML=svg({frame:`${head.cx-markHalf} ${markTop} ${markHalf*2} ${head.ry*2.17}`,
    pigment,details,brows,mouth,nose,beard,beardCategory,marks});
  const scarZoom=q('#scars-zoom');
  scarZoom.classList.toggle('dark',q('#background').value==='dark');
  scarZoom.classList.toggle('light',q('#background').value==='light');
  scarZoom.innerHTML=svg({frame:`${head.cx-markHalf} ${markTop} ${markHalf*2} ${head.ry*2.17}`,
    pigment,details,brows,mouth,nose,beard,beardCategory,marks,scars});
  const makeupZoom = q('#makeup-zoom');
  makeupZoom.classList.toggle('dark', q('#background').value === 'dark');
  makeupZoom.classList.toggle('light', q('#background').value === 'light');
  makeupZoom.innerHTML = svg({frame:`${head.cx-markHalf} ${markTop} ${markHalf*2} ${head.ry*2.17}`, ...current, makeup});
  if (commandLayout) {
    syncConditionalCommands();
    renderLatentValues();
  }
}

function renderChart() {
  const panel = q('#planche-panel');
  if (panel && !studyOpen(panel)) return;
  const {envelopes: [left, right], maxWidth} = eyesFor(inputFor(), null).face;
  const x = left.x - maxWidth / 2 - 3;
  const width = right.x + maxWidth / 2 + 3 - x;
  const frame = `${x} ${left.y - 13} ${width} 26`;
  const cards = [
    ['historical', otherLabels.historical, null],
    ...eyeEntries.map(([id, preset]) => [id, preset.label, preset.values]),
    ['minimum', otherLabels.minimum, extrema('min')],
    ['maximum', otherLabels.maximum, extrema('max')]
  ];
  q('#shape-grid').innerHTML = cards.map(([id, label, value]) =>
    `<button data-eye-form="${id}" type="button" aria-pressed="${id === selectedForm}">${svg({value, frame, decorative: true, skin:null, eyeProfile:naturalEyes})}<span class="caption">${label}</span></button>`).join('');
}

function rememberBody() {
  const {body} = selection.state;
  if (!isAdultBody(body)) return;
  const settings = adultSettings(selection.state);
  if (Object.keys(settings).length) bodyPreferences.set(body, settings);
  else bodyPreferences.delete(body);
}

function syncBodyControls() {
  const {body}=selection.state;
  const active=isAdultBody(body);
  q('#body-controls').hidden=!active;
  q('#pubic-controls').hidden=!active;
  q('#thorax-details-link').hidden=!active;
  q('#corpulence-link').hidden=!active;
  q('#abdominal-link').hidden=!active;
  if (commandLayout) q('#structure-base').disabled = !active;
  for(const button of document.querySelectorAll('[data-thorax-body],[data-pubic-body]')) {
    button.setAttribute('aria-pressed',String((button.dataset.thoraxBody ?? button.dataset.pubicBody)===body));
  }
  const chestActive=body==='adult-f', pectoralsActive=body==='adult-h';
  q('#chest-panel').hidden = !chestActive;
  q('#pectoral-panel').hidden=!pectoralsActive;
  if (chestActive) syncThoraxControls('chest',selection.state.chest ?? referenceChest,chestStops);
  if (pectoralsActive) syncThoraxControls('pectoral',selection.state.pectorals ?? referencePectorals,[[0,'Plat'],[100,'Très musclé']]);
  if (!active) return;
  const length=selection.state.pubicHairLength ?? referencePubicHairLength;
  const lengthStop=pubicHairStops.find(([value])=>value===length);
  const descriptionLength=`${format.format(length)} %${lengthStop ? ' · '+lengthStop[1] : ''}`;
  q('#pubic-hair-length').value=length;
  q('#pubic-hair-length').setAttribute('aria-valuetext',descriptionLength);
  q('#pubic-hair-value').textContent=descriptionLength;
  syncThoraxControls('abdominal',selection.state.abdominals ?? referenceAbdominals,[[0,'Plat'],[100,'Très musclé']]);
  const thoraxDetails=selection.state.thoraxDetails;
  q('#thorax-details-note').hidden=Boolean(thoraxDetails);
  for (const [key,value] of Object.entries(thoraxDetails ?? referenceThoraxDetails[body])) {
    const range=q(`#thorax-detail-${key}`);
    const percent=`${format.format(value)} %`;
    range.value=value;
    range.setAttribute('aria-valuetext',percent);
    q(`output[for="thorax-detail-${key}"]`).textContent=percent;
  }
  const corpulence = selection.state.corpulence ?? referenceCorpulence;
  const range = q('#corpulence');
  const stop = corpulenceStops.find(({value}) => value === corpulence);
  const description = `${format.format(corpulence)} %${stop ? ' · ' + stop.label : ''}`;
  range.value = corpulence;
  range.setAttribute('aria-valuetext', description);
  q('#corpulence-value').textContent = description;
  const values = selection.state.structure ?? referenceStructure;
  for (const [key,value] of Object.entries(values)) {
    const slider = q('#structure-' + key);
    slider.value = value;
    const percent = `${value} %`;
    slider.setAttribute('aria-valuetext',percent);
    q(`output[for="structure-${key}"]`).textContent = percent;
  }
}

function syncThoraxControls(prefix,values,stops) {
  q(`#${prefix}-flat-note`).hidden=values.volume!==0;
  for (const [key,value] of Object.entries(values)) {
    const slider=q(`#${prefix}-${key}`);
    slider.value = value;
    slider.disabled = key !== 'volume' && values.volume === 0;
    const stop = key === 'volume' && stops.find(([level])=>value===level);
    const description = `${format.format(value)} %${stop ? ` · ${stop[1]}` : ''}`;
    slider.setAttribute('aria-valuetext',description);
    q(`output[for="${prefix}-${key}"]`).textContent = description;
  }
}

function syncSelection(updateJSON = true) {
  const entry = choice(selection.key);
  q('#ordinary').value = selection.visibleKey;
  q('#historical').value = selection.key;
  const arrangements = entry.arrangement === 'U' ? [new Option('Unique', 'U')] : [new Option('G'), new Option('D')];
  q('#arrangement').replaceChildren(...arrangements);
  q('#arrangement').value = entry.arrangement;
  const ordinary = selection.visibleKey === selection.key ? '' : ` · Entrée ordinaire ${choice(selection.visibleKey).label}`;
  q('#identity-note').textContent = `Identifiant ouvert · ${entry.label} · ${entry.name}${ordinary}`;
  q('#body').value = commandLayout && !isAdultBody(selection.state.body) ? '' : selection.state.body;
  syncBodyControls();
  if (commandLayout) {
    const legacyBody = !isAdultBody(selection.state.body);
    if (globalSkin) q('#skin-panel').hidden = legacyBody;
    q('#espace-creation').toggleAttribute('data-historical-body', legacyBody);
    q('#historical-body-notice').hidden = !legacyBody;
    if (legacyBody) q('#historical-body').value = selection.state.body;
    const historicalMorph = !['neutral', 'custom'].includes(morphForm);
    q('#morph').value = historicalMorph ? 'custom' : morphForm;
    const note = historicalMorph ? `Référence chargée depuis le Laboratoire · ${morphs[morphForm].name}` : '';
    q('#morph-reference-note').textContent = note;
    q('#morph-reference-note').hidden = !note;
    q('#historical-morph-current').textContent = note;
  } else q('#morph').value = morphForm;
  for (const key of ['accessories', 'contrast']) q('#' + key).checked = selection.raw[key] !== false;
  for (const key of axes) {
    const value = selection.state[key] * (commandLayout ? 100 : 1);
    q('#morph-' + key).value = value;
    const label = format.format(value) + (commandLayout ? ' %' : '');
    q(`output[for="morph-${key}"]`).textContent = label;
    if (commandLayout) q('#morph-' + key).setAttribute('aria-valuetext', label);
  }
  q('#adult-archive-note').hidden = !isAdultBody(selection.state.body);
  if (updateJSON) q('#selection-json').value = exportSelection(selection);
}

function refreshAvailability() {
  available = availableOptions(inputFor(), activeColour());
  for (const key of ['accessories', 'contrast', 'arrangement']) {
    q('#' + key).disabled = !available[key];
    q('#' + key + '-note').hidden = available[key];
  }
  q('#morph-forehead_height').disabled = !available.forehead;
  q('#forehead-note').hidden = available.forehead;
  q('#flat-mode').disabled = !available.palette;
  q('#palette-note').hidden = available.palette;
  for (const tab of document.querySelectorAll('[data-category]')) tab.disabled = !available.palette;
  renderSwatches();
}

function refreshCharacter() {
  syncSelection();
  refreshAvailability();
  renderEyes();
  renderChart();
  renderPaletteStudies();
}

function setSelection(raw, form = morphForm, trigger = document.activeElement, {
  onApply, followBody = false, body = selection.state.body, structure = bodyPreferences.get(body)?.structure,
  corpulence = bodyPreferences.get(body)?.corpulence, chest = bodyPreferences.get(body)?.chest,
  chestOrigin = bodyPreferences.get(body)?.chestOrigin, pectorals = bodyPreferences.get(body)?.pectorals,
  thoraxDetails = bodyPreferences.get(body)?.thoraxDetails, abdominals = bodyPreferences.get(body)?.abdominals,
  pubicHairLength = bodyPreferences.get(body)?.pubicHairLength
} = {}) {
  const next = restoreSelection(raw, body, structure, corpulence, chest, chestOrigin, pectorals, thoraxDetails, abdominals, pubicHairLength);
  const apply = () => {
    clearProposal();
    selection = next;
    if (followBody) {
      beardEditor.followBody(body);
      saveAdultBody(body);
    }
    rememberBody();
    morphForm = form;
    q('#selection-error').textContent = '';
    refreshCharacter();
    onApply?.();
  };
  const before = eyesFor(inputFor(), eyes).effective;
  const after = eyesFor(characterInput(next), eyes).effective;
  const changes = eyeChanges(before, after);
  if (!changes.length || inCreation(trigger)) {
    apply();
    return true;
  }
  syncSelection(false);
  showProposal(changes, apply,
    'Cette sélection change les valeurs effectives des yeux. Comparez les valeurs actuelles et proposées avant application.', trigger);
  return false;
}


function renderSwatches() {
  q('#swatches').innerHTML = palette.filter(p => p.category === category).map(p =>
    `<button type="button" data-colour="${p.id}" ${available.palette === false ? 'disabled' : ''} aria-pressed="${p.id === colour}" style="--fill:${p.fill};--stroke:${p.stroke}"><span class="chip" aria-hidden="true"></span>${p.name}</button>`).join('');
  for (const tab of document.querySelectorAll('[data-category]')) tab.setAttribute('aria-pressed', String(tab.dataset.category === category));
  const p = swatch(colour);
  q('#colour-info').textContent = commandLayout ? p.name : `${p.name} · Aplat ${p.fill} · Contour ${p.stroke}`;
}

function chooseColour(id) {
  if (!available.palette) return;
  colour = id;
  category = swatch(id).category;
  q('#flat-mode').checked = true;
  refreshAvailability();
  browsEditor.refresh();
  renderComparison();
  renderChart();
  renderPaletteStudies();
}

function surface(view, settings, background = q('#background').value) {
  return `<div class="surface ${view} ${background}">${svg({view, value: null, skin:null, eyeProfile:naturalEyes, ...settings})}</div>`;
}

function renderPaletteStudies() {
  if (studyOpen(q('#series-panel'))) {
    q('#series-grid').innerHTML = palette.map(p => {
      const settings = {hair: p.id};
      return `<article class="card"><h3>${p.name}</h3><p class="hint">${p.fill} · ${p.stroke}</p>${surface('tile', settings)}<div class="twins">${surface('mini', settings, 'light')}${surface('mini', settings, 'dark')}</div><button type="button" data-pick="${p.id}" ${available.palette ? '' : 'disabled'}>Choisir ${p.name}</button></article>`;
    }).join('');
  }
  if (studyOpen(q('#variety-panel'))) {
    q('#variety-grid').innerHTML = variety.map(key => {
      const entry = choice(key);
      return `<article class="card"><h3>${entry.label}</h3><p class="hint">${escape(entry.name)}</p>${surface('tile', {key})}${surface('mini', {key})}<button type="button" data-key="${key}">Inspecter ${entry.label}</button></article>`;
    }).join('');
  }
}

options('#eye-preset', [
  commandLayout ? ['reference', 'Référence historique ou de laboratoire'] : ['historical', otherLabels.historical],
  ...eyeEntries.map(([key, p]) => [key, p.label]),
  ...(commandLayout ? ['custom'] : ['minimum', 'maximum', 'custom']).map(key => [key, otherLabels[key]])
]);
q('#eye-preset option[value=custom]').disabled = true;
if (commandLayout) {
  const reference = q('#eye-preset option[value=reference]');
  reference.disabled = true;
  reference.hidden = true;
}
options('#morph', [...Object.entries(morphs).filter(([key]) => !commandLayout || key === 'neutral')
  .map(([key, p]) => [key, p.name]), ['custom', 'Combinaison libre']]);
q('#morph option[value=custom]').disabled = true;
options('#ordinary', ordinaryChoices.map(e => [e.key, e.label + ' · ' + e.name]));
options('#historical', choices.map(e => [e.key, e.label + ' · ' + e.name]));
if (commandLayout) options('#body', [['', 'Choisir une base adulte']]);
options('#body', Object.entries(commandLayout ? adultBodies : {...bodies, ...adultBodies}).map(([key, body]) => [key, body.name]));
if (commandLayout) q('#body option[value=""]').disabled = true;

sliders('#eye-controls', Object.entries(eyeControls), '1', (key, index) => {
  if (commandLayout) {
    setEyes('custom', {...(eyes ?? editingValues), [key]: index});
    return;
  }
  const value = eyePoints[key]?.[index];
  if (value !== undefined) setEyes('custom', {...editingValues, [key]: value});
}, 'eye');
const morphControls = Object.entries(controls).map(([key, range]) => [key, {
  min: commandLayout ? Math.round(range.min * 100) : range.min,
  max: commandLayout ? Math.round(range.max * 100) : range.max,
  label: key === 'forehead_height' ? 'Implantation capillaire' : range.label
}]);
sliders('#morph-controls', morphControls, commandLayout ? '1' : '.01', (key, value) => {
  setSelection({...selection.raw, [key]: commandLayout ? value / 100 : value}, 'custom', q('#morph-' + key));
}, 'morph');
q('#morph-forehead_height').setAttribute('aria-describedby', 'forehead-note');
sliders('#structure-controls', Object.entries(structureControls), '1', (key, value) => {
  if (!isAdultBody(selection.state.body)) return;
  const structure = {...(selection.state.structure ?? referenceStructure), [key]:value};
  setSelection(selection.raw, morphForm, q('#structure-' + key), {structure});
}, 'structure');
q('#structure-reset').addEventListener('click', event => {
  const base = selection.state.structure?.base ?? referenceStructure.base;
  const structure = commandLayout && base !== referenceStructure.base ? {...referenceStructure, base} : null;
  setSelection(selection.raw, morphForm, event.target, {structure});
});
q('#structure-study-scale').addEventListener('change', renderComparison);
q('#corpulence-study-scale').addEventListener('change', renderComparison);
options('#corpulence-study-structure', corpulenceStudyStructures);
q('#corpulence-study-structure').addEventListener('change', renderComparison);
for (const {label,value} of corpulenceStops) q('#corpulence-stops').append(new Option(label, value));
q('#corpulence').addEventListener('input', event =>
  setSelection(selection.raw, morphForm, event.target, {corpulence:event.target.valueAsNumber}));
q('#corpulence-reset').addEventListener('click', event =>
  setSelection(selection.raw, morphForm, event.target, {corpulence:null}));
sliders('#chest-controls', Object.entries(chestControls), 'any', (key,value)=>
  setSelection(selection.raw, morphForm, q('#chest-'+key), {chest:{...(selection.state.chest ?? referenceChest),[key]:value}}), 'chest');
q('#chest-volume').setAttribute('list','chest-volume-stops');
q('#chest-volume-stops').append(...chestStops.map(([value,label])=>new Option(label,value)));
q('#chest-reset').addEventListener('click', event=>setSelection(selection.raw,morphForm,event.target,{chest:null}));
sliders('#pectoral-controls',Object.entries(pectoralControls),'any',(key,value)=>
  setSelection(selection.raw,morphForm,q('#pectoral-'+key),{pectorals:{...(selection.state.pectorals ?? referencePectorals),[key]:value}}),'pectoral');
q('#pectoral-reset').addEventListener('click',event=>setSelection(selection.raw,morphForm,event.target,{pectorals:null}));
for(const button of document.querySelectorAll('[data-thorax-body]')) button.addEventListener('click',()=>{
  const body=button.dataset.thoraxBody;
  setSelection(selection.raw,morphForm,button,{body,onApply:()=>q(body==='adult-h' ? '#pectoral-volume' : '#chest-volume').focus()});
});
options('#chest-study-skin',chestStudySkins);
q('#chest-study-scale').addEventListener('change',renderComparison);
q('#chest-study-skin').addEventListener('change',renderComparison);
options('#pectoral-study-skin',chestStudySkins);
q('#pectoral-study-scale').addEventListener('change',renderComparison);
q('#pectoral-study-skin').addEventListener('change',renderComparison);
sliders('#thorax-details-controls',Object.entries(thoraxDetailControls),'any',(key,value)=>
  setSelection(selection.raw,morphForm,q('#thorax-detail-'+key),{
    thoraxDetails:{...(selection.state.thoraxDetails ?? referenceThoraxDetails[selection.state.body]),[key]:value}
  }),'thorax-detail');
q('#thorax-details-reference').addEventListener('click',event=>
  setSelection(selection.raw,morphForm,event.currentTarget,{thoraxDetails:referenceThoraxDetails[selection.state.body]}));
options('#thorax-details-study-skin',chestStudySkins);
q('#thorax-details-study-skin').addEventListener('change',renderComparison);
q('#thorax-details-study-scale').addEventListener('change',renderComparison);
options('#bone-relief-structure',corpulenceStudyStructures);
options('#bone-relief-skin',chestStudySkins);
for (const id of ['bone-relief-structure','bone-relief-skin','bone-relief-scale']) q('#'+id).addEventListener('change',renderComparison);
sliders('#abdominal-controls',Object.entries(abdominalControls),'any',(key,value)=>
  setSelection(selection.raw,morphForm,q('#abdominal-'+key),{
    abdominals:{...(selection.state.abdominals ?? referenceAbdominals),[key]:value}
  }),'abdominal');
q('#abdominal-reset').addEventListener('click',event=>
  setSelection(selection.raw,morphForm,event.currentTarget,{abdominals:null}));
options('#abdominal-study-structure',corpulenceStudyStructures);
options('#abdominal-study-skin',chestStudySkins);
for (const id of ['abdominal-study-structure','abdominal-study-skin','abdominal-study-scale']) q('#'+id).addEventListener('change',renderComparison);
options('#belly-study-structure',corpulenceStudyStructures);
options('#belly-study-skin',chestStudySkins);
for (const id of ['structure','skin','scale','muscle']) q('#belly-study-'+id).addEventListener('change',renderComparison);
options('#pelvic-study-structure',corpulenceStudyStructures);
options('#pelvic-study-corpulence',corpulenceStops.map(({value,label})=>[String(value),label]));
q('#pelvic-study-corpulence').value='100';
for (const id of ['structure','corpulence']) q('#pelvic-study-'+id).addEventListener('change',renderComparison);
for (const button of document.querySelectorAll('[data-pubic-body]')) button.addEventListener('click',()=>
  setSelection(selection.raw,morphForm,button,{body:button.dataset.pubicBody,onApply:()=>q('#pubic-hair-length').focus()}));
for (const [value,label] of pubicHairStops) q('#pubic-hair-stops').append(new Option(label,value));
q('#pubic-hair-length').addEventListener('input',event=>
  setSelection(selection.raw,morphForm,event.target,{pubicHairLength:event.target.valueAsNumber}));
options('#pubic-study-structure',corpulenceStudyStructures);
options('#pubic-study-corpulence',corpulenceStops.map(({value,label})=>[String(value),`${value} % · ${label}`]));
q('#pubic-study-corpulence').value=String(referenceCorpulence);
options('#pubic-study-skin',chestStudySkins);
options('#pubic-study-hair',pelvicStudyHair.map(id=>[id,swatch(id).name]));
q('#pubic-study-hair').value='chatain-clair';
for (const id of ['scale','structure','corpulence','skin','hair']) q('#pubic-study-'+id).addEventListener('change',renderComparison);

options('#eye-request-axis', Object.entries(eyeControls).map(([key, range]) => [key, range.label]));
function syncRequest() {
  const key = q('#eye-request-axis').value;
  const {min, max, neutral: defaultValue} = eyeControls[key];
  const input = q('#eye-request-value');
  input.min = min;
  input.max = max;
  input.value = Math.round(editingValues?.[key] ?? defaultValue);
}
q('#eye-request-axis').addEventListener('change', syncRequest);
q('#eye-request').addEventListener('submit', event => {
  event.preventDefault();
  const key = q('#eye-request-axis').value;
  requestEyes('custom', {...editingValues, [key]: q('#eye-request-value').valueAsNumber}, event.submitter);
});
q('#eye-confirm').addEventListener('click', () => {
  const approval = pending;
  approval?.apply();
  approval?.trigger?.focus({preventScroll: true});
});
q('#eye-cancel').addEventListener('click', () => {
  const trigger = pending?.trigger;
  clearProposal();
  if (trigger === q('#reload')) q('#selection-message').textContent = 'Import annulé.';
  trigger?.focus();
});

function chooseForm(form, trigger) {
  const value = form === 'minimum' || form === 'maximum' ? extrema(form === 'minimum' ? 'min' : 'max') : normalizeEyes(form);
  requestEyes(form, value, trigger);
}
q('#eye-preset').addEventListener('change', event => {
  if (event.target.value !== 'reference') chooseForm(event.target.value, event.target);
});
q('#shape-grid').addEventListener('click', event => {
  const button = event.target.closest('[data-eye-form]');
  if (button) {
    q('#atelier').scrollIntoView();
    chooseForm(button.dataset.eyeForm, button);
  }
});
q('#reset-eyes').addEventListener('click', () => setEyes('historical', null));
options('#draw-version', [[currentDraw, 'Admissible · version actuelle'], [legacyDraw, 'Historique · rejeu v1']]);
q('#random-eyes').addEventListener('click', () => {
  const seed = q('#seed').value, version = q('#draw-version').value;
  try {
    const result = drawEyes(inputFor(), seed, version);
    q('#draw-error').textContent = '';
    setEyes('custom', result.values, {seed, version});
  } catch (error) {
    q('#draw-error').textContent = error.message;
  }
});
q('#makeup-before-mode').addEventListener('change', renderComparison);
q('#eye-guides').addEventListener('change', renderComparison);
q('#background').addEventListener('change', () => { renderComparison(); renderPaletteStudies(); });
q('#flat-mode').addEventListener('change', () => { refreshAvailability(); browsEditor.refresh(); renderComparison(); renderChart(); renderPaletteStudies(); });

function retainedArrangement(arrangement) {
  return arrangement === 'U' ? (selection.raw.arrangement === 'D' ? 'D' : 'G') : arrangement;
}

function chooseOrdinary(event) {
  const entry = choice(q('#ordinary').value);
  const next = selectOrdinary(entry.key, selection.raw);
  setSelection({...next.raw, arrangement: retainedArrangement(entry.arrangement)}, morphForm, event.currentTarget);
}
q('#ordinary').addEventListener('change', chooseOrdinary);
q('#choose-ordinary').addEventListener('click', chooseOrdinary);
function openKey(key, trigger) {
  const {style, arrangement} = choice(key);
  setSelection({...selection.raw, style, arrangement: retainedArrangement(arrangement)}, morphForm, trigger);
}
q('#load-history').addEventListener('click', event => openKey(q('#historical').value, event.currentTarget));
q('#arrangement').addEventListener('change', event => openKey(selection.state.style + ':' + event.target.value, event.target));
q('#body').addEventListener('change', event => {
  const body = event.target.value;
  const raw = isAdultBody(body) ? selection.raw : {...selection.raw, body};
  if (!commandLayout || isAdultBody(body)) setSelection(raw, morphForm, event.target, {body, followBody: commandLayout});
});
function chooseMorphology(form, trigger) {
  if (!morphs[form]) return;
  const raw = {...selection.raw};
  for (const key of axes) delete raw[key];
  setSelection({...raw, ...morphs[form].values}, form, trigger);
}
q('#morph').addEventListener('change', event => chooseMorphology(event.target.value, event.target));
for (const flag of ['accessories', 'contrast']) {
  q('#' + flag).addEventListener('change', event => setSelection({...selection.raw, [flag]: event.target.checked}, morphForm, event.target));
}
q('#palette-tabs').addEventListener('click', event => {
  const tab = event.target.closest('[data-category]');
  if (tab) { category = tab.dataset.category; renderSwatches(); }
});
q('#swatches').addEventListener('click', event => {
  const button = event.target.closest('[data-colour]');
  if (button) chooseColour(button.dataset.colour);
});
q('#series-grid').addEventListener('click', event => {
  const button = event.target.closest('[data-pick]');
  if (button) { chooseColour(button.dataset.pick); q('#atelier').scrollIntoView(); }
});
q('#variety-grid').addEventListener('click', event => {
  const button = event.target.closest('[data-key]');
  if (button) { openKey(button.dataset.key); q('#atelier').scrollIntoView(); }
});
for (const panel of ['#series-panel', '#variety-panel']) q(panel).addEventListener('toggle', renderPaletteStudies);
q('#export').addEventListener('click', () => {
  q('#selection-json').value = exportSelection(selection);
  q('#selection-message').textContent = 'Sélection historique affichée.';
});
q('#reload').addEventListener('click', () => {
  try {
    const message = q('#selection-message');
    const applied = setSelection(JSON.parse(q('#selection-json').value), 'custom', q('#reload'), {
      body: null, onApply: () => { message.textContent = 'Sélection historique relue.'; }
    });
    if (!applied) message.textContent = 'Sélection en attente de confirmation.';
  } catch (error) {
    q('#selection-error').textContent = 'Sélection non chargée · ' + error.message;
  }
});

function editorArchiveSettings() {
  return {
      eyes, form: selectedForm, draw, colour, flat: q('#flat-mode').checked,
      ...(globalSkin ? {skin} : {}),
      ...irisEditor.archiveSettings(), ...detailsEditor.archiveSettings(), ...browsEditor.archiveSettings(),
      ...mouthEditor.archiveSettings(), ...noseEditor.archiveSettings(), ...beardEditor.archiveSettings(),
      ...marksEditor.archiveSettings(), ...scarsEditor.archiveSettings(), ...makeupEditor.archiveSettings()
  };
}

function renderLatentValues() {
  if (!studyOpen(q('#editor-latent'))) return;
  q('#editor-latent-json').textContent = JSON.stringify({
    corps: selection.state.body,
    réglagesDuCorps: adultSettings(selection.state),
    mémoires: Object.fromEntries(bodyPreferences),
    paramètres: editorArchiveSettings()
  }, null, 2);
}

q('#appearance-export').addEventListener('click', () => {
  try {
    const archive = workshopDocument(selection, editorArchiveSettings(), bodyPreferences, characterNaturalEyes, historicalSource);
    q('#appearance-json').value = JSON.stringify(archive, null, 2);
    q('#appearance-error').textContent = '';
    q('#appearance-message').textContent = 'Archive atelier exportée. Copiez le JSON pour une restauration après réouverture.';
  } catch (error) {
    q('#appearance-message').textContent = '';
    q('#appearance-error').textContent = 'Archive non exportée · ' + error.message;
  }
});
q('#appearance-import').addEventListener('click', () => {
  try {
    const restored = parseWorkshop(q('#appearance-json').value, {migrateSkin:globalSkin});
    if (!globalSkin && restored.skin) throw new Error('Cette archive requiert l’atelier avec pigmentation.');
    clearProposal();
    irisEditor.restore(restored);
    detailsEditor.restore(restored);
    browsEditor.restore(restored);
    mouthEditor.restore(restored);
    noseEditor.restore(restored);
    beardEditor.restore(restored);
    marksEditor.restore(restored);
    scarsEditor.restore(restored);
    makeupEditor.restore(restored);
    ({selection, eyes, form: selectedForm, draw, colour} = restored);
    if (globalSkin) {
      skin = restored.skin;
      characterNaturalEyes = restored.renderProfile ? hasNaturalEyes(restored.renderProfile) : naturalEyes;
      skinEditor.refresh();
    }
    historicalSource = restored.historicalSource;
    bodyPreferences.clear();
    for (const [body, settings] of Object.entries(restored.inactiveBodies)) bodyPreferences.set(body, settings);
    rememberBody();
    if (commandLayout && isAdultBody(selection.state.body)) saveAdultBody(selection.state.body);
    q('#flat-mode').checked = restored.flat;
    q('#seed').value = draw?.seed ?? q('#seed').defaultValue;
    q('#draw-version').value = draw?.version ?? currentDraw;
    morphForm = 'custom';
    category = swatch(colour).category;
    q('#appearance-error').textContent = '';
    const importedVersion = restored.importedChestVersion;
    q('#appearance-message').textContent = importedVersion
      ? `Apparence v${importedVersion} ouverte avec le rendu R02. Les réglages et les données d’origine sont conservés dans l’export v${globalSkin ? 23 : 16}.`
      : restored.importedNavel && restored.importedThorax ? 'Apparence v20 restaurée avec le nombril et les mamelons standards. Les anciennes valeurs sont conservées dans la source historique.'
      : restored.importedNavel ? 'Apparence v20 restaurée avec le nombril standard. Les anciennes valeurs sont conservées dans la source historique.'
      : restored.importedThorax ? 'Apparence restaurée avec les mamelons standards et les cinq réglages aréolaires d’origine. Les anciennes valeurs sont conservées dans la source historique.'
      : 'Apparence complète restaurée.';
    if (restored.legacy) q('#appearance-message').textContent += ' Le document d’apparence contient uniquement les réglages de la base active.';
    if (restored.ambiguousRender) q('#appearance-message').textContent += ' Le tracé d’origine v22 est indéterminable. La pousse est relue en pointillé R02.';
    const renderProfile = workshopProfile(naturalEyes, false);
    if (globalSkin && restored.renderProfile !== workshopProfile(characterNaturalEyes, true)) {
      q('#appearance-message').textContent += ' Pigmentation historique restaurée à 04 / 50.';
    } else if (!globalSkin && restored.renderProfile && restored.renderProfile !== renderProfile) {
      q('#appearance-message').textContent += ' Les réglages sont affichés selon le profil graphique de cet atelier.';
    }
    refreshCharacter();
  } catch (error) {
    q('#appearance-message').textContent = '';
    q('#appearance-error').textContent = 'Apparence non chargée · ' + error.message;
  }
});

const editorSpaces = spacesTemplate && mountEditorSpaces(spacesTemplate, space => {
  if (space !== 'laboratoire') return;
  if (commandLayout) renderLatentValues();
  if ([...q('#espace-laboratoire').querySelectorAll('#editor-comparison, #planches-corps details')].some(studyOpen)) renderComparison();
  renderChart();
  renderPaletteStudies();
}, {globalSkin});
if (commandLayout) {
  mountCommandLayout({proceduralFace});
  options('#historical-body', Object.entries(bodies).map(([key, body]) => [key, body.name]));
  options('#historical-morph', Object.entries(morphs).filter(([key]) => key !== 'neutral').map(([key, value]) => [key, value.name]));
  q('#apply-historical-body').addEventListener('click', event => {
    const body = q('#historical-body').value;
    setSelection({...selection.raw, body}, morphForm, event.target, {body});
  });
  q('#apply-historical-morph').addEventListener('click', event => chooseMorphology(q('#historical-morph').value, event.target));
  q('#editor-latent').addEventListener('toggle', renderLatentValues);
}
q('#editor-comparison')?.addEventListener('toggle', event => { if (studyOpen(event.target)) renderComparison(); });
q('#planche-panel')?.addEventListener('toggle', event => { if (studyOpen(event.target)) renderChart(); });
const skinEditor = globalSkin && mountSkinEditor(q('#skin-panel'), () => skin, next => {
  skin = next;
  skinEditor.refresh();
  if (skinFrame !== undefined) cancelAnimationFrame(skinFrame);
  skinFrame = requestAnimationFrame(renderComparison);
});

const irisEditor=mountIrisEditor({input:inputFor,eyes:()=>eyes,render:renderComparison});
const detailsEditor=mountDetailsEditor({input:inputFor,eyes:()=>eyes,render:()=>{
  noseEditor.refresh();
  mouthEditor.refresh();
  renderComparison();
}});
const browsEditor=mountBrowsEditor({recalibratedHeight:proceduralFace,input:inputFor,eyes:()=>eyes,
  colours:()=>({hairColor:activeColour(),rememberedHairColor:colour}),render:renderComparison});
const mouthEditor=mountMouthEditor({commandLayout,input:inputFor,eyes:()=>eyes,noseBounds:()=>noseEditor.bounds(),
  noseBoundsForDraw:()=>noseEditor.boundsForCustomMouth(),refreshNose:()=>noseEditor.refresh(),render:renderComparison});
const noseEditor=mountNoseEditor({commandLayout,input:inputFor,eyes:()=>eyes,details:()=>detailsEditor.value(),
  mouth:()=>mouthEditor.intent(),render:()=>{
    mouthEditor.refresh();
    renderComparison();
  }});
const beardEditor=mountBeardEditor({commandLayout,input:inputFor,eyes:()=>eyes,
  context:()=>({details:detailsEditor.value(),nose:noseEditor.value(),mouth:mouthEditor.value(),
    hairColor:activeColour(),rememberedHairColor:colour}),render:renderComparison});
const marksEditor=mountMarksEditor({commandLayout,input:inputFor,eyes:()=>eyes,
  context:()=>({details:detailsEditor.value(),nose:noseEditor.value(),mouth:mouthEditor.value()}),
  render:renderComparison});
const scarsEditor=mountScarsEditor({commandLayout,input:inputFor,eyes:()=>eyes,
  context:()=>({details:detailsEditor.value(),nose:noseEditor.value(),mouth:mouthEditor.value()}),render:renderComparison});
const makeupEditor = mountMakeupEditor({commandLayout,input:inputFor,eyes:()=>eyes,
  updateVisibility: commandLayout ? syncConditionalCommands : undefined,
  context:()=>({details:detailsEditor.value(),nose:noseEditor.value(),mouth:mouthEditor.value()}),render:renderComparison});
if (commandLayout) beardEditor.followBody(selection.state.body);
mountMakeupStudy(naturalEyes);
mountFreckleStudy(naturalEyes);
mountScarStudy(naturalEyes);
if (naturalEyes) mountEyeContourStudy();
mountBodyStudy(q('#planche-corps'), renderComparison);
mountStudyPanel(q('#planche-ossature'), renderComparison);
mountStudyPanel(q('#planche-corpulence'), renderComparison);
mountStudyPanel(q('#planche-poitrine'), renderComparison);
mountStudyPanel(q('#planche-pectoraux'),renderComparison);
mountStudyPanel(q('#planche-details-thorax'),renderComparison);
mountStudyPanel(q('#planche-reliefs-osseux'),renderComparison);
mountStudyPanel(q('#planche-abdominaux'),renderComparison);
mountStudyPanel(q('#planche-pli-nombril'),renderComparison);
mountStudyPanel(q('#diagnostic-pelvien'),renderComparison);
mountStudyPanel(q('#planche-anatomie-pelvienne'),renderComparison);
if (proceduralFace) {
  const initial = initialProceduralFace();
  selectedForm = 'round';
  eyes = initial.eyes;
  browsEditor.restore(initial);
  noseEditor.restore(initial);
  mouthEditor.restore(initial);
}
if (globalSkin) skinEditor.refresh();
refreshCharacter();
mountResidentPreview(q('#resident-preview'), {migrateSkin:globalSkin});
q('#workshop-archive-link')?.addEventListener('click', () => { q('#appearance-panel').open = true; });
q('#atelier').dataset.startup = 'ready';
q('#atelier-startup').hidden = true;
editorSpaces?.showFragment();
