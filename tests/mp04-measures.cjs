/* Serve the repository statically, then run node tests/mp04-measures.cjs BASE_URL. */
const assert = require("node:assert/strict");
const os = require("node:os");
const { execFileSync } = require("node:child_process");
const { chromium, webkit } = require("playwright");

const origin = process.argv[2] ?? "http://127.0.0.1:8765";
const autonomy = process.env.MP05 === "1";
const sanctuary = autonomy || process.env.MP04_EDITION === "r02";
const entry = autonomy ? "mp05-dev" : sanctuary ? "mp04-r02-dev" : "mp04-dev";
const saveDatabase = autonomy ? "microcosme-mp05-r01" : sanctuary ? "microcosme-mp04-r02" : "microcosme-mp04-r01";
const url = origin + "/preview/" + entry + "/?mesures";
const engines = [chromium, webkit].filter((type) =>
  !process.env.BROWSERS || process.env.BROWSERS.split(",").includes(type.name()));

function distribution(values) {
  const x = [...values].sort((a, b) => a - b);
  const at = (p) => Math.round(x[Math.max(0, Math.ceil(p * x.length) - 1)] * 1000) / 1000;
  return { n: x.length, median: at(.5), p95: at(.95), max: at(1) };
}

async function gestures(page, pinch) {
  return page.evaluate(async (twoFingers) => {
    const start = performance.now();
    const map = document.querySelector("#map");
    const { left, top, width, height } = map.getBoundingClientRect();
    const x = left + width * .5;
    const y = top + height * .48;
    function event(type, pointerId, clientX, clientY) {
      map.dispatchEvent(new PointerEvent(type, {
        pointerId, clientX, clientY, pointerType: "touch", bubbles: true,
      }));
    }
    event("pointerdown", 11, x - 50, y);
    if (twoFingers) event("pointerdown", 12, x + 50, y);
    event("pointermove", 11, x - (twoFingers ? 67 : 17), y + 11);
    if (twoFingers) event("pointermove", 12, x + 67, y - 10);
    event("pointerup", 11, x - 67, y);
    if (twoFingers) event("pointerup", 12, x + 67, y);
    return new Promise((resolve) => requestAnimationFrame(() => resolve(performance.now() - start)));
  }, pinch);
}

function fixInitialRandomness() {
  let state = 0x7f21ea93;
  // Fix the history ID, the initial RNG and the naming and appearance draws.
  // The actual engine continues deciding through its own saved RNG.
  crypto.getRandomValues = (buffer) => {
    for (let i = 0; i < buffer.length; i++) {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      buffer[i] = state >>> 0;
    }
    return buffer;
  };
}

async function coldReopen(browser, options, story, run) {
  const context = await browser.newContext(options);
  try {
    const page = await context.newPage();
    await page.goto(origin + "/preview/mp04-dev/genesis.css");
    await page.evaluate(({ story, saveDatabase }) => new Promise((resolve, reject) => {
      const open = indexedDB.open(saveDatabase, 1);
      open.onerror = () => reject(open.error);
      open.onupgradeneeded = () => {
        for (const store of ["stories", "snapshots", "selection"]) open.result.createObjectStore(store);
      };
      open.onsuccess = () => {
        const db = open.result;
        const commit = db.transaction(["stories", "snapshots", "selection"], "readwrite");
        commit.oncomplete = () => { db.close(); resolve(); };
        commit.onabort = () => reject(commit.error);
        const { id, phase, event } = story.base ?? story;
        commit.objectStore("stories").put({ id, revision: 1, phase, place: event.place, savedAt: 1 }, id);
        commit.objectStore("snapshots").put({ revision: 1, raw: JSON.stringify(story), backup: null }, id);
        commit.objectStore("selection").put(id, "active");
      };
    }), { story, saveDatabase });
    await page.goto(url);
    await page.waitForFunction(() => window.MicrocosmeMesures?.samples.premièreApparition);
    const reopened = await page.evaluate(() => ({
      clock: document.querySelector("#clock").textContent,
      story: JSON.parse(MicrocosmeMesures.snapshot()),
      readings: MicrocosmeMesures.samples,
    }));
    assert.match(reopened.clock, /Pause/);
    assert.deepEqual(reopened.story, story);
    return run ? await run(page, reopened.readings) : reopened.readings;
  } finally {
    await context.close();
  }
}

async function prepareSanctuary(page, click) {
  for (let i = 0; i < 6; i++) {
    await page.locator(`[data-slot="${i}"]`).click();
    await page.locator('#matter-options [data-matter="terre"]').click();
    if (i === 0) await click("manual-f");
    else await click("generate");
    await page.locator("#founder-name").fill(i ? "Soline" : "Aube");
    if (i === 1) {
      await page.locator('[data-family="pigment"]').click();
      await page.getByRole("slider", { name: "Pigmentation", exact: true }).evaluate((slider) => {
        slider.value = "42";
        slider.dispatchEvent(new Event("input", { bubbles: true }));
        slider.dispatchEvent(new Event("change", { bubbles: true }));
      });
    }
    await click("validate-founder");
  }
  await click("after-overview");
  await click("save");
  await page.getByText("Partie sauvegardée.", { exact: true }).waitFor();
  const bytes = await page.evaluate(() => new Blob([MicrocosmeMesures.snapshot()]).size);
  await click("ritual");
  await page.locator("#land-panel").waitFor();
  await page.locator('[data-place="lisiere"]').click();
  return bytes;
}

async function measure(browser, number) {
  const viewport = { width: 1180, height: 820 };
  const options = { viewport, hasTouch: true, deviceScaleFactor: 2 };
  const ctx = await browser.newContext(options);
  await ctx.addInitScript(fixInitialRandomness);
  const page = await ctx.newPage();
  const click = (id) => page.locator("#" + id).click();
  const wait = () => page.waitForFunction(() => Boolean(window.MicrocosmeMesures));
  const snapshot = () => page.evaluate(() => JSON.parse(MicrocosmeMesures.snapshot()));
  const samples = () => page.evaluate(() => MicrocosmeMesures.samples);
  const resources = () => page.evaluate(() => MicrocosmeMesures.resources());
  const frames = (ms) => page.evaluate((duration) => MicrocosmeMesures.frames(duration), ms);
  const warm = { "glisser ×1": [], "pincer ×1": [], "glisser ×4": [], "pincer ×4": [] };
  try {
    page.on("dialog", (dialog) => dialog.accept());
    await page.goto(url);
    await wait();
    let bytesGenèse;
    if (sanctuary) bytesGenèse = await prepareSanctuary(page, click);
    else {
      await page.locator("[data-place=lisiere]").click();
      await click("to-founders");
      await page.locator('[data-slot="0"]').click();
      await click("manual-f");
      await page.locator("#founder-name").fill("Aube");
      await page.locator("#matter").selectOption("terre");
      await page.locator('[data-slot="1"]').click();
      await click("generate");
      await click("generate-name");
      await page.locator("#matter").selectOption("bois");
      const body = await page.locator("#appearance-editor > fieldset").getByLabel("Pigmentation", { exact: true }).inputValue();
      await page.locator("#appearance-editor > fieldset").getByLabel("Pigmentation", { exact: true }).fill(Number(body) > 50 ? "40" : "60");
      await page.locator("#appearance-editor > fieldset").getByLabel("Pigmentation", { exact: true }).press("Tab");
      await click("fill");
      await click("to-summary");
      await click("back-founders");
      await click("to-summary");
      await click("save");
      await page.getByText("Partie sauvegardée.", { exact: true }).waitFor();
      bytesGenèse = await page.evaluate(() => new Blob([MicrocosmeMesures.snapshot()]).size);
    }
    await page.evaluate(() => {
      const skip = document.querySelector("#skip-breath");
      const observer = new MutationObserver(() => {
        if (skip.hidden) return;
        observer.disconnect();
        document.querySelector("#play").click();
        skip.click();
        window.benchBirthPaused = true;
      });
      observer.observe(skip, { attributeFilter: ["hidden"] });
    });
    await click("first-breath");
    await page.waitForFunction(() => window.benchBirthPaused);
    const atBirth = await snapshot();
    const foundingWorld = (atBirth.base ?? atBirth).world;
    assert.equal(foundingWorld.people.length, 6);
    assert.equal(foundingWorld.hour, 8);
    if (autonomy) assert.equal(atBirth.autonomy.time, 480);
    const coldResources = await resources();
    const fixed = await frames(2600);
    const row = page.locator("#residents button");
    await row.nth(0).click();
    await row.nth(1).click();
    await row.nth(0).click();
    const [ficheFroide, autreFicheFroide, ficheChaude] = (await samples()).inspection;
    await click("follow");
    const integrated = {};
    for (const speed of [1, 4]) {
      if (speed === 4) {
        await click("speed");
        if (autonomy) await click("speed");
      }
      const before = (await samples()).pasSimulation?.length ?? 0;
      await click("play");
      const frameData = frames(3300);
      for (let i = 0; i < 8; i++) {
        warm[`glisser ×${speed}`].push(await gestures(page, false));
        warm[`pincer ×${speed}`].push(await gestures(page, true));
        await row.nth(i % 6).click();
        await click("follow");
        if (i === 3) await click("save");
      }
      if (speed === 4) await click("remove-field");
      const imageIntervals = await frameData;
      await click("play");
      const tickTimes = (await samples()).pasSimulation.slice(before);
      integrated[speed] = {
        frames: distribution(imageIntervals), ticks: distribution(tickTimes), imageIntervals, tickTimes,
      };
    }
    const before = await samples();
    const bytesMonde = await page.evaluate(() => new Blob([MicrocosmeMesures.snapshot()]).size);
    const sampleResources = await resources();
    const visibility = await page.evaluate(async () => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      document.dispatchEvent(new Event("visibilitychange"));
      const clock = document.querySelector("#clock").textContent;
      delete document.hidden;
      return clock;
    });
    assert.match(visibility, /Pause/);
    const written = before.validationÉcriture.length;
    await click("save");
    await page.waitForFunction((count) => MicrocosmeMesures.samples.validationÉcriture.length > count, written);
    const final = await snapshot();
    await page.reload();
    await wait();
    await page.waitForFunction(() => MicrocosmeMesures.samples.premièreApparition);
    assert.deepEqual(await snapshot(), final);
    const reread = await samples();
    const cold = await coldReopen(browser, options, final);
    return {
      series: number, viewport, DPR: 2, motion: "no-preference",
      étatFixe: distribution(fixed), intervallesÉtatFixe: fixed, intégré: integrated,
      gestesBruts: warm, ficheFroide: [ficheFroide, autreFicheFroide], ficheChaude: [ficheChaude],
      repriseÀFroid: cold, repriseÀChaud: reread,
      gestes: Object.fromEntries(Object.entries(warm).map(([key, data]) => [key, distribution(data)])),
      durées: Object.fromEntries(Object.entries(before).map(([key, data]) => [key, distribution(data)])),
      brutes: before,
      taillesOctets: { genèse: bytesGenèse, monde: bytesMonde },
      ressourcesÀLaNaissance: coldResources, ressourcesAprèsGestes: sampleResources,
      reprisePause: true,
    };
  } finally {
    await ctx.close();
  }
}

async function measureMature(browser, story) {
  const options = { viewport: { width: 1180, height: 820 }, hasTouch: true, deviceScaleFactor: 2 };
  return coldReopen(browser, options, story, async (page, cold) => {
    const click = (id) => page.locator("#" + id).click();
    const counts = () => page.evaluate(() => MicrocosmeMesures.resources());
    const row = page.locator("#residents button");
    await row.first().click();
    await click("follow");
    await click("speed");
    await click("speed");
    await click("play");
    const frames = page.evaluate(() => MicrocosmeMesures.frames(5000));
    for (let i = 1; i <= 3; i++) {
      await gestures(page, i > 1);
      await row.nth(i).click();
      await click("follow");
      await click("save");
      await page.waitForFunction((count) => MicrocosmeMesures.samples.validationÉcriture?.length >= count, i);
    }
    const intervals = await frames;
    await click("play");
    const resourcesBefore = await counts();
    for (let i = 0; i < 3; i++) {
      await click("leave-story");
      await click("continue-story");
    }
    const after = await page.evaluate(() => ({
      clock: document.getElementById("clock").textContent,
      samples: MicrocosmeMesures.samples,
    }));
    assert.match(after.clock, /Pause/);
    const resourcesAfter = await counts();
    for (const key of ["assets", "groundCaches", "objects", "dom"]) {
      assert.equal(resourcesAfter[key], resourcesBefore[key]);
    }
    return {
      initialBytes: Buffer.byteLength(JSON.stringify(story)), cold,
      frames: distribution(intervals), intervals,
      simulation: distribution(after.samples.pasSimulation),
      serialize: distribution(after.samples.sérialisation),
      write: distribution(after.samples.validationÉcriture),
      raw: after.samples, resourcesBefore, resourcesAfter,
    };
  });
}

(async () => {
  const result = {
    entry, saveDatabase,
    revision: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    host: { platform: os.platform(), release: os.release(), arch: os.arch(), cpu: os.cpus()[0].model,
      availableParallelism: os.availableParallelism(), totalMemory: os.totalmem(), node: process.version },
    engines: {},
  };
  let mature;
  if (autonomy) {
    const { initial, advance } = await import("./mp05-fixture.mjs");
    const { snapshot } = await import("../preview/mp05-dev/story.mjs");
    const session = initial();
    advance(session.world, 7 * 1440);
    mature = JSON.parse(snapshot(session));
  }
  for (const type of engines) {
    const options = { headless: true };
    if (type === chromium) options.args = ["--enable-precise-memory-info"];
    const browser = await type.launch(options);
    try {
      const runs = [];
      if (!autonomy || process.env.MP05_MATURE_ONLY !== "1") {
        for (const index of [1, 2, 3]) runs.push(await measure(browser, index));
      }
      result.engines[type.name()] = { version: browser.version(), runs };
      if (mature) result.engines[type.name()].mature = await measureMature(browser, mature);
    } finally {
      await browser.close();
    }
  }
  console.log(JSON.stringify(result, null, 2));
})().catch((error) => { console.error(error); process.exitCode = 1; });
