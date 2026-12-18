const assert = require("node:assert/strict");
const fs = require("node:fs/promises");

module.exports = async function atelier(browser, root) {
  const size = { width:1024, height:768 };
  const ctx = await browser.newContext({ viewport:size, hasTouch:true });
  const errors = [], url = root + "/preview/cl-02-atelier/";
  ctx.on("page", p => p.on("pageerror", e => errors.push(e.message)));
  ctx.on("request", r => { if (!r.url().startsWith(root + "/") && !r.url().startsWith("blob:")) errors.push(r.url()); });
  await ctx.addInitScript(() => {
    if (location.protocol !== "http:") return;
    window.opens = [];
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function(name,...args) {
      opens.push(name);
      return open.call(this,name,...args);
    };
    window.other = localStorage;
    other.setItem("other-edition","intact");
  });
  let p = await ctx.newPage();
  const tap = name => p.getByRole("button",{ name, exact:true }).first().tap();
  const ready = async () => {
    await p.waitForSelector('#surface[data-ready="yes"]');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  const status = text => p.locator("#status").filter({ hasText:text }).waitFor();
  const commit = async name => {
    await p.evaluate(() => { document.querySelector("#status").textContent = ""; });
    await tap(name);
    await status(/confirmée|enregistré/);
  };
  const change = (label,value) => p.getByLabel(label,{ exact:true }).first().evaluate((field,v) => {
    field.value = v;
    field.dispatchEvent(new Event("change",{ bubbles:true }));
  },value);
  const drag = () => p.locator("#surface canvas").evaluate(canvas => {
    const { x,y,width,height } = canvas.getBoundingClientRect();
    for (const [type,d] of [["pointerdown",0],["pointermove",26],["pointerup",26]]) {
      canvas.dispatchEvent(new PointerEvent(type,{ pointerType:"touch", isPrimary:true, pointerId:1,
        clientX:x+width/2+d, clientY:y+height/2 }));
    }
  });
  try {
    await p.goto(url);
    await ready();
    assert.equal(await p.locator(".card").count(),6);
    await tap("Choisir Conifère 310");
    await tap("Choisir Feuillu 311");
    await tap("Comparer · 2");
    await ready();
    assert.equal(await p.locator(".card").count(),2);
    await tap("Réglages");
    await p.setViewportSize({ width:768,height:1024 });
    assert.ok(await p.locator("aside").isHidden());
    await tap("Réglages");
    await tap("Isoler et ajuster");
    await ready();
    await tap("Monde");
    await tap("Contexte");
    await ready();
    await tap("Isolé");
    await tap("Vue"); await drag();
    assert.match(await p.locator("#surface canvas").getAttribute("style"),/26px/);
    await tap("+");
    assert.match(await p.locator("#surface canvas").getAttribute("style"),/1.23/);
    await tap("Cadrer");
    await tap("Ajuster"); await ready(); await drag();
    await status(/Retouche/);
    await tap("Annuler"); await tap("Rétablir");
    await tap("Annuler");
    await p.locator(".tree button").nth(1).tap();
    assert.equal(await p.getByLabel("Nom du composant").inputValue(),"Racines");
    await change("Nom du composant","Base");
    await tap("Conserver le composant"); await status(/confirmée/);
    await tap("Variations");
    await p.setViewportSize(size);
    await commit("Conserver (2)");
    await tap("Étaler"); await tap("Ramifier"); await tap("Varier les individus");
    await ready();
    assert.equal(await p.locator(".card").count(),6);
    await tap("Bibliothèque");
    await ready();
    await tap("Choisir Conifère 310 · v1");
    await tap("Choisir Feuillu 311 · v1");
    await commit("Valider explicitement");
    await tap("Choisir Conifère 310 · v1");
    await tap("Choisir Feuillu 311 · v1");
    await commit("Rendre disponible");
    await tap("Choisir Conifère 310 · v1");
    await tap("Choisir Feuillu 311 · v1");
    await tap("Créer un groupe");
    await ready();
    await commit("Conserver le groupe");
    await tap("Bibliothèque");
    await commit("Valider explicitement");
    await tap("Employer dans le lieu");
    await ready();
    await change("Densité %","90");
    await tap("Appliquer au lieu");
    await ready();
    const before = await p.innerText("#caption"), colors = [];
    for (const time of ["Aube","Midi","Soir","Nuit"]) {
      await tap(time);
      await ready();
      colors.push(await p.locator("#surface canvas").evaluate(c =>
        [...c.getContext("2d").getImageData(20,20,1,1).data].join()));
      assert.equal(await p.innerText("#caption"),before);
    }
    assert.equal(new Set(colors).size,4);
    await change("Passage (cases)","12");
    await tap("Appliquer au lieu"); await status(/Passage impossible/);
    assert.equal(await p.innerText("#caption"),before);
    await commit("Conserver le lieu");
    await tap("Bibliothèque"); await commit("Valider explicitement");
    await p.locator(".thumb").filter({ hasText:"Conifère 310" }).tap();
    await tap("Ouvrir");
    await change("Largeur ×","1.13");
    await commit("Brouillon v2 de Conifère 310 · v1");
    assert.ok(await p.evaluate(() => opens.length && opens.every(n =>
      /^pple02:pr987:d{40}:microcosme\.cl02\.atelier$/.test(n)) && other.getItem("other-edition") === "intact"));
    await p.close();
    p = await ctx.newPage();
    await p.goto(url);
    await status(/Touchez/);
    await tap("Bibliothèque"); await ready();
    assert.equal(await p.locator(".card").count(),6);
    await change("Chercher","Conifère");
    assert.equal(await p.locator(".card").count(),2);
    await change("Chercher","Forêt");
    await ready();
    const download = p.waitForEvent("download");
    await tap("Exporter avec dépendances");
    const file = await fs.readFile(await (await download).path());
    const rows = JSON.parse(file).rows;
    assert.equal(rows.length,4);
    assert.ok(rows.every(r => r.version === 1 && r.status === "valid"));
    await p.goto(url+"?essai"); await status(/Essai isolé/); await tap("Bibliothèque");
    const upload = buffer => p.locator("input[type=file]").setInputFiles({ name:"test.json", mimeType:"application/json", buffer });
    await upload(Buffer.from("{}")); await status(/incompatible/);
    await upload(file); await status(/confirmée/); await ready();
    await upload(file); await status(/Conflit/);
    assert.equal(await p.locator(".card").count(),4);
    await tap("Ouvrir"); await ready();
    assert.equal(await p.innerText("#caption"),before);
    // Interrompre après le premier add. Ni ligne ni révision ne doivent rester.
    assert.ok(await p.evaluate(async () => {
      const { read,openLibrary,commit,draft } = await import("./library.mjs");
      const db = await openLibrary(true), snapshot = await read(db);
      const row = [...snapshot.catalog.values()].find(r => r.type === "model");
      const add = ["A","B"].map(name => draft("model",name,row.data));
      const original = IDBObjectStore.prototype.add;
      IDBObjectStore.prototype.add = function(...args) {
        const result = original.apply(this,args);
        this.transaction.abort();
        return result;
      };
      let failed = false;
      try { await commit(db,snapshot,{ add }); } catch { failed = true; }
      finally { IDBObjectStore.prototype.add = original; }
      const after = await read(db);
      await commit(db,after,{ add });
      let stale = false;
      try { await commit(db,after,{ add:[] }); } catch { stale = true; }
      db.close();
      return failed && stale && after.catalog.size === 4 && after.revision === snapshot.revision;
    }));
    await p.addInitScript(() => { IDBFactory.prototype.open = () => { throw new Error("Indisponible"); }; });
    await p.reload(); await status(/Stockage indisponible/);
    await tap("Conserver"); await status(/indisponible/);
    assert.deepEqual(errors,[]);
    console.log(browser.browserType().name(),"· atelier T01–25 et T29");
  } finally { await ctx.close(); }
};
