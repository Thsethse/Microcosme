const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFile} = require('node:fs/promises');
const {createServer} = require('node:http');
const {join} = require('node:path');
const {performance} = require('node:perf_hooks');
const {chromium,webkit,devices} = require('playwright');

const representations=['portrait','pawn','thumbnail'];
const pctl=(values,p)=>values.slice().sort((a,b)=>a-b)[Math.ceil(values.length*p)-1];

function summary(values) {
  return {min:Math.min(...values),median:pctl(values,.5),p95:pctl(values,.95),max:Math.max(...values)};
}

async function renders(context) {
  const {generateAdult}=await import('../../bio-yeux-01/adult-generator.mjs');
  const {renderResident,serializeResident,skinRenderVersion}=await import('../../bio-yeux-01/resident.mjs');
  const {skinColour}=await import('../../bio-yeux-01/skin-colour.mjs');
  const page=await context.newPage();
  try {
    const metrics=Object.fromEntries(representations.map(key=>[key,[]]));
    const buffers=Object.fromEntries(representations.map(key=>[key,[]]));
    const witnesses=[];
    for(let i=0;i<100;i++) {
      const suffix=String(i).padStart(3,'0');
      const seed='BS03/R01/render/'+suffix;
      const {resident}=generateAdult({id:'render-'+suffix,seed});
      const saved=serializeResident(resident);
      const {pigmentation,tonality}=resident.biology.skin;
      const expectedSkin=skinColour(pigmentation,tonality).hex;
      const started=performance.now();
      const views=representations.map(representation=>{
        const t=performance.now();
        const svg=renderResident(resident,{representation,instance:'render-'+i+'-'+representation,renderVersion:skinRenderVersion});
        metrics[representation].push(performance.now()-t);
        buffers[representation].push(Buffer.byteLength(svg));
        assert.doesNotMatch(svg,/\b(?:NaN|Infinity)\b/);
        assert(svg.includes('fill="'+expectedSkin+'"'),representation+' '+seed);
        return svg;
      });
      if (i===0) witnesses.push({seed,firstThreeMillis:performance.now()-started});
      assert.equal(serializeResident(resident),saved);
      const body=resident.biology.body;
      await page.evaluate(({views,body,seed})=>{
        const require=(condition,message)=>{if(!condition) throw new Error(seed+' · '+message);};
        const allIds=new Set();
        for(const [index,markup] of views.entries()) {
          const host=document.createElement('template');
          host.innerHTML=markup;
          const fragment=host.content.firstElementChild;
          require(fragment?.namespaceURI==='http://www.w3.org/2000/svg','Fragment SVG invalide');
          // Historical markup is an HTML fragment. Test the SVG serialization
          // of the actual DOM element, including normalized marker attributes.
          const serialized=new XMLSerializer().serializeToString(fragment);
          const xml=new DOMParser().parseFromString(serialized,'image/svg+xml');
          require(xml.documentElement.localName==='svg'&&!xml.querySelector('parsererror'),'SVG/XML invalide');
          if(index===1) require(xml.querySelector('[data-adult-body="'+body+'"]'),'porteur absent');
          require(xml.querySelector('[data-bio-nose="custom"]')&&xml.querySelector('[data-bio-mouth="custom"]'),'module du visage absent');
          require(xml.querySelectorAll('[data-pupil-shape="circle"]').length===2,'pupilles');
          const local=new Set();
          for(const node of xml.querySelectorAll('[id]')) {
            const id=node.getAttribute('id');
            require(!local.has(id)&&!allIds.has(id),'instance de découpe dupliquée');
            local.add(id);
            allIds.add(id);
          }
          for(const [,id] of markup.matchAll(/url\(#([^)]+)\)/g)) require(local.has(id),'référence SVG non résolue');
        }
      },{views,body,seed});
    }
    return {residents:100,views:300,first:witnesses[0],
      milliseconds:Object.fromEntries(Object.entries(metrics).map(([key,values])=>[key,summary(values.slice(1))])),
      utf8Bytes:Object.fromEntries(Object.entries(buffers).map(([key,values])=>[key,summary(values)]))};
  } finally {await page.close();}
}

async function ui(context, url) {
  const errors=[];
  const page=await context.newPage();
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(url);
  const generate=page.getByRole('button',{name:'Générer 12 adultes'});
  await generate.tap();
  assert.equal(await page.locator('.card').count(),12);
  const snapshot=()=>page.locator('.card svg').evaluateAll(items=>items.map(item=>
    item.outerHTML.replace(/resident-\d+/g,'resident-INSTANCE')));
  const first=await snapshot();
  assert.equal(new Set(first).size,12);
  await page.locator('.card').nth(6).tap();
  assert.equal(await page.locator('#individual-title').textContent(),'Fiche 7');
  for(const key of representations) assert.equal(await page.locator('#'+key+' svg').count(),1);
  const illustrated=await page.locator('.views svg').evaluateAll(items=>items.map(item=>
    item.outerHTML.replace(/resident-\d+/g,'resident-INSTANCE')));
  const download=page.waitForEvent('download');
  await page.locator('#export').tap();
  assert.equal((await download).suggestedFilename(),'microcosme-habitant.json');
  const archived=await page.locator('#archive').inputValue();
  const opened=await context.newPage();
  await opened.goto(url);
  await opened.locator('summary').tap();
  await opened.locator('#archive').fill(archived);
  await opened.getByRole('button',{name:'Restaurer le JSON'}).tap();
  assert.equal(await opened.locator('#individual-title').textContent(),'Fiche restaurée');
  assert.equal(await opened.locator('.card').count(),0);
  assert.deepEqual(await opened.locator('.views svg').evaluateAll(items=>items.map(item=>
    item.outerHTML.replace(/resident-\d+/g,'resident-INSTANCE'))),illustrated);
  assert((await opened.locator('#attributes').textContent()).includes(JSON.parse(archived).identity.id));
  await opened.locator('#archive').fill('{');
  await opened.getByRole('button',{name:'Restaurer le JSON'}).tap();
  assert(await opened.getByRole('alert').isVisible());
  assert.equal(await opened.locator('#individual-title').textContent(),'Fiche restaurée');
  await opened.close();
  await generate.tap();
  assert.deepEqual(await snapshot(),first);

  await page.locator('#random').tap();
  const newSeed=await page.locator('#seed').inputValue();
  assert.match(newSeed,/^[a-f0-9]{32}$/);
  assert((await page.locator('#notice').textContent()).includes(newSeed));
  const other=await snapshot();
  await generate.tap();
  assert.deepEqual(await snapshot(),other);
  assert.notDeepEqual(other,first);

  for(const width of [390,768,1024]) {
    await page.setViewportSize({width,height:950});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth===window.innerWidth),width);
    const heights=await page.locator('.actions button,.card').evaluateAll(items=>items.filter(item=>
      item.getClientRects().length).map(item=>item.getBoundingClientRect().height));
    assert(heights.every(height=>height>=44),width);
  }
  assert.deepEqual(errors,[]);
  return {boardSize:12,distinctFirstBoard:12,replayedBoards:2,restoredViews:3,layout:[390,768,1024]};
}

async function main() {
  const dir=process.env.PREVIEW_DIR;
  assert(dir,'PREVIEW_DIR requis.');
  const manifest=JSON.parse(await readFile(join(dir,'version.json'),'utf8'));
  assert.equal(manifest.mission,'BIO-SOCLE-03-DEV-01-R01');
  if (process.env.PREVIEW_SOURCE) assert.equal(manifest.sourceCommit,process.env.PREVIEW_SOURCE);
  assert.deepEqual(manifest.files.map(file=>file.path).sort(),[manifest.startup,'index.html','style.css'].sort());
  for(const {path,sha256} of manifest.files) assert.equal(createHash('sha256').update(await readFile(join(dir,path))).digest('hex'),sha256);
  const files=new Map(await Promise.all([...manifest.files.map(file=>file.path),'version.json']
    .map(async file=>[file,await readFile(join(dir,file))])));
  const types={html:'text/html',js:'text/javascript',json:'application/json',css:'text/css'};
  const server=createServer((request,response)=>{
    const file=request.url==='/'?'index.html':request.url.slice(1);
    if(!files.has(file)) return response.writeHead(404).end();
    response.writeHead(200,{'content-type':types[file.split('.').at(-1)]}).end(files.get(file));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/';
  try {
    for(const engine of [chromium,webkit]) {
      const browser=await engine.launch();
      try {
        const context=await browser.newContext({...devices['iPad Mini'],acceptDownloads:true});
        const evidence=await ui(context,url);
        const series=engine===chromium&&!process.env.UI_ONLY?await renders(context):undefined;
        console.log(JSON.stringify({engine:engine.name(),version:browser.version(),node:process.version,source:manifest.sourceCommit,evidence,series}));
      } finally {await browser.close();}
    }
  } finally {server.close();}
}

main().catch(error=>{console.error(error);process.exitCode=1;});
