// npm run test:browser; install browsers once with npx playwright install chromium webkit.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
(async () => {
  const root = path.resolve(__dirname, "..");
  const verifyMP03 = require("./mp03-browser.cjs");
  const verifyMP04 = require("./mp04-browser.cjs");
  const verifyR02 = require("./mp04-r02-browser.cjs");
  const verifyMP05 = require("./mp05-browser.cjs");
  const verifyMP06 = require("./mp06-browser.cjs");
  const j01Package = "/preview/pple/j01-pr999-" + "1".repeat(40);
  const j02Package = "/preview/pple/j02-pr998-" + "2".repeat(40);
  const j03Package = "/preview/pple/j03-pr997-" + "3".repeat(40);
  const clPackage = "/preview/pple/cl-01-prieres-pr996-" + "4".repeat(40);
  const r02Package = "/preview/pple/cl-01-prieres-r02-pr995-" + "5".repeat(40);
  const r03Package = "/preview/pple/cl-01-prieres-r03-pr994-" + "6".repeat(40);
  const atelierPackage = "/preview/pple/cl-02-01-01-lot03-pr987-" + "d".repeat(40);
  const compositionsPackage = "/preview/pple/cl-02-01-01-lot02-pr988-" + "c".repeat(40);
  const morphologyPackage = "/preview/pple/cl-02-01-01-lot01-pr989-" + "b".repeat(40);
  const exaltationPackage = "/preview/pple/cl-01-02-04-exaltation-pr990-" + "a".repeat(40);
  const donPackage = "/preview/pple/cl-01-02-03-don-pr991-" + "9".repeat(40);
  const visionPackage = "/preview/pple/cl-01-02-02-vision-pr992-" + "8".repeat(40);
  const signPackage = "/preview/pple/cl-01-02-01-signe-pr993-" + "7".repeat(40);
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname.replace(/^\/Microcosme/, "");
    const packaged = [j01Package, j02Package, j03Package, clPackage, r02Package, r03Package, signPackage, visionPackage, donPackage, exaltationPackage, morphologyPackage, compositionsPackage, atelierPackage]
      .find((candidate) => pathname.startsWith(candidate + "/"));
    const requestPath = packaged ? pathname.slice(packaged.length) : pathname;
    const name = requestPath.endsWith("/") ? requestPath.slice(1) + "index.html" : requestPath.slice(1);
    if (packaged && name === "pple-storage.js") {
      res.setHeader("Content-Type", "text/javascript");
      return res.end(fs.readFileSync(path.resolve(root, "scripts/pple/storage.js")));
    }
    const type = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
      ".html": "text/html", ".svg": "image/svg+xml" }[path.extname(name)];
    const candidate = path.resolve(root, name);
    const preview = /^(preview|bio-col-01|bio-yeux-01)\//.test(name) &&
      candidate.startsWith(root + path.sep) && !name.split("/").includes("..");
    if (
      (!preview && ![
        "index.html",
        "cognition.js",
        "engine.js",
        "storage.js",
        "ui.js",
        "interface.js",
        "interface.css",
        "graphics.js", "atmosphere.js", "renderer.js",
      ].includes(name)) || !type || !fs.statSync(candidate, { throwIfNoEntry: false })?.isFile()
    ) {
      res.writeHead(404).end();
      return;
    }
    res.setHeader("Content-Type", type);
    if (packaged && /^preview\/(?:cl-02-atelier|cl-02-morphologie|cl-02-compositions|j0[123]|cl-01(?:-r02|-signe|-vision|-don|-exaltation)?)\/index.html$/.test(name)) {
      const entry = fs.readFileSync(candidate, "utf8");
      return res.end(entry.replace("<!doctype html>", '<!doctype html>\n<script src="../../pple-storage.js"></script>'));
    }
    res.end(fs.readFileSync(candidate));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    for (const type of [chromium, webkit].filter(type => !process.env.BROWSERS || process.env.BROWSERS.split(",").includes(type.name()))) {
      const options = { headless: true };
      if (type === chromium && process.env.CHROMIUM_PATH)
        options.executablePath = process.env.CHROMIUM_PATH;
      const browser = await type.launch(options);
      try {
        await require("./pple-storage-browser.cjs")(browser);
        const page = await browser.newPage({
          viewport: { width: 820, height: 1180 },
          hasTouch: true,
        });
        page.setDefaultTimeout(10000);
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.goto(
          "http://127.0.0.1:" + server.address().port + "/Microcosme/",
        );
        assert.equal(await page.locator("#continue").isDisabled(),true);
        await page.getByRole("button",{name:"Nouvelle partie",exact:true}).click();
        await page.getByRole("button",{name:"Confirmer la nouvelle partie",exact:true}).click();
        assert.equal(await page.locator(".tile").count(), 108);
        assert.equal(await page.locator(".actor").count(), 5);
        await page.locator("#roster button").first().click();
        assert.match(await page.locator("#inspect").textContent(), /Alix/);
        const before = await page.evaluate(() => JSON.stringify(s));
        await page.locator("#roster button").first().click();
        assert.equal(await page.evaluate(() => JSON.stringify(s)), before);
        const actor = await page.locator(".actor").first().elementHandle();
        await page
          .getByRole("button", { name: "+ 1 heure", exact: true })
          .click();
        assert.ok(await actor.evaluate((el) => el.isConnected));
        await page.locator('[data-tool="tree"]').click();
        await page.locator(".tile").nth(0).click();
        assert.equal(await page.evaluate(() => s.tiles[0]), "tree");
        await page.locator('[data-tool="food"]').click();
        await page.locator(".tile").nth(1).click();
        assert.equal(await page.evaluate(() => s.tiles[1]), "field");
        await page.locator('[data-tool="person"]').click();
        page.once("dialog", (d) => d.accept());
        await page.locator(".tile").nth(2).click();
        assert.equal(await page.locator(".actor").count(), 6);
        await page.locator("#hunger").evaluate((el) => {
          el.value = "4";
          el.dispatchEvent(new Event("input", { bubbles: true }));
        });
        assert.equal(await page.evaluate(() => s.laws.hunger), 4);
        await page.getByRole("button", { name: "Vitesse" }).click();
        await page.locator("#auto").click();
        await page.waitForTimeout(750);
        await page.locator("#auto").click();
        const saved = await page.evaluate(() =>
          JSON.parse(localStorage.getItem("microcosme-v03")),
        );
        await page.reload();
        await page.locator("#continue").click();
        assert.equal(await page.evaluate(() => s.people.length), 6);
        assert.equal(await page.evaluate(() => s.hour), saved.hour);
        // Reference experiment through the actual touch tools and hour button.
        await page.evaluate(() => {
          engine = MicrocosmeEngine.create(null, () => 0);
          s = engine.state;
          s.tiles.fill("grass");
          s.tiles[2] = "field";
          s.wood = 12;
          s.laws.hunger = 0;
          s.laws.social = 0;
          s.people = s.people.slice(0, 1);
          const p = s.people[0];
          Object.assign(p, {
            pos: 0,
            food: 0,
            hunger: 60,
            energy: 100,
            task: "observe",
            target: null,
            intention: null,
            memory: { places: [], visited: [0], people: {}, events: [] },
          });
          engine.perceive(p);
          p.pos = 10;
          engine.perceive(p);
          render();
        });
        // Reused actor elements must target the current inhabitant after the world changes.
        await page.locator('[data-tool="tree"]').click();
        await page.locator(".actor").first().click();
        assert.equal(await page.evaluate(() => s.tiles[10]), "tree");
        await page.locator('[data-tool="grass"]').click();
        await page.locator(".actor").first().click();
        assert.equal(await page.evaluate(() => s.tiles[10]), "grass");
        await page.locator('[data-tool="grass"]').click();
        await page.locator(".tile").nth(2).click();
        assert.equal(await page.evaluate(() => s.tiles[2]), "grass");
        assert.equal(
          await page.evaluate(() => s.people[0].memory.terrain[2].kind),
          "field",
        );
        await page.locator("#roster button").first().click();
        const observerBefore = await page.evaluate(() => JSON.stringify(s));
        for (let i = 0; i < 3; i++)
          await page.locator("#roster button").first().click();
        assert.equal(
          await page.evaluate(() => JSON.stringify(s)),
          observerBefore,
        );
        for (let i = 0; i < 5; i++) {
          await page
            .getByRole("button", { name: "+ 1 heure", exact: true })
            .click();
          assert.equal(await page.evaluate(() => s.people[0].target), 2);
          assert.equal(
            await page.evaluate(() => s.people[0].memory.terrain[2].kind),
            "field",
          );
        }
        assert.match(
          await page.locator("#inspect").textContent(),
          /Besoin dominant : Réserves alimentaires/,
        );
        assert.match(
          await page.locator("#inspect").textContent(),
          /souvenir personnel/,
        );
        await page
          .getByRole("button", { name: "+ 1 heure", exact: true })
          .click();
        assert.equal(
          await page.evaluate(() => s.people[0].memory.terrain[2].kind),
          "grass",
        );
        assert.equal(
          await page.evaluate(
            () => s.people[0].memory.experiences["farm:2"].lastOutcome,
          ),
          "failure",
        );
        assert.match(
          await page.locator("#inspect").textContent(),
          /inadéquate/,
        );
        const cognitionSaved = await page.evaluate(() =>
          JSON.stringify(s.people[0].memory),
        );
        await page.reload();
        await page.locator("#continue").click();
        assert.deepEqual(
          await page.evaluate(() => s.people[0].memory),
          JSON.parse(cognitionSaved),
        );
        // Once resources are loaded the simulation runs without any network connection.
        const offlineHour = await page.evaluate(() => s.hour);
        await page.context().setOffline(true);
        await page
          .getByRole("button", { name: "+ 1 heure", exact: true })
          .click();
        assert.equal(await page.evaluate(() => s.hour), (offlineHour + 1) % 24);
        await page.context().setOffline(false);
        // Saved text is displayed as text, never executed as markup.
        await page.evaluate(() => {
          s.people[0].name = '<img src=x onerror="window.injected=1">';
          save();
        });
        await page.reload();
        await page.locator("#continue").click();
        assert.equal(await page.locator("#roster img").count(), 0);
        await page.getByRole("button", {name:"Chroniques", exact:true}).click();
        await page
          .getByRole("button", { name: "Recommencer cette expérience" })
          .click();
        await page.getByRole("button", {name:"Confirmer la nouvelle partie",exact:true}).click();
        assert.equal(await page.locator(".actor").count(), 5);
        await verifyV08(page);
        await verifyV09(page, type.name());
        assert.deepEqual(errors, []);
        await verifyMP03(browser, "http://127.0.0.1:" + server.address().port);
        await verifyMP04(browser, "http://127.0.0.1:" + server.address().port);
        await verifyR02(browser, "http://127.0.0.1:" + server.address().port);
        await verifyMP05(browser, "http://127.0.0.1:" + server.address().port);
        await verifyMP06(browser, "http://127.0.0.1:" + server.address().port);
        await require("./j01-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port + "/Microcosme" + j01Package);
        await require("./j02-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port + "/Microcosme" + j02Package);
        await require("./j03-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port + "/Microcosme" + j03Package);
        await require("./cl-01-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port + "/Microcosme" + clPackage);
        await require("./cl-01-r02-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port + "/Microcosme" + r02Package);
        await require("./cl-01-r03-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port + "/Microcosme" + r03Package);
        await require("./cl-01-signe-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port + "/Microcosme" + signPackage);
        await require("./cl-01-vision-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port + "/Microcosme" + visionPackage);
        await require("./cl-01-don-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port + "/Microcosme" + donPackage);
        await require("./cl-02-morphologie-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port + "/Microcosme" + morphologyPackage);
        await require("./cl-02-compositions-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port + "/Microcosme" + compositionsPackage);
        await require("./cl-02-atelier-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port + "/Microcosme" + atelierPackage);
        await require("./cl-01-exaltation-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port + "/Microcosme" + exaltationPackage);
        await require("./mp07-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port);
        await require("./mp08-browser.cjs")(browser, "http://127.0.0.1:" + server.address().port);
        console.log(
          type.name() +
            ": interface tactile sous /Microcosme/, champ disparu, inspecteur sans mutation, mémoire restaurée, hors ligne et non-régression OK",
        );
      } finally {
        await browser.close();
      }
    }
  } finally {
    server.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

async function verifyV08(page) {
  const state = await page.evaluate(() => JSON.stringify(s));
  await page.locator('#roster button').first().click();
  const selectedId = await page.evaluate(() => selected);
  await page.getByRole('button', {name:'Habitants',exact:true}).click();
  assert.equal(await page.evaluate(() => JSON.stringify(s)),state);
  assert.match(await page.locator('#personDetails').textContent(),/Alix/);
  await page.getByRole('button',{name:'Ouvrir la fiche',exact:true}).click();
  const snapshot = await page.locator('dialog .window-body').textContent();
  await page.evaluate(() => { s.people[0].reason = 'modification après ouverture'; });
  assert.equal(await page.locator('dialog .window-body').textContent(),snapshot);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.closest('dialog') !== null),true);
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({state:'detached'});
  assert.equal(await page.evaluate(() => document.activeElement.textContent),'Ouvrir la fiche');
  await page.getByRole('button',{name:'Ouvrir la fiche',exact:true}).click();
  await page.mouse.click(2,2);
  await page.locator('dialog').waitFor({state:'detached'});
  await page.getByRole('button',{name:'Village',exact:true}).click();
  assert.equal(await page.evaluate(() => selected),selectedId);
  await page.locator('#auto').click();
  await page.getByRole('button',{name:'Lois du monde',exact:true}).click();
  const paused = await page.evaluate(() => JSON.stringify(s));
  await page.waitForTimeout(750);
  assert.equal(await page.evaluate(() => JSON.stringify(s)),paused);
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  await page.getByRole('button',{name:'Paramètres',exact:true}).click();
  await page.getByRole('button',{name:'À propos des sauvegardes',exact:true}).click();
  assert.equal(await page.locator('dialog').count(),2);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelectorAll('dialog').length === 1);
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({state:'detached'});
  await page.getByRole('button',{name:'Nouvelle partie',exact:true}).click();
  await page.getByRole('button',{name:'Fermer la fenêtre',exact:true}).click();
  assert.equal(await page.evaluate(() => JSON.stringify(s)),paused);
  await page.locator('#continue').click();
  assert.equal(await page.evaluate(() => Boolean(clock)),true);
  await page.locator('#auto').click();
  await page.getByRole('button',{name:'Zoom avant',exact:true}).click();
  assert.equal(await page.locator('#zoomValue').textContent(),'125 %');
  await page.locator('[data-tool="tree"]').click();
  const beforeDrag = await page.evaluate(() => JSON.stringify(s));
  const box = await page.locator('#viewport').boundingBox();
  await page.mouse.move(box.x+box.width*.7,box.y+box.height*.7);
  await page.mouse.down(); await page.mouse.move(box.x+box.width*.4,box.y+box.height*.4,{steps:8}); await page.mouse.up();
  assert.equal(await page.evaluate(() => JSON.stringify(s)),beforeDrag);
  assert.ok(await page.evaluate(() => camera.x < 0));
  // Multi-touch pointer sequence exercises the same pinch handlers as touch hardware.
  await page.locator('#viewport').evaluate(el => {
    const event = (type,id,x) => el.dispatchEvent(new PointerEvent(type,{pointerId:id,clientX:x,clientY:150,button:0,pointerType:'touch',bubbles:true}));
    event('pointerdown',11,100); event('pointerdown',12,200);
    event('pointermove',12,250); event('pointerup',12,250); event('pointerup',11,100);
  });
  assert.ok(await page.evaluate(() => camera.zoom > 1.25));
  assert.equal(await page.evaluate(() => JSON.stringify(s)),beforeDrag);
  await page.getByRole('button',{name:'Recentrer',exact:true}).click();
  for (const viewport of [{width:1180,height:820},{width:820,height:1180}]) {
    await page.setViewportSize(viewport);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator('[data-tool="inspect"]').click();
    await page.locator('.actor').first().tap();
    assert.equal(await page.evaluate(() => selected),selectedId);
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await page.locator('.actor').first().evaluate(el => getComputedStyle(el).transitionDuration),'0s');
  await page.getByRole('button',{name:'Chroniques',exact:true}).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('microcosme-v03')));
  await page.reload();
  assert.deepEqual(await page.evaluate(() => JSON.parse(JSON.stringify(s))),saved);
  assert.equal(await page.evaluate(() => Boolean(clock)),false);
  await page.context().setOffline(true);
  await page.locator('#continue').click();
  await page.getByRole('button',{name:'Habitants',exact:true}).click();
  await page.getByRole('button',{name:'Ouvrir la fiche',exact:true}).click();
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({state:'detached'});
  await page.getByRole('button',{name:'Lois du monde',exact:true}).click();
  await page.getByRole('button',{name:'Chroniques',exact:true}).click();
  await page.context().setOffline(false);
}

async function verifyV09(page,browser) {
  await page.context().setOffline(false);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.getByRole('button',{name:'Village',exact:true}).click();
  const initial=await page.evaluate(()=>JSON.stringify(s));
  const save=await page.evaluate(()=>localStorage.getItem('microcosme-v03'));
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(()=>JSON.stringify(s)),initial);
  assert.equal(await page.locator('#lightPhase').textContent(),await page.evaluate(()=>MicrocosmeGraphics.light(s.hour).phase+' · lumière du moteur'));
  await page.getByRole('button',{name:'Démonstration graphique',exact:true}).filter({visible:true}).click();
  const demo=page.locator('.demo-canvas');
  await page.getByRole('button',{name:'Jour',exact:true}).click();
  await page.emulateMedia({reducedMotion:'reduce'});
  const day=await demo.evaluate(c=>c.toDataURL());
  await page.getByRole('button',{name:'Crépuscule',exact:true}).click();
  const dusk=await demo.evaluate(c=>c.toDataURL());
  await page.getByRole('button',{name:'Nuit',exact:true}).click();
  const night=await demo.evaluate(c=>c.toDataURL());
  assert.notEqual(day,dusk);assert.notEqual(dusk,night);
  await page.waitForTimeout(150);
  assert.equal(await demo.evaluate(c=>c.toDataURL()),night);
  assert.equal(await page.evaluate(()=>JSON.stringify(s)),initial);
  assert.equal(await page.evaluate(()=>localStorage.getItem('microcosme-v03')),save);
  await page.getByRole('button',{name:'Fermer la fenêtre',exact:true}).click();
  await page.waitForTimeout(50);
  const frozen=await page.locator('#atmosphere').evaluate(c=>c.toDataURL());
  await page.waitForTimeout(120);
  assert.equal(await page.locator('#atmosphere').evaluate(c=>c.toDataURL()),frozen);
  const report=await page.evaluate(async()=>{
    const old=s;const results=[];
    for(const count of [5,30]) {
      s=MicrocosmeEngine.create().state;
      while(s.people.length<count) { const p=JSON.parse(JSON.stringify(s.people[0]));p.id=s.people.length+1;p.name='Test '+p.id;p.pos=p.id*3%108;s.people.push(p); }
      render();const durations=[];
      for(let i=0;i<60;i++) {const start=performance.now();render();durations.push(performance.now()-start);}
      durations.sort((a,b)=>a-b);results.push({population:count,renderMedianMs:durations[30],renderP95Ms:durations[57]});
    }
    s=old;render();return results;
  });
  console.log(browser+' v0.9 render benchmark: '+JSON.stringify(report));
  for(let i=0;i<8;i++) {
    await page.getByRole('button',{name:'Menu',exact:true}).click();
    await page.getByRole('button',{name:'Démonstration graphique',exact:true}).filter({visible:true}).click();
    await page.getByRole('button',{name:'Fermer la fenêtre',exact:true}).click();
    await page.getByRole('button',{name:'Village',exact:true}).click();
  }
  assert.equal(await page.locator('canvas').count(),2);
  assert.equal(await page.locator('.actor').count(),5);
  const metrics=await page.evaluate(()=>MicrocosmeRenderer.metrics());
  assert.ok(metrics.atlases<=30);assert.equal(metrics.actors,5);
  await page.getByRole('button',{name:'Menu',exact:true}).click();await page.waitForTimeout(80);
  assert.equal(await page.evaluate(()=>MicrocosmeRenderer.metrics().scheduled),false);
  await page.context().setOffline(true);
  await page.getByRole('button',{name:'Démonstration graphique',exact:true}).click();
  await page.getByRole('button',{name:'Nuit',exact:true}).click();
  await page.getByRole('button',{name:'Fermer la fenêtre',exact:true}).click();
  await page.context().setOffline(false);
  console.log(browser+': v0.9 lumière, démonstration isolée, ressources bornées, mouvement réduit et hors ligne OK');
}
