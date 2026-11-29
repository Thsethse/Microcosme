const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFile} = require('node:fs/promises');
const {createServer} = require('node:http');
const {join,resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {arch, cpus, release} = require('node:os');
const {chromium, webkit, devices} = require('playwright');

const starts = 9, moves = 24, navigation = 24, cycles = 6;
const current = '#editor-current [data-side="after"] svg';
const types = {html:'text/html', css:'text/css', js:'text/javascript', json:'application/json'};
const sample = values => {
  const sorted = [...values].sort((a,b) => a-b);
  const value = rank => +sorted[rank].toFixed(2);
  return {n:sorted.length, median:+((sorted[Math.floor((sorted.length-1)/2)] + sorted[Math.floor(sorted.length/2)]) / 2).toFixed(2),
    p10:value(Math.floor((sorted.length-1)*.10)), p90:value(Math.ceil((sorted.length-1)*.90))};
};

async function manifest(root) {
  const data = JSON.parse(await readFile(join(root,'version.json'),'utf8'));
  const files = [];
  for (const {path, sha256} of data.files) {
    const bytes = await readFile(join(root,path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256);
    files.push({path,bytes:bytes.length,sha256});
  }
  return {mission:data.mission,source:data.sourceCommit,files};
}

async function one(browser, url, order) {
  const context = await browser.newContext(devices['iPad Mini']);
  try {
    await context.addInitScript(() => {
      new MutationObserver(() => {
        if (document.querySelector('#atelier')?.dataset.startup === 'ready' &&
            !performance.getEntriesByName('atelier-prêt').length) performance.mark('atelier-prêt');
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['data-startup']});
    });
    const page = await context.newPage();
    await page.goto(url);
    await page.waitForFunction(() => performance.getEntriesByName('atelier-prêt').length === 1);
    assert.equal(await page.locator(current).count(),3);
    const startup = await page.evaluate(() => performance.getEntriesByName('atelier-prêt')[0].startTime);
    return order < cycles
      ? {startup, ...await page.evaluate(async ({current, moves, navigation}) => {
        const q = id => document.getElementById(id);
        const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
        const settle = async () => { await frame(); await frame(); };
        const stats = () => ({
          nodes:document.querySelectorAll('*').length,
          svgs:document.querySelectorAll('svg').length,
          studySVG:q('planche-corps').querySelectorAll('svg').length,
          assets:performance.getEntriesByType('resource').length
        });
        const resize = () => [...document.querySelectorAll(current)].map(svg => Math.round(svg.getBoundingClientRect().height));
        const initial = stats(), sizes = resize();
        if (initial.studySVG) throw new Error('La planche fermée contient déjà des SVG.');
        const input = q('skin-pigmentation');
        const slider = [], synchronousBatch = [], switches = [];
        const timedDOM = (id, action) => new Promise(resolve => {
          const target = q(id);
          const receiver = new MutationObserver(() => {
            receiver.disconnect();
            resolve(performance.now() - start);
          });
          receiver.observe(target,{childList:true,subtree:true});
          const start = performance.now();
          action();
        });
        for (let index = -3; index < moves; index++) {
          const work = timedDOM('editor-current', () => {
            input.value = index % 2 ? '37.1' : '81.8';
            input.dispatchEvent(new Event('input',{bubbles:true}));
          });
          const elapsed = await work;
          await settle();
          if (index >= 0) slider.push(elapsed);
        }
        for (let index = -3; index < moves; index++) {
          const background = q('background');
          background.value = index % 2 ? 'light' : 'dark';
          const start = performance.now();
          background.dispatchEvent(new Event('change',{bubbles:true}));
          const elapsed = performance.now() - start;
          if (index >= 0) synchronousBatch.push(elapsed);
        }
        for (let index = 0; index < navigation; index++) {
          const name = ['laboratoire','technique','creation'][index%3];
          const start = performance.now();
          q('open-' + name).click();
          await frame();
          if (q('espace-' + name).hidden) throw new Error('Espace masqué après navigation.');
          switches.push(performance.now()-start);
        }
        q('open-laboratoire').click();
        const study = q('planche-corps');
        const studyMs = await timedDOM('planche-corps', () => { study.open = true; });
        await settle();
        const opened = stats();
        if (!opened.studySVG) throw new Error('La planche ouverte est vide.');
        for (let index = 0; index < 12; index++) {
          study.open = false;
          await settle();
          await timedDOM('planche-corps', () => { study.open = true; });
          await settle();
        }
        const repeated = stats();
        study.open = false;
        q('open-creation').click();
        await settle();
        const closed = stats();
        return {sizes,slider,synchronousBatch,switches,studyMs,initial,opened,repeated,closed};
      }, {current,moves,navigation})}
      : {startup};
  } finally { await context.close(); }
}

async function measureRender(baseDirectory) {
  assert(baseDirectory,'BASELINE_SOURCE_DIR requis');
  const {combinedResident, representations} = await import('../../bio-yeux-01/tests/convergence-fixtures.mjs');
  const resident = combinedResident('adult-h',.37125);
  const current = await import('../../bio-yeux-01/resident.mjs');
  const baseline = await import(pathToFileURL(resolve(baseDirectory,'bio-yeux-01/resident.mjs')).href);
  const svg = ({renderResident}) => Object.keys(representations)
    .map(representation => renderResident(resident,{representation,instance:'mesure-convergence'}));
  const expected = svg(baseline);
  assert.deepEqual(svg(current),expected);
  const measurements = {lot04:[],lot05:[]};
  const engines = {lot04:baseline,lot05:current};
  for (let index=-5; index<30; index++) {
    const order = index%2 ? ['lot05','lot04'] : ['lot04','lot05'];
    for (const name of order) {
      const start = performance.now();
      const images = svg(engines[name]);
      const elapsed = performance.now()-start;
      assert.deepEqual(images,expected);
      if (index >= 0) measurements[name].push(elapsed);
    }
  }
  console.log(JSON.stringify({node:process.version, bytes:expected.map(svg=>Buffer.byteLength(svg)),
    summaries:Object.fromEntries(Object.entries(measurements).map(([name,values])=>[name,sample(values)]))}));
}

async function main() {
  const dirs = {'lot04':process.env.BASELINE_DIR, 'lot05':process.env.PREVIEW_DIR};
  assert(dirs.lot04 && dirs.lot05,'BASELINE_DIR et PREVIEW_DIR requis');
  const packages = Object.fromEntries(await Promise.all(Object.entries(dirs).map(async ([key,dir]) => [key,await manifest(dir)])));
  assert.equal(packages.lot04.mission,'BIO-EPURE-03-L04-R02');
  assert.equal(packages.lot05.mission,'BIO-EPURE-03-L05-R01');
  const server = createServer(async (request,response) => {
    const route = request.url.match(/^\/(lot04|lot05)\/(style\.css|index\.html|atelier-[\da-f]{16}\.js)?$/);
    if (!route) return response.writeHead(404).end();
    const file = route[2] ?? 'index.html';
    const bytes = await readFile(join(dirs[route[1]],file));
    response.writeHead(200,{'Content-Type':types[file.split('.').at(-1)],'Cache-Control':'no-store'}).end(bytes);
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  try {
    console.log(JSON.stringify({node:process.version,arch:arch(),kernel:release(),cpu:cpus()[0].model,profile:'iPad Mini',packages}));
    for (const engine of (process.env.BROWSER ?? 'chromium,webkit').split(',')) {
      const browser = await {chromium,webkit}[engine].launch();
      try {
        const measurements = {lot04:[],lot05:[]};
        for (let index=0;index<starts;index++) {
          const order = index%2 ? ['lot05','lot04'] : ['lot04','lot05'];
          for (const name of order) {
            const row = await one(browser,`http://127.0.0.1:${server.address().port}/${name}/`,index);
            measurements[name].push(row);
          }
        }
        const summaries = Object.fromEntries(Object.entries(measurements).map(([name,rows]) =>
          [name,{startup:sample(rows.map(row=>row.startup)), study:sample(rows.flatMap(row=>row.studyMs ?? [])),
            slider:sample(rows.flatMap(row=>row.slider ?? [])), synchronousBatch:sample(rows.flatMap(row=>row.synchronousBatch ?? [])),
            switches:sample(rows.flatMap(row=>row.switches ?? [])),
            dom:rows.filter(row=>row.initial).map(({sizes,initial,opened,repeated,closed})=>({sizes,initial,opened,repeated,closed}))}]));
        console.log(JSON.stringify({engine,version:browser.version(),summaries}));
      } finally { await browser.close(); }
    }
  } finally { server.close(); }
}

const run = process.argv.includes('--render-only') ? measureRender(process.env.BASELINE_SOURCE_DIR) : main();
run.catch(error => { console.error(error); process.exitCode=1; });
