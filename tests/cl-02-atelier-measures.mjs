// node tests/cl-02-atelier-measures.mjs http://127.0.0.1:8765/preview/cl-02-atelier/
import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";

for (const type of [chromium,webkit]) {
  const browser = await type.launch();
  try {
    const page = await browser.newPage({ viewport:{ width:1024,height:768 }, hasTouch:true });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(process.argv[2]);
    const ready = () => page.waitForSelector('#surface[data-ready="yes"]');
    await ready();
    for (const load of ["rock","tree","limit"]) {
      const result = await page.evaluate(async load => {
        const { common,paintModel,landscape,frame,drawing } = await import("./drawing.mjs");
        const { explore,edit } = await import("./model.mjs");
        const { scene,place } = await import("./place.mjs");
        const { define } = await import("../cl-02-compositions/contract.mjs");
        const { draft,serialize,parse,commit,read,openLibrary } = await import("./library.mjs");
        const db = await openLibrary(true);
        let state = await read(db);
        const series = {}, canvas = document.createElement("canvas");
        const measure = async (label,fn) => {
          const start = performance.now(), value = await fn();
          (series[label] ??= []).push(performance.now()-start);
          return value;
        };
        const gallery = async data => {
          canvas.width = 420; canvas.height = 320;
          const scale = common(data,420,320);
          for (const spec of data) {
            await frame();
            await paintModel(canvas,spec,7,scale);
          }
        };
        let maximum = 0, extent = 0, bytes = 0;
        for (let i=0;i<6;i++) {
          const batch = await measure("generation", () => {
            const list = explore(load === "limit" ? "rock" : load,310+6*i);
            // Cas synthétique exact 2 × 24 × (1+31) formes. Aucune
            // modification de la grammaire ni des plafonds du générateur.
            if (load === "limit") for (const { model } of list) {
              const repeat = count => ({ mode:"scatter",count,spacing:15,turn:40 });
              model.roots = [-24,24].map(x => ({ to:"mass",at:0,x,repeat:repeat(24) }));
              model.components.mass.links = [{ to:"stone",at:.4,repeat:repeat(31),scale:.32 }];
            }
            return list;
          });
          await measure("preparation", () => common(batch,420,320));
          maximum = Math.max(maximum,...batch.map(d => drawing(d).individual.metrics.cost));
          await measure("galerie", () => gallery(batch));
          await measure("retouche", async () => {
            const { data } = edit(batch[0],["",0],m => { m.transform.x *= 1.01; });
            canvas.width = 1000; canvas.height = 740;
            await paintModel(canvas,data,12,common([data],1000,740));
          });
          const base = load === "rock" ? define("clearing",i,{ width:10,height:8,density:75 }) :
            load === "tree" ? define("forest",i) : define("forest",i,{ width:24,height:14,density:86,rock:true });
          const view = await measure("lieu", () => scene(place(base),state.catalog));
          extent = Math.max(extent,view.items.length);
          await measure("rendu", () => landscape(canvas,view,19.5,"",() => true));
          await measure("heure", () => landscape(canvas,view,8,"",() => true));
          const add = batch.map(d => draft("model",d.model.id,d));
          state = await measure("écriture", () => commit(db,state,{ add },frame));
          state = await measure("lecture", () => read(db));
          const keys = add.map(r => r.key);
          await measure("consultation", () => [...state.catalog.values()].filter(r => keys.includes(r.key)));
          await measure("miniatures", () => gallery(keys.map(k => state.catalog.get(k).data)));
          const json = await measure("export", () => serialize(state.catalog,keys));
          bytes = Math.max(bytes,json.length);
          await measure("validation", () => parse(json,frame));
        }
        db.close();
        const stats = {};
        for (const [k,v] of Object.entries(series)) {
          v.sort((a,b) => a-b);
          stats[k] = [Math.round((v[2]+v[3])*5)/10,Math.round(v[5]*10)/10];
        }
        return { stats,maximum,extent,bytes,rows:state.catalog.size };
      },load);
      console.log(type.name(),browser.version(),load,JSON.stringify(result));
      assert.ok(load !== "limit" || result.maximum === 1536 && result.extent === 84);
    }
    const start = Date.now(), resources = [];
    for (let i=0;i<40;i++) {
      await page.getByLabel("Graine").fill(String(310+i*6));
      await page.getByRole("button",{ name:"Générer" }).tap();
      await ready();
      await page.locator(".pick").first().tap();
      await page.getByRole("button",{ name:"Étaler" }).tap();
      await ready();
      resources.push(await page.evaluate(() => [document.querySelectorAll("canvas").length,
        document.querySelectorAll("*").length,performance.memory?.usedJSHeapSize]));
    }
    assert.ok(resources.every(([n]) => n === 1));
    assert.deepEqual(errors,[]);
    console.log(type.name(),"40 cycles",Date.now()-start,JSON.stringify(resources.filter((_,i) => i%10 === 9)));
  } finally { await browser.close(); }
}
