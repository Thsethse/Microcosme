const assert = require("node:assert/strict");

module.exports = async function verifyMP06(browser, origin, prefix = "/Microcosme") {
  const { initial, advance } = await import("./mp05-fixture.mjs");
  const { snapshot } = await import("../preview/mp05-dev/story.mjs");
  const fixture = initial({ seed: 1984, site: "lisiere" });
  advance(fixture.world, 45);
  fixture.world.state.people[5].body.water = 8;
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
  const menu = async (open) => {
    if (await el("game-menu").isVisible() !== open) await click("menu-toggle");
  };
  const fits = () => page.waitForFunction(() => {
    const rect = document.getElementById("map").getBoundingClientRect();
    const canvas = document.getElementById("forest");
    return document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight &&
      rect.x === 0 && rect.y === 0 && rect.width === innerWidth && Math.abs(rect.height - innerHeight) <= 1 &&
      Math.abs(canvas.width / canvas.height - rect.width / rect.height) < .003;
  });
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
    await menu(true);
    await el("import").setInputFiles({ name: "mp05.json", mimeType: "application/json", buffer: Buffer.from(raw) });
    await page.waitForFunction(() => document.getElementById("status").textContent === "Copie restaurée en pause.");
    await menu(false);
    await fits();
    assert.equal(await current(), raw);
    assert.equal(await strip().count(), 6);
    assert.equal((await observe()).following, null);
    assert.match(await el("ambient-alert").textContent(), /Éloïse · soif critique/);
    assert(await el("actor-signal").isHidden());
    await el("ambient-alert").tap();
    await el("alert-list").getByRole("button", { name: /Éloïse/ }).tap();
    assert.match(await el("alert-detail").textContent(), /Hydratation · 8/);
    assert.equal((await observe()).following, null);
    await el("ambient-alert").tap();
    await menu(true);
    await el("contemplate").tap();
    assert(await el("portrait-strip").isHidden());
    assert(await el("ambient-alert").isVisible());
    await el("ambient-alert").tap();
    await el("alert-list").getByRole("button", { name: /Éloïse/ }).tap();
    assert.equal((await observe()).following, null);
    await el("alert-list").getByRole("button", { name: "Rejoindre sur la carte" }).tap();
    assert.equal((await observe()).following, await selected(strip().last()));
    await click("stop-follow");
    assert.match(await el("clock").textContent(), /08 h 45 · Jour · Pause/);
    assert.match(await el("fog-key").textContent(), /cumulées/);
    await click("toggle-roster");
    assert(await el("residents").isHidden());
    await click("toggle-roster");
    const id = await selected(strip().first());
    await strip().first().tap();
    assert.equal((await observe()).following, id);
    assert(await el("explanation").isHidden());
    await el("signal-intent").tap();
    assert(await el("explanation").isVisible());
    assert.match(await el("motive").textContent(), / à J1/);
    assert(await el("causal-panel").locator("dl").isHidden());
    await el("causal-panel").locator("summary").tap();
    assert(await el("causal-panel").locator("dl").isVisible());
    assert.match(await el("fog-key").textContent(), /Alix/);
    await click("close-subject");
    assert(await el("subject-panel").isHidden());
    assert.equal((await observe()).following, id);
    await click("inspect-follow");
    await menu(true);
    await click("fog");
    assert(await el("knowledge-layer").isHidden());
    await click("fog");
    assert(await el("knowledge-layer").isVisible());
    await menu(false);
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
    const beforePinch = (await observe()).camera.zoom;
    await el("map").evaluate((map) => {
      const r = map.getBoundingClientRect();
      const pointer = (kind, id, x) => map.dispatchEvent(new PointerEvent(kind, {
        pointerId: id, clientX: r.x + r.width * x, clientY: r.y + r.height * .6,
        pointerType: "touch", bubbles: true,
      }));
      pointer("pointerdown", 1, .41);
      pointer("pointerdown", 2, .59);
      pointer("pointermove", 1, .34);
      pointer("pointermove", 2, .66);
      pointer("pointerup", 1, .34);
      pointer("pointerup", 2, .66);
    });
    const afterPinch = await observe();
    assert.equal(afterPinch.following, actor);
    assert.equal(afterPinch.suspended, false);
    assert(afterPinch.camera.zoom > beforePinch);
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
    await page.locator('.body-topics [data-body-topic="aptitudes"]').click();
    assert.match(await el("topic-facts").textContent(), /3 cases/);
    await page.locator('.body-topics [data-body-topic="etat"]').click();
    assert.equal(await el("person-reserves").locator("meter").count(), 4);
    assert(await el("person-technical").isHidden());
    await el("person-values").locator("summary").tap();
    assert(await el("person-technical").isVisible());
    await page.locator('.body-topics [data-body-topic="savoir"]').tap();
    assert.match(await el("person-knowledge").textContent(), /Éléments identifiés/);
    await page.locator('.body-topics [data-body-topic="vecu"]').click();
    assert(await el("person-chronicle").isVisible());
    assert.equal(await current(), raw);
    await click("close-person");
    await el("person-scene").waitFor({ state: "hidden" });
    assert.deepEqual(await observe(), beforeScene);

    const profiles = {
      fixe: stats(await page.evaluate(() => MicrocosmeMesures.frames(1800))),
    };
    const samples = () => page.evaluate(() => MicrocosmeMesures.samples);
    let speed = 1;
    for (const planned of [1, 4, 10]) {
      if (speed === 1 && planned === 4) {
        await click("speed");
        assert.match(await el("speed").textContent(), /×2/);
        await click("speed");
        speed = 4;
      } else if (planned === 10) {
        await click("speed");
        assert.match(await el("speed").textContent(), /×10 · expérimental/);
        speed = 10;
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
      if (planned === 4) {
        const before = await observe();
        await click("open-person");
        await el("person-scene").waitFor();
        const captured = await observe();
        assert.equal(captured.speed, 4);
        assert.equal(captured.following, before.following);
        const frozen = await current();
        await page.waitForTimeout(300);
        assert.equal(await current(), frozen);
        await click("close-person");
        await page.waitForFunction(() => MicrocosmeMesures.observation().running);
        assert.equal((await observe()).speed, 4);
      }
      if (planned !== 10) await click("play");
    }
    await click("open-person");
    await el("person-scene").waitFor();
    const frozen = await current();
    await page.waitForTimeout(600);
    assert.equal(await current(), frozen);
    assert.equal((await observe()).running, false);
    await click("close-person");
    await page.waitForFunction(() => MicrocosmeMesures.observation().running);
    assert.equal((await observe()).speed, 10);
    await el("play").getByText("Mettre en pause", { exact: true }).click();
    assert.equal((await observe()).running, false);
    await menu(true);
    const saved = await current();
    await click("save");
    await el("status").getByText("Partie sauvegardée.").waitFor();
    assert.equal(await current(), saved);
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
    assert.equal((await observe()).speed, 10);
    profiles.restauration = (await samples()).restaurationInitiale;
    for (const viewport of [{ width: 820, height: 1180 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      await page.waitForFunction(() => Math.abs(document.getElementById("map").getBoundingClientRect().height - innerHeight) <= 1);
      await fits();
      assert(await el("minimap").isVisible());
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
    await menu(true);
    await click("contemplate");
    assert(await el("portrait-strip").isHidden());
    assert(await el("map").isVisible());
    assert.equal(await page.locator(".local-event:visible").count(), 0);
    await menu(true);
    await click("contemplate");
    assert(await el("portrait-strip").isVisible());
    assert.match(await el("speed").textContent(), /×10 · expérimental/);
    assert.equal((await observe()).speed, 10);
    await click("speed");
    assert.equal((await observe()).speed, 1);

    const canopy = initial();
    advance(canopy.world, 1);
    const hiddenActor = canopy.world.state.people[0];
    hiddenActor.pos = 681; // Passable tile just behind the tree at (33, 27).
    hiddenActor.intention = null;
    const behindTree = snapshot(canopy);
    await page.setViewportSize({ width: 1180, height: 820 });
    await menu(true);
    await el("import").setInputFiles({ name: "arbre.json", mimeType: "application/json", buffer: Buffer.from(behindTree) });
    await page.waitForFunction(() => JSON.parse(MicrocosmeMesures.snapshot()).autonomy.actors[0].pos === 681);
    assert.equal(await page.evaluate(() => MicrocosmeMesures.resources().clearedObjects), 0);
    await strip().first().tap();
    await page.waitForFunction(() => MicrocosmeMesures.resources().clearedObjects > 0);
    assert.equal(await current(), behindTree);
    await click("stop-follow");
    await page.waitForFunction(() => MicrocosmeMesures.resources().clearedObjects === 0);
    assert.equal(await current(), behindTree);

    const drinking = initial();
    const drinker = drinking.world.state.people[0];
    drinker.pos = drinking.world.state.resources["source-lisiere"].cell;
    drinker.body.water = 5;
    advance(drinking.world, 1);
    await menu(true);
    await el("import").setInputFiles({ name: "boisson.json", mimeType: "application/json", buffer: Buffer.from(snapshot(drinking)) });
    await page.waitForFunction(() => JSON.parse(MicrocosmeMesures.snapshot()).autonomy.actors[0].intention?.task === "drink");
    await strip().first().tap();
    await el("signal-progress").waitFor();
    assert.match(await el("signal-execution").textContent(), /Boire/);
    assert.equal(await el("signal-progress").evaluate((gauge) => gauge.max), 5);
    assert.equal(await el("signal-progress").evaluate((gauge) => gauge.value), 0);
    // The following tick can already start another drink while the first
    // result remains visible. Observe the completion at its own clock tick.
    const { O01 } = await import("../preview/mp06-dev/profile.mjs");
    const now = Date.now();
    await page.clock.install({ time: now });
    await page.clock.pauseAt(now + 1000);
    await click("play");
    await page.clock.runFor(O01.stepMs);
    assert.equal(await el("signal-progress").evaluate((gauge) => gauge.value), 1);
    await page.clock.runFor(4 * O01.stepMs);
    assert.match(await el("signal-result").textContent(), /A bu de l’eau/);
    assert(await el("signal-result").isVisible());
    assert(await el("signal-progress").isHidden());
    await click("play");
    await page.clock.runFor(1000);
    assert(await el("signal-result").isVisible());
    await page.clock.runFor(O01.notificationMs - 1000);
    assert(await el("signal-result").isHidden());
    await page.clock.resume();

    const lightAtHour = async (hour, phase) => {
      const session = initial();
      advance(session.world, (hour >= 8 ? hour - 8 : hour + 16) * 60);
      await menu(true);
      await el("import").setInputFiles({ name: "lumiere.json", mimeType: "application/json", buffer: Buffer.from(snapshot(session)) });
      await page.waitForFunction(({ hour, phase }) =>
        document.getElementById("clock").textContent.includes(String(hour).padStart(2, "0") + " h 00 · " + phase), { hour, phase });
      await menu(false);
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      return page.evaluate(() => Number(getComputedStyle(document.getElementById("world")).getPropertyValue("--world-light")));
    };
    const noon = await lightAtHour(12, "Jour");
    const dusk = await lightAtHour(19, "Crépuscule");
    const night = await lightAtHour(23, "Nuit");
    const dawn = await lightAtHour(7, "Aube");
    assert(noon > dusk && dusk > night && noon > dawn && dawn > night && night >= .75);
    assert.deepEqual(errors, []);
    console.log(`${browser.browserType().name()} ${browser.version()} MP06 · E01–E05, pause, ressources, brouillard et reprise · images ms ${JSON.stringify(profiles)}`);
  } finally {
    await context.close();
  }
};
