const assert = require("node:assert/strict");

module.exports = async function verifyMP06(browser, origin, prefix = "/Microcosme") {
  const { initial, advance } = await import("./mp05-fixture.mjs");
  const { snapshot } = await import("../preview/mp05-dev/story.mjs");
  const fixture = initial({ seed: 1984, site: "lisiere" });
  advance(fixture.world, 45);
  const raw = snapshot(fixture);
  const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, deviceScaleFactor: 2 });
  const errors = [];
  const page = await context.newPage();
  const url = origin + prefix + "/preview/mp06-dev/?mesures";
  page.setDefaultTimeout(18000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  const el = (id) => page.locator("#" + id);
  const click = (id) => el(id).click();
  const observe = () => page.evaluate(() => MicrocosmeMesures.observation());
  const current = () => page.evaluate(() => MicrocosmeMesures.snapshot());
  const ready = () => page.waitForFunction(() => window.MicrocosmeMesures);
  const strip = () => el("residents").locator("button");
  const selected = (button) => button.getAttribute("data-resident");
  const stats = (values) => {
    const sorted = [...values].sort((a, b) => a - b);
    const at = (p) => sorted[Math.ceil(sorted.length * p) - 1];
    return { n: sorted.length, median: at(.5), p95: at(.95), max: sorted.at(-1) };
  };

  try {
    await page.goto(url);
    await ready();
    assert.equal(await page.locator(".platform").count(), 6);
    await el("import").setInputFiles({ name: "mp05.json", mimeType: "application/json", buffer: Buffer.from(raw) });
    await el("status").getByText("Copie restaurée en pause.").waitFor();
    assert.equal(await current(), raw);
    assert.equal(await strip().count(), 6);
    assert.equal((await observe()).following, null);
    assert.match(await el("clock").textContent(), /08 h 45 · Jour · Pause/);
    assert.match(await el("fog-key").textContent(), /cumulées/);
    await click("toggle-roster");
    assert(await el("residents").isHidden());
    await click("toggle-roster");
    const id = await selected(strip().first());
    await strip().first().tap();
    assert.equal((await observe()).following, id);
    assert.match(await el("fog-key").textContent(), /Alix/);
    await click("fog");
    assert(await el("knowledge-layer").isHidden());
    await click("fog");
    assert(await el("knowledge-layer").isVisible());
    await click("edge");
    const berry = page.locator('#resource-targets [data-resource="arbuste-lisiere-1"]');
    await berry.tap();
    assert.match(await el("objective-facts").textContent(), /Stock actuel8 \/ 8/);
    assert.match(await el("objective-facts").textContent(), /14 h 00/);
    assert.match(await el("individual-facts").textContent(), /Relevé actuel indisponible/);
    assert.equal((await observe()).following, id);
    assert.equal(await current(), raw);
    await click("close-element");
    await click("home");

    const pawn = page.locator("#targets .target:visible").first();
    const actor = await selected(pawn);
    await pawn.tap();
    assert.equal((await observe()).following, actor);
    const drag = () => el("map").evaluate((map) => {
      const r = map.getBoundingClientRect();
      const pointer = (kind, x) => map.dispatchEvent(new PointerEvent(kind, {
        pointerId: 7, clientX: r.x + r.width * x, clientY: r.y + r.height * .6,
        pointerType: "touch", bubbles: true,
      }));
      pointer("pointerdown", .48);
      pointer("pointermove", .65);
      pointer("pointerup", .65);
    });
    await drag();
    assert.equal((await observe()).following, actor);
    assert.equal((await observe()).suspended, true);
    await click("zoom-in");
    assert.equal((await observe()).following, actor);
    const beforeScene = await observe();
    await click("open-person");
    await el("person-scene").waitFor();
    await page.locator('.body-topics [data-body-topic="sight"]').click();
    assert.match(await el("topic-facts").textContent(), /3 cases/);
    assert.equal(await current(), raw);
    await click("close-person");
    await el("person-scene").waitFor({ state: "hidden" });
    assert.deepEqual(await observe(), beforeScene);

    const profiles = {
      fixe: stats(await page.evaluate(() => MicrocosmeMesures.frames(1800))),
    };
    const samples = () => page.evaluate(() => MicrocosmeMesures.samples);
    let speed = 1;
    for (const planned of [1, 4]) {
      if (speed !== planned) {
        await click("speed");
        assert.match(await el("speed").textContent(), /×2/);
        await click("speed");
        speed = 4;
      }
      const before = (await samples()).pasSimulation?.length ?? 0;
      await click("play");
      const frames = page.evaluate(() => MicrocosmeMesures.frames(3000));
      await click("home");
      await click("zoom-out");
      await drag();
      await click("edge");
      await berry.tap();
      assert.equal((await observe()).running, true);
      assert.equal((await observe()).following, actor);
      await click("close-element");
      profiles[planned] = { images: stats(await frames),
        simulation: stats((await samples()).pasSimulation.slice(before)) };
      if (planned === 1) await click("play");
    }
    await click("open-person");
    await el("person-scene").waitFor();
    const frozen = await current();
    await page.waitForTimeout(600);
    assert.equal(await current(), frozen);
    assert.equal((await observe()).running, false);
    await click("close-person");
    await page.waitForFunction(() => MicrocosmeMesures.observation().running);
    assert.equal((await observe()).speed, 4);
    await click("play");
    await click("save");
    await el("status").getByText("Partie sauvegardée.").waitFor();
    const saved = await current();
    profiles.stockage = stats((await samples()).validationÉcriture);
    profiles.octets = Buffer.byteLength(saved);
    const objects = await page.evaluate(() => MicrocosmeMesures.resources());
    profiles.rendu = { assets: objects.assets, caches: objects.groundCaches, dom: objects.dom,
      dessins: objects.drawings.entries, tas: objects.heap };
    await page.reload();
    await ready();
    assert.equal(await current(), saved);
    assert.equal((await observe()).following, actor);
    assert.equal((await observe()).running, false);
    profiles.restauration = (await samples()).restaurationInitiale;
    for (const viewport of [{ width: 820, height: 1180 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await click("open-person");
      await el("person-scene").waitFor();
      assert(await page.evaluate(() => {
        const rect = document.getElementById("person-scene").getBoundingClientRect();
        return rect.left >= 0 && rect.right <= innerWidth;
      }));
      await click("close-person");
      await el("person-scene").waitFor({ state: "hidden" });
    }
    await click("stop-follow");
    assert.equal((await observe()).following, null);
    assert.match(await el("fog-key").textContent(), /cumulées/);
    await click("speed");
    await click("speed");
    await click("speed");
    assert.equal((await observe()).speed, 1);
    await page.goto(url + "&essai-x10");
    await ready();
    assert.equal(await current(), saved);
    for (let i = 0; i < 3; i++) await click("speed");
    assert.match(await el("speed").textContent(), /×10 · essai QT06/);
    assert.equal((await observe()).speed, 10);
    assert.deepEqual(errors, []);
    console.log(`${browser.browserType().name()} ${browser.version()} MP06 · E01–E05, pause, ressources, brouillard et reprise · images ms ${JSON.stringify(profiles)}`);
  } finally {
    await context.close();
  }
};
