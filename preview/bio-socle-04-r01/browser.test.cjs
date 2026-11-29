const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFile, writeFile} = require('node:fs/promises');
const {createServer} = require('node:http');
const {join} = require('node:path');
const {chromium, webkit, devices} = require('playwright');

const archiveKey = 'microcosme.bio-socle-04-r01.population';
const mime = {html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json'};
const asFile = text => ({name: 'population.json', mimeType: 'application/json', buffer: Buffer.from(text)});

async function touchNavigation(page, browserContext, engine) {
  const viewport = page.locator('#viewport');
  const transform = () => page.locator('#terrain').evaluate(node => node.style.transform);
  await viewport.scrollIntoViewIfNeeded();
  const box = await viewport.boundingBox();
  const x = Math.round(box.x + box.width / 2);
  const y = Math.round(box.y + box.height / 2);
  const initial = await transform();
  if (engine === 'chromium') {
    const cdp = await browserContext.newCDPSession(page);
    const send = (type, points) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: points});
    await send('touchStart', [{x: x - 35, y, id: 1}, {x: x + 35, y, id: 2}]);
    await send('touchMove', [{x: x - 90, y, id: 1}, {x: x + 90, y, id: 2}]);
    await send('touchEnd', []);
    const zoomed = await transform();
    assert.notEqual(zoomed, initial);
    await send('touchStart', [{x, y, id: 3}]);
    const frame = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
    for (const delta of [10, 25, 50]) {
      await send('touchMove', [{x: x + delta, y: y + delta / 3, id: 3}]);
      await frame();
    }
    await send('touchEnd', []);
    assert.notEqual(await transform(), zoomed);
    await cdp.detach();
  } else {
    const states = await viewport.evaluate(async (element, {x, y}) => {
      const run = (type, id, clientX, clientY) => element.dispatchEvent(new PointerEvent(type, {
        pointerId: id, clientX, clientY, pointerType: 'touch', button: 0, bubbles: true
      }));
      const transform = () => element.firstElementChild.style.transform;
      run('pointerdown', 1, x - 35, y);
      run('pointerdown', 2, x + 35, y);
      run('pointermove', 1, x - 90, y);
      run('pointermove', 2, x + 90, y);
      run('pointerup', 1, x - 90, y);
      run('pointerup', 2, x + 90, y);
      const zoomed = transform();
      run('pointerdown', 3, x, y);
      for (const delta of [10, 25, 50]) {
        run('pointermove', 3, x + delta, y + delta / 3);
        await new Promise(resolve => requestAnimationFrame(resolve));
      }
      run('pointerup', 3, x + 50, y + 50 / 3);
      return {zoomed, panned: transform()};
    }, {x, y});
    assert.notEqual(states.zoomed, initial);
    assert.notEqual(states.panned, states.zoomed);
  }
  await page.getByRole('button', {name: 'Vue globale'}).click();
  await page.waitForFunction(initial => document.querySelector('#terrain').style.transform === initial, initial, {timeout: 2500});
}

async function validateSvg(page, resident) {
  const {skinColour} = await import('../../bio-yeux-01/skin-colour.mjs');
  const {pigmentation, tonality} = resident.biology.skin;
  await page.evaluate(({skin, body}) => {
    const allIds = new Set();
    const isTrue = (condition, message) => { if (!condition) throw new Error(message); };
    for (const svg of document.querySelectorAll('.pawn svg, .view svg')) {
      const xml = new DOMParser().parseFromString(new XMLSerializer().serializeToString(svg), 'image/svg+xml');
      isTrue(!xml.querySelector('parsererror') && xml.documentElement.localName === 'svg', 'SVG normalisé invalide');
      const localIds = new Set();
      for (const node of svg.querySelectorAll('[id]')) {
        isTrue(!allIds.has(node.id), 'Identifiant SVG partagé');
        localIds.add(node.id);
        allIds.add(node.id);
      }
      for (const [, id] of svg.outerHTML.matchAll(/url\(#([^)]+)\)/g)) {
        isTrue(localIds.has(id), 'Référence hors instance');
      }
      if (!svg.closest('.view')) continue;
      isTrue(svg.querySelector('[fill="' + skin + '"]'), 'Peau absente ou différente');
      isTrue(svg.querySelectorAll('[data-pupil-shape=circle]').length === 2, 'Deux pupilles circulaires requises');
    }
    isTrue(document.querySelector('#pawn [data-adult-body="' + body + '"]'), 'Base anatomique du pion incorrecte');
  }, {skin: skinColour(pigmentation, tonality).hex, body: resident.biology.body});
}

async function run(browserType, url) {
  const engine = browserType.name();
  const browser = await browserType.launch();
  const options = {...devices['iPad Mini landscape'], viewport: {width: 1024, height: 768}};
  const context = await browser.newContext(options);
  await context.addInitScript(() => localStorage.setItem('jeu-existant', 'intact'));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const click = selector => page.locator(selector).tap();
  const read = () => page.evaluate(key => localStorage.getItem(key), archiveKey);
  const snapshot = async () => JSON.parse(await read());
  const countSVG = () => page.locator('#terrain .pawn svg').count();
  const diagnostics = async () => {
    if (!await page.locator('#diagnostics').getAttribute('open').then(value => value !== null)) {
      await page.locator('#diagnostics summary').click();
    }
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.locator('#refresh').evaluate(button => button.click());
    return page.locator('#report').inputValue();
  };
  const counters = async () => (await diagnostics()).match(/Calculs de rendu · [^\n]*/)[0];
  try {
    await page.goto(url);
    await click('#create button[type=submit]');
    assert.equal(await countSVG(), 12);
    assert.equal(await page.locator('.view svg').count(), 0);
    assert.match(await counters(), /pawn 12 · portrait 0 · thumbnail 0/);
    const initial = await snapshot();
    assert.equal(initial.residents.length, 12);
    await touchNavigation(page, context, engine);
    assert.match(await counters(), /pawn 12 · portrait 0 · thumbnail 0/);

    await click('.pawn:nth-child(1)');
    await click('.pawn:nth-child(2)');
    assert.equal(await page.locator('#individual-title').textContent(), 'Adulte 2');
    const sideBySide = await page.locator('aside').evaluate(node => {
      const scene = document.querySelector('.scene-panel').getBoundingClientRect();
      const card = node.getBoundingClientRect();
      return card.left >= scene.right && card.top === scene.top;
    });
    assert(sideBySide, 'La fiche doit être latérale à 1024 px');
    await validateSvg(page, initial.residents[1].resident);
    await click('.pawn:nth-child(1)');
    assert.match(await diagnostics(), /12 adultes chaud/);

    const beforePreview = await read();
    await click('[data-section=transform]');
    await page.locator('#volume').fill('90');
    await click('#preview');
    await click('#cancel');
    assert.equal(await read(), beforePreview);
    await click('[data-section=history]');
    assert.equal(await page.locator('#history-list li').count(), 1);
    await click('[data-section=transform]');

    await page.evaluate(key => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === key) throw new DOMException('Quota témoin', 'QuotaExceededError');
        return original.call(this, name, value);
      };
      window.restoreSave = () => { Storage.prototype.setItem = original; };
    }, archiveKey);
    await click('#preview');
    await click('#apply');
    assert.equal(await read(), beforePreview);
    assert.match(await page.locator('#intervention-status').textContent(), /Échec de la sauvegarde locale/);
    await page.evaluate(() => window.restoreSave());
    await page.locator('.pawn:nth-child(2) svg').evaluate(svg => { window.untouchedPawn = svg; });
    const beforeApplyCount = await counters();
    await click('#apply');
    assert.equal(await counters(), beforeApplyCount, 'L’application doit réutiliser l’aperçu');
    assert(await page.locator('.pawn:nth-child(2) svg').evaluate(svg => svg === window.untouchedPawn));
    assert.equal((await snapshot()).residents[0].resident.physical.abdominals.volume, 90);

    await page.locator('#intervention').selectOption('T2');
    const previousStyle = await page.locator('#hairstyle').inputValue();
    const choice = await page.locator('#hairstyle option').evaluateAll((options, previous) =>
      options.find(option => option.value.split(':')[0] !== previous.split(':')[0]).value, previousStyle);
    await page.locator('#hairstyle').selectOption(choice);
    await click('#preview');
    await click('#apply');
    const hairstyle = (await snapshot()).residents[0].resident.voluntary.hairstyle;
    assert.equal(hairstyle.style + ':' + hairstyle.arrangement, choice);
    assert.equal((await snapshot()).residents[0].resident.biology.naturalHairColor, initial.residents[0].resident.biology.naturalHairColor);

    await page.locator('#intervention').selectOption('T3');
    await click('#preview');
    for (const id of ['portrait', 'pawn', 'thumbnail']) assert.equal(await page.locator('#' + id + ' [data-scar-id=s1]').count(), 1);
    await click('#apply');
    assert.equal(await page.locator('.pawn:nth-child(1) [data-scar-id=s1]').count(), 1);
    const transformed = await snapshot();
    await click('[data-section=history]');
    assert.deepEqual(await page.locator('#history-list li strong').allTextContents(),
      ['Création', 'T1 · Musculature', 'T2 · Coiffure', 'T3 · Cicatrice']);
    assert.match(await page.locator('#history-list').textContent(), /Intervention expérimentale du joueur/);

    await click('#expand');
    const expanded = await snapshot();
    assert.equal(await countSVG(), 30);
    assert.deepEqual(expanded.residents.slice(0, 12), transformed.residents);
    await validateSvg(page, expanded.residents[0].resident);
    await touchNavigation(page, context, engine);
    const beforeSweep = await counters();
    for (let index = 2; index <= 22; index++) await click('.pawn:nth-child(' + index + ')');
    assert.notEqual(await counters(), beforeSweep);
    const health = await diagnostics();
    const bounds = health.match(/Cache · (\d+)\/(\d+) dessins · (\d+)\/(\d+) octets SVG UTF-8 · (\d+) réutilisations · (\d+) défauts · (\d+) évictions/);
    assert(bounds);
    assert(+bounds[1] <= +bounds[2] && +bounds[3] <= +bounds[4]);
    assert(+bounds[5] > 0 && +bounds[7] > 0);
    assert.match(health, /30 adultes froid/);
    assert.match(health, /Navigation, intervalle entre images échantillonnées · n=/);

    const downloadEvent = page.waitForEvent('download');
    await click('#export');
    const download = await downloadEvent;
    assert.equal(download.suggestedFilename(), 'microcosme-population-r01.json');
    const downloadText = await readFile(await download.path(), 'utf8');
    assert.deepEqual(JSON.parse(downloadText), expanded);
    await page.reload();
    assert.equal(await countSVG(), 30);
    assert.deepEqual(await snapshot(), expanded);
    assert.equal(await page.evaluate(() => localStorage.getItem('jeu-existant')), 'intact');

    const cold = await browser.newContext(options);
    try {
      const fresh = await cold.newPage();
      await fresh.goto(url);
      assert.equal(await fresh.locator('#terrain .pawn').count(), 0);
      await fresh.locator('#file').setInputFiles(asFile(downloadText));
      await fresh.locator('#terrain .pawn').nth(29).waitFor();
      assert.deepEqual(await fresh.evaluate(key => JSON.parse(localStorage.getItem(key)), archiveKey), expanded);
      await fresh.locator('.pawn:nth-child(1)').tap();
      assert.equal(await fresh.locator('#portrait [data-scar-id=s1]').count(), 1);
      const duplicate = JSON.parse(downloadText);
      duplicate.residents[1].resident.identity.id = duplicate.residents[0].resident.identity.id;
      for (const invalid of ['{', JSON.stringify(duplicate), downloadText.replace('"version": 1', '"version": 27')]) {
        await fresh.evaluate(() => { document.querySelector('#status').textContent = ''; });
        await fresh.locator('#file').setInputFiles(asFile(invalid));
        await fresh.waitForFunction(() => document.querySelector('#status').textContent.includes('Import refusé'));
        assert.deepEqual(await fresh.evaluate(key => JSON.parse(localStorage.getItem(key)), archiveKey), expanded);
      }
    } finally {
      await cold.close();
    }
    await click('#new');
    assert.equal(await page.locator('#create-title').textContent(), 'Remplacer la population');
    await click('#close-create');
    assert.deepEqual(await snapshot(), expanded);
    assert.deepEqual(errors, []);
    return {version: browser.version(), V03: engine === 'chromium' ? 'Touch CDP + tap' : 'PointerEvent synthétiques + tap',
      V04: 'SVG/XML et références', V07: 'Calque s1 dans les trois vues et sur la scène', V08: 'Annulation, historique et restauration',
      V10: 'Export, rechargement et import en contexte neuf', V11: 'Trois refus atomiques et quota simulé',
      V12: 'Bornes, montage différé, réutilisation, invalidation ciblée', diagnostic: health};
  } finally {
    await browser.close();
  }
}

async function main() {
  const directory = process.env.PREVIEW_DIR;
  if (!directory) throw new Error('Indiquez PREVIEW_DIR.');
  const manifest = JSON.parse(await readFile(join(directory, 'version.json'), 'utf8'));
  assert.equal(manifest.mission, 'BIO-SOCLE-04-R01');
  const content = new Map([['version.json', Buffer.from(JSON.stringify(manifest))]]);
  for (const {path, sha256} of manifest.files) {
    const body = await readFile(join(directory, path));
    assert.equal(createHash('sha256').update(body).digest('hex'), sha256);
    content.set(path, body);
  }
  const server = createServer((request, response) => {
    const name = request.url === '/' ? 'index.html' : request.url.slice(1);
    if (!content.has(name)) return response.writeHead(404).end();
    response.writeHead(200, {'Content-Type': mime[name.split('.').at(-1)]}).end(content.get(name));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const result = {source: manifest.sourceCommit};
    for (const browser of [chromium, webkit]) {
      if (process.env.TEST_ENGINE && browser.name() !== process.env.TEST_ENGINE) continue;
      result[browser.name()] = await run(browser, 'http://127.0.0.1:' + server.address().port + '/');
    }
    const output = JSON.stringify(result, null, 2) + '\n';
    if (process.env.RESULT_FILE) await writeFile(process.env.RESULT_FILE, output);
    process.stdout.write(output);
  } finally { await new Promise(resolve => server.close(resolve)); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
