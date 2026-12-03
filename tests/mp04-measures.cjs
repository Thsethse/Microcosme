/* Serve the repository statically, then run node tests/mp04-measures.cjs BASE_URL. */
const assert = require("node:assert/strict");
const os = require("node:os");
const { execFileSync } = require("node:child_process");
const { chromium, webkit } = require("playwright");

const origin = process.argv[2] ?? "http://127.0.0.1:8765";
const url = origin + "/preview/mp04-dev/?mesures";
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

async function measure(browser, number) {
  const viewport = { width: 1180, height: 820 };
  const ctx = await browser.newContext({ viewport, hasTouch: true, deviceScaleFactor: 2 });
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
    const bytesGenèse = await page.evaluate(() => new Blob([MicrocosmeMesures.snapshot()]).size);
    await click("first-breath");
    await page.locator("#skip-breath").waitFor();
    await click("play");
    await click("skip-breath");
    const atBirth = await snapshot();
    assert.equal(atBirth.world.people.length, 6);
    const coldResources = await resources();
    const fixed = await frames(2600);
    const row = page.locator("#residents button");
    await row.nth(0).click();
    await row.nth(1).click();
    await row.nth(0).click();
    await click("follow");
    const integrated = {};
    for (const speed of [1, 4]) {
      if (speed === 4) await click("speed");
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
      integrated[speed] = { frames: distribution(await frameData) };
      await click("play");
      integrated[speed].ticks = distribution((await samples()).pasSimulation.slice(before));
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
    await click("save");
    await page.getByText("Partie sauvegardée.", { exact: true }).waitFor();
    const final = await snapshot();
    await page.reload();
    await wait();
    assert.deepEqual(await snapshot(), final);
    const reread = await samples();
    return {
      series: number, viewport, DPR: 2, motion: "no-preference",
      étatFixe: distribution(fixed), intégré: integrated,
      gestes: Object.fromEntries(Object.entries(warm).map(([key, data]) => [key, distribution(data)])),
      durées: Object.fromEntries(Object.entries(before).map(([key, data]) => [key, distribution(data)])),
      brutes: {
        ...before, restaurationInitiale: reread.restaurationInitiale, prochaineApparition: reread.premièreApparition,
      },
      taillesOctets: { genèse: bytesGenèse, monde: bytesMonde },
      ressourcesÀLaNaissance: coldResources, ressourcesAprèsGestes: sampleResources,
      reprisePause: true,
    };
  } finally {
    await ctx.close();
  }
}

(async () => {
  const result = {
    revision: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    host: { platform: os.platform(), release: os.release(), arch: os.arch(), cpu: os.cpus()[0].model,
      availableParallelism: os.availableParallelism(), totalMemory: os.totalmem(), node: process.version },
    engines: {},
  };
  for (const type of engines) {
    const options = { headless: true };
    if (type === chromium) options.args = ["--enable-precise-memory-info"];
    const browser = await type.launch(options);
    try {
      const runs = [];
      for (const index of [1, 2, 3]) runs.push(await measure(browser, index));
      result.engines[type.name()] = { version: browser.version(), runs };
    } finally {
      await browser.close();
    }
  }
  console.log(JSON.stringify(result, null, 2));
})().catch((error) => { console.error(error); process.exitCode = 1; });
