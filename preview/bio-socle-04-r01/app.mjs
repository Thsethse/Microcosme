import {swatch} from '../../bio-col-01/palette.mjs';
import {choice} from '../../bio-yeux-01/catalogue.mjs';
import {irisPalette} from '../../bio-yeux-01/iris.mjs';
import {references, skinColour} from '../../bio-yeux-01/skin-colour.mjs';
import {createPopulation, expandPopulation, parsePopulation, savePopulation, storageKey} from './population.mjs';
import {hairstyles, prepareIntervention, transformations} from './interventions.mjs';
import {createDrawingCache} from './drawings.mjs';
import {mountCamera} from './camera.mjs';
import {createDiagnostics} from './diagnostics.mjs';

const byId = id => document.getElementById(id);
const sceneNode = byId('terrain');
const sections = [...document.querySelectorAll('[data-section]')];
const views = ['portrait', 'pawn', 'thumbnail'];
const diagnostics = createDiagnostics();
const numbers = new Intl.NumberFormat('fr', {maximumFractionDigits: 2});
const buttons = new Map();
let cache = createDrawingCache();
let population = null;
let selected = null;
let pending = null;
let knownArchive;
let recovery = false;
let fileRequest = 0;
let editRevision = 0;

function context(temperature) {
  return [population?.residents.length ?? 0, 'adultes', temperature].filter(Boolean).join(' ');
}

const camera = mountCamera(byId('viewport'), sceneNode, {
  frame: value => diagnostics.record('frames', value, context())
});

for (const entry of hairstyles) {
  byId('hairstyle').add(new Option(entry.label + ' · ' + entry.name, entry.key));
}

function announce(message, error = false, target = 'status') {
  const node = byId(target);
  node.textContent = message;
  node.dataset.error = String(error);
}

function writeArchive(candidate) {
  try {
    knownArchive = savePopulation(localStorage, candidate, knownArchive);
    editRevision++;
    recovery = false;
  } catch (error) {
    throw new Error('Échec de la sauvegarde locale. ' + error.message);
  }
}

function pawn(entry, index, drawings) {
  const {resident, position} = entry;
  const id = resident.identity.id;
  const element = document.createElement('button');
  element.type = 'button';
  element.className = 'pawn';
  element.dataset.resident = id;
  element.setAttribute('aria-label', 'Adulte ' + (index + 1));
  element.setAttribute('aria-pressed', 'false');
  element.style.left = position.x + 'px';
  element.style.top = position.y + 'px';
  const drawing = document.createElement('span');
  drawing.className = 'pawn-drawing';
  drawing.append(drawings.draw(resident, 'pawn'));
  const label = document.createElement('span');
  label.className = 'pawn-number';
  label.textContent = String(index + 1);
  element.append(drawing, label);
  element.addEventListener('click', () => {
    try { select(id); }
    catch (error) { announce(error.message, true); }
  });
  return element;
}

function drawViews(resident, options) {
  return views.map(view => cache.draw(resident, view, options));
}

function showViews(drawings) {
  views.forEach((view, index) => byId(view).replaceChildren(drawings[index]));
}

function clearPending() {
  pending = null;
  cache.discardPreview();
  byId('apply').hidden = true;
  byId('cancel').hidden = true;
  announce('', false, 'intervention-status');
}

function selectSection(name) {
  for (const item of sections) {
    const active = item.dataset.section === name;
    item.setAttribute('aria-pressed', String(active));
    byId(item.dataset.section).hidden = !active;
  }
}

function describeResident(resident) {
  const {biology, physical, voluntary, acquired} = resident;
  const {pigmentation, tonality} = biology.skin;
  const anchor = references[Math.round(pigmentation * (references.length - 1) / 100)];
  const iris = biology.face.iris;
  const irisName = key => irisPalette.find(swatch => swatch.id === key)?.label;
  const style = voluntary.hairstyle;
  const cut = choice(style.style + ':' + style.arrangement);
  const marks = [...(biology.marks ?? []), ...(acquired.marks ?? [])];
  const attributes = [
    ['Base anatomique', biology.body === 'adult-h' ? 'H' : 'F'],
    ['Peau', anchor.name + ' · ' + skinColour(pigmentation, tonality).hex],
    ['Cheveux naturels', swatch(biology.naturalHairColor).name],
    ['Iris', iris ? [irisName(iris.primary), iris.heterochromia !== 'none' && irisName(iris.secondary)].filter(Boolean).join(' / ') : 'Aspect hérité'],
    ['Coiffure', cut.label + ' · ' + cut.name],
    ['Corpulence', physical.corpulence === undefined ? 'Référence' : numbers.format(physical.corpulence) + ' / 100'],
    ['Volume abdominal', physical.abdominals ? numbers.format(physical.abdominals.volume) + ' / 100' : 'Référence'],
    ...(physical.pectorals ? [['Volume pectoral', numbers.format(physical.pectorals.volume) + ' / 100']] : []),
    ['Marques', String(marks.length)],
    ['Cicatrices', String(acquired.scars?.length ?? 0)]
  ];
  byId('attributes').replaceChildren(...attributes.map(([label, value]) => {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    row.append(term, description);
    return row;
  }));
  byId('resident-json').textContent = JSON.stringify(resident, null, 2);
}

const fieldLabels = {
  identity: 'Identité',
  generation: 'Provenance de génération',
  'physical.abdominals.volume': 'Volume abdominal',
  'physical.pectorals.volume': 'Volume pectoral',
  'voluntary.hairstyle.style': 'Coupe',
  'voluntary.hairstyle.arrangement': 'Arrangement',
  'acquired.scars': 'Cicatrices'
};

function displayValue(value) {
  if (typeof value === 'number') return numbers.format(value);
  if (value === null) return 'absent';
  if (typeof value === 'string') return value;
  return JSON.stringify(value);
}

function showHistory(entry) {
  byId('history-list').replaceChildren(...entry.journal.map(event => {
    const item = document.createElement('li');
    const heading = document.createElement('strong');
    heading.textContent = event.type === 'creation' ? 'Création' : event.type + ' · ' + transformations[event.type];
    const source = document.createElement('p');
    source.textContent = event.source;
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Valeurs avant et après';
    const changes = document.createElement('pre');
    changes.textContent = event.changes.map(({field, before, after}) =>
      fieldLabels[field] + '\n' + displayValue(before) + ' → ' + displayValue(after)).join('\n\n');
    details.append(summary, changes);
    item.append(heading, source, details);
    return item;
  }));
}

function selectedEntry() {
  return population?.residents.find(entry => entry.resident.identity.id === selected);
}

function select(id) {
  if (selected === id && !pending) return;
  const started = performance.now();
  const hits = cache.stats().hits;
  const index = population.residents.findIndex(entry => entry.resident.identity.id === id);
  const entry = population.residents[index];
  clearPending();
  const drawings = drawViews(entry.resident);
  if (selected !== null) buttons.get(selected).setAttribute('aria-pressed', 'false');
  selected = id;
  buttons.get(id).setAttribute('aria-pressed', 'true');
  byId('individual-title').textContent = 'Adulte ' + (index + 1);
  byId('individual-hint').hidden = true;
  byId('individual-content').hidden = false;
  showViews(drawings);
  describeResident(entry.resident);
  showHistory(entry);
  syncInputs(entry.resident);
  selectSection('know');
  byId('individual-content').closest('aside').scrollTop = 0;
  diagnostics.afterPaint('selection', started, context(cache.stats().hits - hits === 3 ? 'chaud' : 'froid'));
}

function populationControls() {
  const count = population?.residents.length ?? 0;
  byId('count').textContent = count + (count === 0 ? ' adulte' : ' adultes');
  byId('seed-tag').textContent = population ? population.seed : '';
  byId('expand').hidden = count !== 12;
  byId('export').disabled = !population;
  byId('camera-actions').hidden = !population;
}

function installPopulation(candidate, {save = true} = {}) {
  const started = performance.now();
  const drawings = createDrawingCache();
  const pawns = candidate.residents.map((entry, index) => pawn(entry, index, drawings));
  if (save) writeArchive(candidate);
  population = candidate;
  cache = drawings;
  buttons.clear();
  pawns.forEach(element => buttons.set(element.dataset.resident, element));
  sceneNode.replaceChildren(...pawns);
  selected = null;
  clearPending();
  views.forEach(view => byId(view).replaceChildren());
  byId('individual-title').textContent = 'Choisir un adulte';
  byId('individual-hint').hidden = false;
  byId('individual-content').hidden = true;
  byId('create').hidden = true;
  populationControls();
  camera.global();
  diagnostics.afterPaint(save ? 'display' : 'restore', started, context('froid'));
}

function syncInputs(resident) {
  const {style, arrangement} = resident.voluntary.hairstyle;
  byId('hairstyle').value = style + ':' + arrangement;
  byId('volume').value = resident.physical.abdominals?.volume ?? resident.physical.pectorals?.volume ?? 0;
  byId('volume-value').value = byId('volume').value;
  byId('intervention').value = 'T1';
  syncTransformation();
}

function syncTransformation() {
  const type = byId('intervention').value;
  byId('muscle-input').hidden = type !== 'T1';
  byId('hair-input').hidden = type !== 'T2';
  byId('scar-note').hidden = type !== 'T3';
}

function cancelPreview() {
  if (!pending) return;
  clearPending();
  showViews(drawViews(selectedEntry().resident));
}

for (const item of sections) {
  item.addEventListener('click', () => {
    if (item.dataset.section !== 'transform') cancelPreview();
    selectSection(item.dataset.section);
  });
}

byId('intervention').addEventListener('change', () => {
  cancelPreview();
  syncTransformation();
});
byId('hairstyle').addEventListener('change', cancelPreview);
byId('volume').addEventListener('input', () => {
  cancelPreview();
  byId('volume-value').value = byId('volume').value;
});
byId('cancel').addEventListener('click', cancelPreview);

function previewScar(resident) {
  const count = resident.acquired.scars?.length ?? 0;
  const sites = [[72, 68], [27, 68], [69, 62], [31, 62], [74, 59], [26, 59], [64, 64], [36, 64]];
  for (let offset = 0; offset < sites.length; offset++) {
    const draft = prepareIntervention(resident, 'T3', sites[(count + offset) % sites.length]);
    const drawings = drawViews(draft.resident, {preview: true});
    const id = draft.resident.acquired.scars.at(-1).id;
    if (drawings.every(svg => svg.querySelector('[data-scar-id="' + id + '"] path'))) return {draft, drawings};
  }
  throw new Error('Aucun emplacement expérimental projetable sur les trois vues.');
}

byId('transformation').addEventListener('submit', event => {
  event.preventDefault();
  const started = performance.now();
  const entry = selectedEntry();
  cancelPreview();
  try {
    const type = byId('intervention').value;
    const value = type === 'T1' ? Number(byId('volume').value) : byId('hairstyle').value;
    let result;
    if (type === 'T3') result = previewScar(entry.resident);
    else {
      const draft = prepareIntervention(entry.resident, type, value);
      result = {draft, drawings: drawViews(draft.resident, {preview: true})};
    }
    pending = {entry, draft: result.draft};
    showViews(result.drawings);
    byId('apply').hidden = false;
    byId('cancel').hidden = false;
    announce('Aperçu · en attente d’application.', false, 'intervention-status');
    diagnostics.afterPaint('preview', started, context('froid'));
  } catch (error) {
    cache.discardPreview();
    announce(error.message, true, 'intervention-status');
  }
});

byId('apply').addEventListener('click', () => {
  if (!pending || selectedEntry() !== pending.entry) return;
  const started = performance.now();
  try {
    const {entry, draft} = pending;
    const updated = {...entry, resident: draft.resident, journal: [...entry.journal, draft.event]};
    const marker = cache.draw(updated.resident, 'pawn', {preview: true});
    const candidate = {...population, residents: population.residents.map(item => item === entry ? updated : item)};
    writeArchive(candidate);
    population = candidate;
    cache.adoptPreview(updated.resident);
    buttons.get(selected).querySelector('.pawn-drawing').replaceChildren(marker);
    describeResident(updated.resident);
    showHistory(updated);
    clearPending();
    announce('Transformation appliquée et sauvegardée.', false, 'intervention-status');
    diagnostics.afterPaint('update', started, context('chaud'));
  } catch (error) {
    announce(error.message, true, 'intervention-status');
  }
});

byId('new').addEventListener('click', () => {
  byId('create-title').textContent = (population || recovery) ? 'Remplacer la population' : 'Créer une population';
  byId('replace-note').hidden = !(population || recovery);
  byId('close-create').hidden = !population;
  byId('create').hidden = false;
  byId('seed').focus();
});
byId('close-create').addEventListener('click', () => { byId('create').hidden = true; });
byId('create').addEventListener('submit', event => {
  event.preventDefault();
  try {
    const started = performance.now();
    const candidate = createPopulation(byId('seed').value);
    diagnostics.record('generation', performance.now() - started, '12 adultes froid');
    installPopulation(candidate);
    announce('Population créée et sauvegardée.');
  } catch (error) { announce(error.message, true); }
});

byId('expand').addEventListener('click', () => {
  try {
    const started = performance.now();
    const candidate = expandPopulation(population);
    diagnostics.record('generation', performance.now() - started, '30 adultes · ajout de 18');
    const beforeDisplay = performance.now();
    const pawns = candidate.residents.slice(12).map((entry, index) => pawn(entry, 12 + index, cache));
    writeArchive(candidate);
    population = candidate;
    pawns.forEach(element => buttons.set(element.dataset.resident, element));
    sceneNode.append(...pawns);
    populationControls();
    diagnostics.afterPaint('display', beforeDisplay, context('froid'));
    announce('18 adultes ajoutés et sauvegardés.');
  } catch (error) { announce(error.message, true); }
});

byId('export').addEventListener('click', () => {
  const link = document.createElement('a');
  const data = new Blob([JSON.stringify(population, null, 2)], {type: 'application/json'});
  link.href = URL.createObjectURL(data);
  link.download = 'microcosme-population-r01.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
});

byId('import').addEventListener('click', () => byId('file').click());
byId('file').addEventListener('change', async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  const request = ++fileRequest;
  const revision = editRevision;
  try {
    const text = await file.text();
    if (request !== fileRequest || revision !== editRevision) return;
    const candidate = parsePopulation(text);
    installPopulation(candidate);
    announce('Population importée et sauvegardée.');
  } catch (error) {
    if (request === fileRequest) announce('Import refusé. ' + error.message, true);
  }
});

byId('global').addEventListener('click', camera.global);
byId('in').addEventListener('click', () => camera.step(1.4));
byId('out').addEventListener('click', () => camera.step(1 / 1.4));

function report() {
  byId('report').value = diagnostics.format({
    count: population?.residents.length ?? 0, pawns: buttons.size, cache: cache.stats()
  });
}
byId('diagnostics').addEventListener('toggle', report);
byId('report').addEventListener('focus', report);
byId('refresh').addEventListener('click', report);
byId('copy').addEventListener('click', async () => {
  report();
  try {
    await navigator.clipboard.writeText(byId('report').value);
    announce('Rapport copié.');
  } catch {
    byId('report').focus();
    byId('report').select();
    announce('Rapport sélectionné pour copie manuelle.');
  }
});
byId('cold').addEventListener('click', () => { cache.clear(); report(); });
byId('reset-measures').addEventListener('click', () => { diagnostics.reset(); report(); });

fetch('version.json').then(response => response.json()).then(value => diagnostics.identify(value)).catch(() => {});
try {
  knownArchive = localStorage.getItem(storageKey);
  if (knownArchive !== null) {
    installPopulation(parsePopulation(knownArchive), {save: false});
    announce('Population restaurée depuis la sauvegarde locale.');
  }
} catch (error) {
  recovery = true;
  byId('create-title').textContent = 'Remplacer la population';
  byId('replace-note').hidden = false;
  announce('Lecture de la sauvegarde impossible. ' + error.message, true);
}
