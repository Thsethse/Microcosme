const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFile} = require('node:fs/promises');
const {createServer} = require('node:http');
const {join} = require('node:path');
const {chromium, webkit, devices} = require('playwright');

const prefix = '/Microcosme/preview/bio-epure-03-l04-r01/';
const types = {html: 'text/html', css: 'text/css', json: 'application/json', js: 'text/javascript'};
const assets = /^(index\.html|style\.css|version\.json|pigment-[\da-f]{16}\.js)$/;

async function manifest(context, url) {
  const response = await context.request.get(new URL('version.json', url).href);
  assert.equal(response.status(), 200);
  const data = await response.json();
  assert.equal(data.mission, 'BIO-EPURE-03-L04-R01');
  assert.match(data.sourceCommit, /^[a-f\d]{40}$/);
  if (process.env.PREVIEW_SOURCE) assert.equal(data.sourceCommit, process.env.PREVIEW_SOURCE);
  assert.match(data.startup, /^pigment-[\da-f]{16}\.js$/);
  assert.deepEqual(Object.keys(data.files).sort(), ['index.html', 'style.css', data.startup].sort());
  for (const [file, digest] of Object.entries(data.files)) {
    const resource = await context.request.get(new URL(file, url).href);
    assert.equal(resource.status(), 200, file);
    assert.equal(createHash('sha256').update(await resource.body()).digest('hex'), digest, file);
  }
  return data;
}

async function equalsHistorical(page) {
  assert.match(await page.locator('#identity').textContent(), /identiques/);
  for (const view of ['head', 'tile', 'mini']) {
    const get = (version, id) => page.locator(`[data-history="${version}"][data-view="${view}"] svg`)
      .evaluate((element, id) => element.outerHTML.replaceAll(id, 'shared'), id);
    assert.equal(await get('old', 'earlier-' + view), await get('new', 'later-' + view));
  }
}

async function assertColour(page, hex) {
  await page.waitForFunction(hex => document.querySelector('#current-colour code')?.textContent === hex, hex);
}

async function run(engine, url) {
  const browser = await engine.launch();
  try {
    const context = await browser.newContext(devices['iPad Mini']);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => errors.push(request.url() + ' ' + request.failure().errorText));
    const info = await manifest(context, url);
    assert.equal((await page.goto(url)).status(), 200);
    await assertColour(page, '#dbbf88');
    const q = id => page.locator('#' + id);
    const board = name => page.locator(`[data-board="${name}"]`).tap();
    const choose = id => page.locator(`[data-reference="${id}"]`).tap();
    const range = (id, value) => q(id).evaluate((element, value) => {
      element.value = value;
      element.dispatchEvent(new Event('input', {bubbles: true}));
    }, value);
    const pigment = q('pigment'), tone = q('tone');
    assert(Math.abs(Number(await pigment.inputValue()) - 300 / 11) < 1e-12);
    assert.equal(await q('swatches').locator('button').count(), 12);
    assert.equal(await q('board').locator('article').count(), 12);
    assert.equal(await q('board').locator('figure').count(), 24);
    assert(await q('board').locator('[data-drawing]').count() > 0);
    const last = q('board').locator('article').last();
    await last.scrollIntoViewIfNeeded();
    await last.locator('svg').last().waitFor();

    await choose('01');
    await assertColour(page, '#f5e1d3');
    await tone.press('End');
    await page.waitForFunction(() => document.getElementById('tone-value').textContent === '100 %');
    await range('pigment', 37.645);
    await page.waitForFunction(() => document.getElementById('pigment-value').textContent === '37,6 %');
    assert.equal(Number(await tone.inputValue()), 100);
    await pigment.press('ArrowRight');
    await page.waitForFunction(() => document.getElementById('pigment-value').textContent === '37,7 %');
    await q('reset-tone').tap();
    await page.waitForFunction(() => document.getElementById('tone-value').textContent === '50 %');
    assert.equal(Number(await pigment.inputValue()), 37.7);
    assert.equal(Number(await tone.inputValue()), 50);
    await tone.press('Home');
    await choose('04');
    await assertColour(page, '#dbbf88');
    assert.equal(Number(await tone.inputValue()), 50);
    assert(Math.abs(Number(await pigment.inputValue()) - 300 / 11) < 1e-12);
    for (const id of ['02', '12', '04']) {
      await choose(id);
      await page.waitForFunction(id => document.querySelector(`[data-reference="${id}"]`).getAttribute('aria-pressed') === 'true', id);
    }

    await board('tones');
    assert.equal(await q('board').locator('figure').count(), 60);
    for (const level of [0, 25, 50, 75, 100]) assert.equal(await q('board').locator(`[data-tone="${level}"]`).count(), 12);
    assert(await q('board').locator('[data-drawing]').count() > 0);
    const finalTone = q('board').locator('[data-tone="100"]').last();
    await finalTone.scrollIntoViewIfNeeded();
    await finalTone.locator('svg').waitFor();

    await board('details');
    for (const [size, height] of [['head', 300], ['tile', 178], ['mini', 70]]) {
      assert.equal(Math.round((await q('triptych').locator('.' + size).boundingBox()).height), height);
    }
    assert.equal((await q('triptych').locator('.mini svg').boundingBox()).width, 70);
    assert.equal(await q('zooms').locator('svg').count(), 4);
    assert(await q('zooms').locator('[data-bio-makeup]').count() > 0);
    await q('cosmetics').uncheck();
    assert.equal(await q('zooms').locator('[data-bio-makeup]').count(), 0);
    const scars = q('zooms').locator('[data-scar-id="s1"]').first();
    const previous = await scars.evaluate(group => group.outerHTML);
    await q('maturity').selectOption('100');
    assert.notEqual(await scars.evaluate(group => group.outerHTML), previous);
    await q('body').selectOption('adult-f');
    await q('morph').selectOption('max');
    await q('background').selectOption('dark');
    assert.equal(await q('triptych').locator('.head').evaluate(node => getComputedStyle(node).backgroundColor), 'rgb(71, 76, 85)');
    assert(await q('triptych').locator('.tile [data-adult-body=adult-f]').count() > 0);

    await board('historical');
    await equalsHistorical(page);
    await q('legacy-face').check();
    await equalsHistorical(page);
    await q('body').selectOption('adult-h');
    await q('morph').selectOption('min');
    await equalsHistorical(page);
    for (const viewport of [{width: 1024, height: 768}, {width: 390, height: 844}]) {
      await page.setViewportSize(viewport);
      await board('tones');
      const width = await page.evaluate(() => ({
        client: document.documentElement.clientWidth, content: document.documentElement.scrollWidth,
        viewport: window.innerWidth
      }));
      assert.deepEqual(width, {client: viewport.width, content: viewport.width, viewport: viewport.width});
      if (viewport.width === 390) {
        assert(await page.locator('.matrix-scroll').evaluate(node => node.scrollWidth > node.clientWidth));
      }
      assert((await q('reset-tone').boundingBox()).height >= 44);
    }
    assert.deepEqual(errors, []);
    return {engine: engine.name(), version: browser.version(), source: info.sourceCommit,
      swatches: 12, pairs: 12, toneCells: 60, zooms: 4, exactSVG: 9, checksums: 3};
  } finally {
    await browser.close();
  }
}

async function main() {
  const {PREVIEW_DIR, PREVIEW_URL, BROWSER} = process.env;
  if (!PREVIEW_DIR && !PREVIEW_URL) throw new Error('Indiquez PREVIEW_DIR ou PREVIEW_URL.');
  const server = createServer(async (request, response) => {
    if (!request.url.startsWith(prefix)) return response.writeHead(404).end();
    const file = request.url.slice(prefix.length) || 'index.html';
    if (!assets.test(file)) return response.writeHead(404).end();
    try {
      response.writeHead(200, {'Content-Type': types[file.split('.').at(-1)]}).end(await readFile(join(PREVIEW_DIR, file)));
    } catch {
      response.writeHead(404).end();
    }
  });
  if (!PREVIEW_URL) await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = PREVIEW_URL ?? `http://127.0.0.1:${server.address().port}${prefix}`;
  try {
    const engines = {chromium, webkit};
    for (const name of (BROWSER ?? 'chromium,webkit').split(',')) console.log(JSON.stringify(await run(engines[name], url)));
  } finally {
    if (server.listening) server.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
