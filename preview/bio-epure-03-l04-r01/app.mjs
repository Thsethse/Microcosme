import {historical, references, skinColour, standardTones} from './colour.mjs';
import {picture, views} from './projection.mjs';
import {closeViews, morphologies, sceneFor} from './scenes.mjs';

const q = id => document.getElementById(id);
const form = Object.fromEntries(['pigment', 'tone', 'body', 'morph', 'scale', 'background'].map(id => [id, q(id)]));
const number = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 1});
const sample = {pigmentation: historical.position, tonality: 50};
const boards = [...document.querySelectorAll('[data-board]')];
const anchor = {pigmentation: historical.position, tonality: 50};
let board = 'palette', cosmetics = true, maturity = 34, legacy = false;
let serial = 0, observer, paintFrame, detailTimer;

function chip(hex) {
  return `<span class="chip" style="background:${hex}" aria-hidden="true"></span>`;
}

function selectOptions(element, pairs) {
  for (const [value, text] of pairs) element.add(new Option(text, value));
}

selectOptions(form.morph, Object.entries(morphologies).map(([key, value]) => [key, value.label]));
selectOptions(form.scale, views);
form.scale.value = 'mini';

q('swatches').innerHTML = references.map(({id, name, hex}) => `<button type="button" data-reference="${id}"
  title="${name} · ${hex}" aria-label="${id} ${name}" aria-pressed="false">${chip(hex)}${id} ${name}</button>`).join('');

function currentScene(local = true) {
  return sceneFor(form.body.value, form.morph.value, {local, cosmetics, maturity, style: local ? 'p5-071' : 'shaved'});
}

function drawLive() {
  const reference = references.find(item => item.position === sample.pigmentation);
  form.pigment.value = sample.pigmentation;
  form.tone.value = sample.tonality;
  q('pigment-value').textContent = number.format(sample.pigmentation) + ' %';
  q('tone-value').textContent = number.format(sample.tonality) + ' %';
  form.pigment.setAttribute('aria-valuetext', q('pigment-value').textContent + (reference ? ' · ' + reference.name : ''));
  const {hex} = skinColour(sample.pigmentation, sample.tonality);
  q('current-colour').innerHTML = chip(hex) + ' <code>' + hex + '</code>' + (reference && sample.tonality === 50 ? '<br>' + reference.name : '');
  q('live-svg').innerHTML = picture(currentScene(board === 'details'), 'mini', 'live', sample);
  for (const button of q('swatches').children) button.setAttribute('aria-pressed', String(button.dataset.reference === reference?.id && sample.tonality === 50));
}

function card(drawing, label, size, data = '') {
  return `<figure ${data}><div class="render ${size}">${drawing}</div><figcaption>${label}</figcaption></figure>`;
}

function lazyDrawing(jobs, scene, scale, pigment) {
  const key = String(++serial);
  jobs.set(key, () => picture(scene, scale, 'board-' + key, pigment));
  return `<span data-drawing="${key}" aria-label="Rendu à l’approche"></span>`;
}

function gallery() {
  const jobs = new Map();
  const scale = form.scale.value;
  const fixed = ['adult-h', 'adult-f'].map(body => sceneFor(body, 'neutral', {local: false, style: 'shaved'}));
  const html = references.map(({id, name, hex, position}) => {
    const cards = fixed.map((scene, i) => card(
      lazyDrawing(jobs, scene, scale, {pigmentation: position, tonality: 50}), i === 0 ? 'H' : 'F', scale));
    return `<article class="sample" data-row="${id}"><h3>${chip(hex)} ${id} ${name}</h3><code>${hex}</code>
      <div class="compare">${cards.join('')}</div></article>`;
  }).join('');
  q('board').innerHTML = '<h2>Douze références sur H et F</h2><p>Visage neutre et tonalité 50 % dans chaque paire.</p><div class="board-grid">' + html + '</div>';
  watchDrawings(jobs);
}

function toneBoard() {
  const jobs = new Map();
  const scene = currentScene(false), scale = form.scale.value;
  const labels = ['Rosée', '', 'Naturelle', '', 'Dorée'];
  const cols = '<span>Référence</span>' + standardTones.map((tone, i) =>
    `<strong>${tone} % ${labels[i]}</strong>`).join('');
  const rows = references.map(({id, name, position, hex}) =>
    `<strong data-row="${id}">${chip(hex)} ${id} ${name}</strong>` +
    standardTones.map(tonality => {
      const pigment = {pigmentation: position, tonality};
      return card(lazyDrawing(jobs, scene, scale, pigment),
        '<code>' + skinColour(position, tonality).hex + '</code>', scale, `data-tone="${tonality}"`);
    }).join('')).join('');
  q('board').innerHTML = `<h2>Douze références, cinq tonalités</h2><p>Même base et même morphologie sur la planche.</p>
    <div class="matrix-scroll" tabindex="0" aria-label="Comparaison par rangée et par tonalité"><div class="matrix">${cols + rows}</div></div>`;
  watchDrawings(jobs);
}

function watchDrawings(jobs) {
  const watcher = new IntersectionObserver(entries => {
    for (const {isIntersecting, target} of entries) {
      if (!isIntersecting) continue;
      const placeholder = target.querySelector('[data-drawing]');
      if (!placeholder) continue;
      const key = placeholder.dataset.drawing;
      placeholder.replaceWith(document.createRange().createContextualFragment(jobs.get(key)()));
      jobs.delete(key);
      watcher.unobserve(target);
    }
  }, {rootMargin: '160px'});
  observer = watcher;
  for (const placeholder of q('board').querySelectorAll('[data-drawing]')) {
    observer.observe(placeholder.parentElement);
  }
}

function drawDetails() {
  const scene = currentScene();
  q('triptych').innerHTML = views.map(([view, label]) =>
    card(picture(scene, view, 'current-' + view, sample), label, view)).join('');
  q('zooms').innerHTML = closeViews(scene).map(([view, label, frame], index) =>
    card(picture(scene, view, 'close-' + index, sample, frame), label, 'close')).join('');
}

function detailBoard() {
  q('board').innerHTML = `<h2>Anatomie et détails locaux</h2>
    <div class="panel-controls">
      <label><input id="cosmetics" type="checkbox">Maquillage</label>
      <label>Maturation des cicatrices <select id="maturity">
        <option value="0">Récente</option><option value="34">Intermédiaire</option>
        <option value="72">Ancienne</option><option value="100">Très ancienne</option>
      </select></label>
    </div>
    <div id="triptych" class="triptych"></div><div id="zooms" class="zoom-grid"></div>`;
  q('cosmetics').checked = cosmetics;
  q('maturity').value = maturity;
  q('cosmetics').addEventListener('change', event => { cosmetics = event.target.checked; drawLive(); drawDetails(); });
  q('maturity').addEventListener('change', event => { maturity = Number(event.target.value); drawLive(); drawDetails(); });
  drawDetails();
}

function historicalBoard() {
  const scene = sceneFor(form.body.value, form.morph.value, {cosmetics, maturity, legacy});
  let identity = 0;
  const figures = views.map(([view, label]) => {
    const previous = picture(scene, view, 'earlier-' + view);
    const current = picture(scene, view, 'later-' + view, anchor);
    if (previous === picture(scene, view, 'earlier-' + view, anchor)) identity++;
    return card(previous, 'Historique · ' + label, view, `data-history="old" data-view="${view}"`) +
      card(current, 'Étude à 04 / 50 · ' + label, view, `data-history="new" data-view="${view}"`);
  }).join('');
  q('board').innerHTML = `<h2>Historique et étude à 04 / 50</h2>
    <div class="panel-controls"><label><input id="legacy-face" type="checkbox">Formes historiques des yeux, sourcils, nez et bouche</label>
    <span id="identity" role="status">${identity === views.length ? 'SVG identiques aux trois échelles.' : 'Écart détecté dans les SVG.'}</span></div>
    <div class="compare">${figures}</div>`;
  q('legacy-face').checked = legacy;
  q('legacy-face').addEventListener('change', event => {
    legacy = event.target.checked;
    historicalBoard();
    q('legacy-face').focus({preventScroll: true});
  });
}

function drawBoard() {
  clearTimeout(detailTimer);
  observer?.disconnect();
  for (const button of boards) button.setAttribute('aria-pressed', String(button.dataset.board === board));
  ({palette: gallery, tones: toneBoard, details: detailBoard, historical: historicalBoard})[board]();
  drawLive();
}

function updateColour() {
  cancelAnimationFrame(paintFrame);
  paintFrame = requestAnimationFrame(drawLive);
  if (board === 'details') {
    clearTimeout(detailTimer);
    detailTimer = setTimeout(drawDetails, 100);
  }
}

q('swatches').addEventListener('click', event => {
  const button = event.target.closest('[data-reference]');
  if (!button) return;
  sample.pigmentation = references.find(item => item.id === button.dataset.reference).position;
  sample.tonality = 50;
  updateColour();
});
form.pigment.addEventListener('input', () => {
  sample.pigmentation = Math.round(form.pigment.valueAsNumber * 10) / 10;
  updateColour();
});
form.pigment.addEventListener('keydown', event => {
  const direction = {ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1}[event.key];
  if (!direction) return;
  event.preventDefault();
  const index = direction > 0 ? Math.floor(sample.pigmentation * 10 + 1e-9) : Math.ceil(sample.pigmentation * 10 - 1e-9);
  sample.pigmentation = Math.max(0, Math.min(1000, index + direction)) / 10;
  updateColour();
});
form.tone.addEventListener('input', () => {
  sample.tonality = form.tone.valueAsNumber;
  updateColour();
});
q('reset-tone').addEventListener('click', () => { sample.tonality = 50; updateColour(); });
for (const button of boards) button.addEventListener('click', () => { board = button.dataset.board; drawBoard(); });
for (const select of [form.body, form.morph, form.scale]) select.addEventListener('change', drawBoard);
form.background.addEventListener('change', () => { document.querySelector('main').dataset.background = form.background.value; });

drawBoard();
