/* Start a static server at the repo root, then run node tests/mp03-measures.cjs BASE_URL. */
const { chromium, webkit } = require("playwright");
const os = require("node:os");

const origin = process.argv[2] ?? "http://127.0.0.1:3000";
const url = origin + "/preview/mp03-dev/?mesures";
const viewport = { width: 1180, height: 820 };
const options = { viewport, deviceScaleFactor: 2, hasTouch: true, reducedMotion: "no-preference" };
const categories = ["manuel", "manuel", "procédural", "procédural", "mixte", "mixte"];

function summarize(points) {
  const values = points.slice().sort((a, b) => a - b);
  const at = (p) => Math.round(values[Math.ceil(values.length * p) - 1] * 100) / 100;
  return values.length ? { n: values.length, median: at(.5), p95: at(.95), max: at(1) } : null;
}

function distributions(groups) {
  return Object.fromEntries(Object.entries(groups).map(([name, values]) => [name, summarize(values)]));
}

async function start(page) {
  await page.goto(url);
  await page.waitForFunction(() => globalThis.MicrocosmeMesures?.samples.premièreApparition?.length);
  return page.evaluate(() => MicrocosmeMesures.samples);
}

async function timings(page) {
  return page.evaluate(async (categories) => {
    const { experimentalAdult } = await import("./adults.mjs");
    const { restore, snapshot } = await import("./game.mjs");
    const world = await import("./territory.mjs");
    const { createDrawingCache } = await import("../bio-socle-04-r01/drawings.mjs");
    const data = MicrocosmeMesures.snapshot();
    const game = restore(data);
    const known = Object.fromEntries(Array.from({ length: world.size }, (_, i) =>
      [i, { kind: world.kind(game.state, i) }]));
    const i = (x, y) => world.index({ space: "surface", x, y });
    const output = {};
    function time(label, work) {
      const now = performance.now();
      work();
      (output[label] ??= []).push(performance.now() - now);
    }
    const cache = createDrawingCache();
    for (let run = 0; run < 12; run++) {
      for (let slot = 0; slot < 6; slot++) {
        const { resident } = game.state.people[slot];
        time("création " + categories[slot], () =>
          experimentalAdult({ id: resident.identity.id, seed: resident.generation?.seed ?? "mesures" }, slot));
        for (const view of ["pawn", "portrait", "thumbnail"])
          time(`SVG ${view} ${run ? "chaud" : "froid"}`, () => cache.draw(resident, view));
      }
      time("route au gué (terrain connu)", () => world.next(i(47, 34), i(50, 34), known));
      time("pas et arbitrage", () => game.step());
      time("sérialisation", () => snapshot(game));
      time("validation / restauration", () => restore(data));
    }
    return output;
  }, categories);
}

async function panAndPinch(page) {
  return page.locator("#map").evaluate((el) => {
    const p = el.getBoundingClientRect();
    const send = (type, pointerId, x, y) => el.dispatchEvent(new PointerEvent(type, {
      pointerId, pointerType: "touch", clientX: p.left + p.width * x, clientY: p.top + p.height * y,
      button: 0, bubbles: true,
    }));
    const begin = performance.now();
    send("pointerdown", 11, .33, .3);
    send("pointermove", 11, .38, .36);
    send("pointerdown", 12, .55, .4);
    send("pointermove", 12, .68, .47);
    send("pointerup", 12, .68, .47);
    send("pointerup", 11, .38, .36);
    return new Promise((resolve) => requestAnimationFrame(() => resolve(performance.now() - begin)));
  });
}

async function installReference(page, raw) {
  const blank = origin + "/__mp03-measure-setup";
  await page.route(blank, (route) => route.fulfill({ contentType: "text/html", body: "<title>Mesures</title>" }));
  await page.goto(blank);
  await page.unroute(blank);
  await page.evaluate((raw) => new Promise((resolve, reject) => {
    const request = indexedDB.open("microcosme-mp03-r01", 1);
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.result.createObjectStore("snapshots");
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction("snapshots", "readwrite");
      transaction.objectStore("snapshots").put({ raw, revision: 1, backup: null }, "partie");
      transaction.onabort = () => reject(transaction.error);
      transaction.oncomplete = () => { db.close(); resolve(); };
    };
  }), raw);
}

async function integrated(page, speed) {
  await page.locator("#home").click();
  if (speed === 4) await page.locator("#speed").click();
  await page.locator("#play").click();
  const frames = page.evaluate(() => MicrocosmeMesures.frames(4900));
  const gestures = [];
  for (let j = 0; j < 3; j++) {
    gestures.push(await panAndPinch(page));
    await page.locator("#residents button").nth(j).tap();
    await page.locator("#follow").click();
  }
  await page.locator("#witness").click();
  await page.locator("#remove-field").click();
  await page.locator("#residents button").nth(0).tap();
  await page.locator("#residents button").nth(1).tap();
  const image = await frames;
  await page.locator("#play").click();
  await page.locator("#save").click();
  await page.waitForFunction(() => document.getElementById("status").textContent === "Partie sauvegardée.");
  const result = await page.evaluate(() => {
    const { layers, ...resources } = MicrocosmeMesures.resources();
    return {
      sizes: { save: new TextEncoder().encode(MicrocosmeMesures.snapshot()).byteLength },
      result: MicrocosmeMesures.samples, resources,
    };
  });
  return { speed, frame: summarize(image), gestures: summarize(gestures),
    samples: distributions(result.result), sizes: result.sizes, resources: result.resources };
}

(async () => {
  const environments = [];
  let reference;
  for (const type of [chromium, webkit]) {
    const browser = await type.launch();
    try {
      const cold = {};
      let isolated;
      for (let i = 0; i < 3; i++) {
        const context = await browser.newContext(options);
        const page = await context.newPage();
        const samples = await start(page);
        for (const [label, values] of Object.entries(samples)) (cold[label] ??= []).push(...values);
        if (!reference) reference = await page.evaluate(() => MicrocosmeMesures.snapshot());
        if (!isolated) {
          const costs = await timings(page);
          costs["intervalles dessin seul"] = await page.evaluate(() => MicrocosmeMesures.frames(1900));
          isolated = distributions(costs);
        }
        await context.close();
      }
      const runs = [];
      const warm = {};
      const restoredCold = {};
      for (const cache of ["froid", "chaud"]) {
        for (const speed of [1, 4]) {
          const context = await browser.newContext(options);
          const page = await context.newPage();
          await installReference(page, reference);
          if (cache === "chaud") await start(page);
          const samples = await start(page);
          const group = cache === "chaud" ? warm : restoredCold;
          for (const [label, values] of Object.entries(samples)) (group[label] ??= []).push(...values);
          runs.push({ cache, ...await integrated(page, speed) });
          await context.close();
        }
      }
      environments.push({ browser: type.name(), version: browser.version(),
        cold: distributions(cold), restoredCold: distributions(restoredCold), warm: distributions(warm), isolated, runs });
    } finally {
      await browser.close();
    }
  }
  console.log(JSON.stringify({ platform: os.platform(), arch: os.arch(), cpu: os.cpus()[0].model,
    node: process.version, viewport, deviceScaleFactor: 2, reducedMotion: options.reducedMotion,
    environments }, null, 2));
})().catch((error) => { console.error(error); process.exitCode = 1; });
