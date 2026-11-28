import {references, skinColour} from './skin-colour.mjs';

const percent = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 1});
const arrows = new Map([['ArrowUp', 1], ['ArrowRight', 1], ['ArrowDown', -1], ['ArrowLeft', -1]]);

export function mountSkinEditor(panel, value, change) {
  panel.innerHTML = `<h2>Pigmentation de la peau</h2>
    <div class="card skin-editor">
      <div class="skin-swatches" role="group" aria-label="Références de pigmentation"></div>
      <label class="slider"><span>Pigmentation <output id="skin-pigmentation-value" for="skin-pigmentation"></output></span>
        <input type="range" id="skin-pigmentation" min="0" max="100" step="any" aria-label="Pigmentation">
      </label>
      <label class="slider"><span>Tonalité <output id="skin-tonality-value" for="skin-tonality"></output></span>
        <input type="range" id="skin-tonality" min="0" max="100" step="any" aria-label="Tonalité" aria-describedby="skin-tonality-labels">
      </label>
      <div class="skin-tones" id="skin-tonality-labels"><span>0 % · Rosée</span><span>50 % · Naturelle</span><span>100 % · Dorée</span></div>
      <div class="skin-actions">
        <button type="button" id="skin-reset-tone">Rétablir la tonalité naturelle</button>
        <output id="skin-colour" aria-label="Teinte actuelle"><span class="skin-chip" aria-hidden="true"></span> <code></code></output>
      </div>
    </div>`;
  const q = id => panel.querySelector('#' + id);
  const buttons = panel.querySelector('.skin-swatches');
  buttons.innerHTML = references.map(({id, name, hex}) =>
    `<button type="button" data-skin-reference="${id}" aria-pressed="false" title="${hex}">
      <span class="skin-chip" style="background:${hex}" aria-hidden="true"></span><span>${name}</span>
    </button>`).join('');

  function refresh() {
    const {pigmentation, tonality} = value();
    const reference = references.find(item => item.position === pigmentation);
    for (const [key, number] of [['pigmentation', pigmentation], ['tonality', tonality]]) {
      const slider = q('skin-' + key);
      const shown = percent.format(number) + ' %';
      slider.value = number;
      q('skin-' + key + '-value').textContent = shown;
      slider.setAttribute('aria-valuetext', shown + (reference && key === 'pigmentation' ? ' · ' + reference.name : ''));
    }
    for (const button of buttons.children) {
      button.setAttribute('aria-pressed', String(reference?.id === button.dataset.skinReference && tonality === 50));
    }
    const {hex} = skinColour(pigmentation, tonality);
    q('skin-colour').querySelector('.skin-chip').style.background = hex;
    q('skin-colour').querySelector('code').textContent = hex;
  }

  buttons.addEventListener('click', event => {
    const button = event.target.closest('[data-skin-reference]');
    if (!button) return;
    const reference = references.find(item => item.id === button.dataset.skinReference);
    change({pigmentation: reference.position, tonality: 50});
  });
  q('skin-reset-tone').addEventListener('click', () => change({...value(), tonality: 50}));
  for (const [key, precision] of [['pigmentation', 10], ['tonality', 1]]) {
    const input = q('skin-' + key);
    const edit = coordinate => change({...value(), [key]: Math.max(0, Math.min(100 * precision, coordinate)) / precision});
    input.addEventListener('input', () => edit(Math.round(input.valueAsNumber * precision)));
    input.addEventListener('keydown', event => {
      const direction = arrows.get(event.key);
      if (!direction) return;
      event.preventDefault();
      const current = value()[key] * precision;
      const stop = direction > 0 ? Math.floor(current + 1e-9) : Math.ceil(current - 1e-9);
      edit(stop + direction * (event.shiftKey ? 10 : 1));
    });
  }

  return {refresh};
}
