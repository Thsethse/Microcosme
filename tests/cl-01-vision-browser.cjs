const assert = require("node:assert/strict");

module.exports = async function verifyVision(browser, base) {
  const page = await browser.newPage({ viewport: { width: 820, height: 1180 },
    isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  page.setDefaultTimeout(7500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const el = (selector) => page.locator(selector);
  const act = (key) => el(`[data-act="${key}"]`);
  const skill = (key) => el(`[data-act="skill"][data-value="${key}"]`);
  const portrait = (i) => el(".portrait").nth(i);
  const clock = () => el("#time").textContent();
  const settle = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  const power = () => el("#divine-power").textContent();
  const total = () => el("#divine-total").textContent();
  const dialog = el("#dialog");
  const collect = act("collect");
  const landmark = (id) => el(`[data-landmark="${id}"]`);
  const bearing = (id) => el(`[data-bearing="${id}"]`);
  const pause = act("pause");
  async function load(raw) {
    await el("#import-file").setInputFiles({ name: "vision.json", mimeType: "application/json", buffer: Buffer.from(raw) });
    await el("#world").waitFor();
    await settle();
  }
  async function anchored() {
    await settle();
    const [center, north, south, east, west] = await Promise.all([
      el('.landmark[aria-pressed=true]'), ...["N", "S", "E", "O"].map(bearing),
    ].map(async (item) => {
      const box = await item.boundingBox();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    }));
    assert.ok(Math.abs((north.y + south.y) / 2 - center.y) < 1 && north.y < center.y);
    assert.ok(Math.abs((east.x + west.x) / 2 - center.x) < 1 && east.x > center.x);
    return center;
  }
  try {
    await page.goto(base + "/preview/cl-01-vision/");
    const fixtures = await page.evaluate(async () => {
      const ed = await import("./story.mjs");
      function game(seed, minutes = 0) {
        let i = 0;
        const g = ed.birth(ed.prepare({ seed, rngState: seed + 1, id: seed.toString(16).padStart(32, "0"),
          allocate: () => (seed * 64 + ++i).toString(16).padStart(32, "0") }));
        for (let t = 0; t < minutes; t++) g.world.step();
        return g;
      }
      const raw = (g, paused = true, speed = 1) => ed.snapshot(g, { paused, speed, remaining: 500 / speed });
      const first = game(1, 80);
      const actor = first.world.state.people[5];
      const api = first.world.guidance.prayerWorkshop;
      const marks = api.landmarks(actor.id).map((mark) => mark.id);
      const initial = raw(first);
      // Éloïse is already at a spring. Use Aube, whose need persists while the player taps at ×10.
      const prayer = game(2, 80);
      prayer.world.state.people[1].body.water = 10;
      prayer.world.step();
      const direction = game(2, 80);
      const target = direction.world.state.people[1];
      const start = raw(direction);
      const settings = { landmark: "arbuste-3", direction: "E", hours: 2 };
      const workshop = direction.world.guidance.prayerWorkshop;
      const cost = workshop.quote(target.id, "vision", settings).cost;
      workshop.create(target.id, "vision", settings, null, "marche");
      for (let i = 0; i < 50; i++) direction.world.step();
      const walking = raw(direction);
      target.body.water = 1;
      direction.world.step();
      const interrupted = raw(direction);
      const gifts = game(2);
      for (const p of gifts.world.state.people.slice(0, 2)) {
        p.body.water = 30;
        gifts.world.guidance.prayerWorkshop.create(p.id, "gift", { need: "water", amount: 3 }, null, "gift" + p.id);
      }
      for (let i = 0; i < 11; i++) gifts.world.step();
      gifts.world.state.people[2].body.water = 10;
      gifts.world.step();
      const before = raw(gifts);
      gifts.world.step();
      const pending = raw(gifts);
      const thanks = [];
      for (const [mode, seed, index, minutes, params] of [
        ["sign", 1, 0, 0, { destination: 179 }], ["vision", 2, 1, 80, settings],
        ["exaltation", 1, 0, 0, { capacity: "speed", intensity: 30, hours: 2 }],
      ]) {
        const g = game(seed, minutes);
        const api = g.world.guidance.prayerWorkshop;
        api.create(g.world.state.people[index].id, mode, params, null, mode);
        for (let i = 0; i < 110 && !api.gratitude(); i++) g.world.step();
        thanks.push({ raw: raw(g), name: g.world.state.people.find((p) => p.id === api.gratitude().actor).name });
      }
      return { marks, initial, prayer: raw(prayer), start, walking, interrupted, cost, before, pending, thanks };
    });
    await load(fixtures.initial);
    const balance = await power();
    await skill("vision").tap();
    assert.ok(await pause.isDisabled());
    await portrait(1).tap();
    assert.match(await el("#hint").textContent(), /Aucun repère/);
    assert.ok(await act("validate-actor").isHidden());
    await portrait(5).tap();
    await settle();
    await el(".pawn").nth(5).tap();
    assert.match(await el("#step").textContent(), /Vision · Éloïse/);
    await act("validate-actor").tap();
    assert.deepEqual(await el(".landmark").evaluateAll((items) => items.map((i) => i.dataset.landmark)), fixtures.marks);
    await landmark("source-5").tap();
    for (const code of ["N", "NE", "E", "SE", "S", "SO", "O", "NO"]) {
      await bearing(code).tap();
      assert.equal(await bearing(code).getAttribute("aria-pressed"), "true");
      assert.equal(await el(".bearing[aria-pressed=true]").count(), 1);
    }
    const center = await anchored();
    await page.mouse.move(center.x, center.y - 76);
    await page.mouse.down();
    await page.mouse.move(center.x + 70, center.y - 40, { steps: 4 });
    await page.mouse.up();
    assert.ok((await anchored()).x > center.x + 30);
    assert.equal(await bearing("NO").getAttribute("aria-pressed"), "true");
    if (browser.browserType().name() === "chromium") {
      const cdp = await page.context().newCDPSession(page);
      const zoom = () => el("#inhabitants").evaluate((layer) => Number(layer.style.getPropertyValue("--map-zoom")));
      const previous = await zoom();
      for (const [type, positions] of [["touchStart", [230, 380]], ["touchMove", [190, 420]], ["touchEnd", []]]) {
        await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: positions.map((x, id) => ({ x, y: 430, id })) });
      }
      await anchored();
      assert.ok(await zoom() > previous);
    }
    await act("zoom-in").tap();
    await anchored();
    for (let i = 0; i < 10; i++) await act("zoom-out").tap();
    await anchored();
    await landmark("source-6").tap();
    assert.ok(await act("confirm-sign").isHidden());
    await bearing("S").tap();
    await act("longer").tap();
    assert.match(await el("#hint").textContent(), /2 h de marche · 10 de puissance/);
    await act("shorter").tap();
    assert.ok(await act("shorter").isDisabled());
    assert.match(await el("#hint").textContent(), /1 h de marche · 5 de puissance/);
    assert.equal(await power(), balance);
    await act("cancel-sign").tap();
    assert.equal(await power(), balance);
    assert.equal(await el(".vision-target").count(), 0);
    assert.equal(await pause.getAttribute("aria-pressed"), "true");

    await load(fixtures.start);
    await skill("vision").tap();
    await portrait(1).tap();
    await act("validate-actor").tap();
    await landmark("arbuste-3").tap();
    await bearing("E").tap();
    await act("longer").tap();
    assert.ok((await el("#hint").textContent()).includes(fixtures.cost + " de puissance"));
    await act("confirm-sign").tap();
    assert.equal(await el(".landmark,.bearing,.lumen").count(), 0);
    assert.match(await power(), /10 gelés/);
    for (const [raw, state, left] of [[null, /Approche/, "2 h 00"], [fixtures.walking, /directionnelle/, "1 h 43"],
      [fixtures.interrupted, /en pause · urgence concurrente/, "1 h 43"]]) {
      if (raw) await load(raw);
      await portrait(1).tap();
      await settle();
      await el(".observer").tap();
      assert.match(await el(".vision-state").textContent(), state);
      assert.ok((await el(".remaining").textContent()).endsWith(left));
      assert.match(await dialog.textContent(), /Arbuste 3 · Est.*2 h.*gelée · 10/);
      assert.equal(await act("withdraw-power").count(), 0);
      await act("close-dialog").tap();
    }
    await act("menu").tap();
    await act("pending").tap();
    assert.equal(await act("withdraw-power").count(), 0);
    await act("inspect-vision").tap();
    await act("close-dialog").tap();
    await page.setViewportSize({ width: 1180, height: 820 });
    await load(fixtures.prayer);
    await el("#speed").selectOption("10");
    await pause.tap();
    await el(".prayer-bubble").first().tap();
    const stopped = await clock();
    const answer = dialog.locator('[data-value="vision"]');
    await answer.tap();
    assert.match(await el("#step").textContent(), /Aube.*repère/);
    assert.ok(await dialog.isHidden());
    await act("cancel-sign").tap();
    await answer.tap();
    await landmark("arbuste-3").tap();
    await bearing("N").tap();
    await act("confirm-sign").tap();
    await dialog.locator(".reception").waitFor();
    await page.waitForTimeout(250);
    assert.equal(await clock(), stopped);
    await dialog.getByRole("button", { name: "Revenir au monde" }).tap();
    await page.waitForFunction((last) => document.querySelector("#time").value !== last, stopped);
    await pause.tap();

    async function checkEncounter(name, mode, count) {
      await el('[data-act="collect"]:enabled').waitFor();
      assert.equal(await el("#dialog-title").textContent(), name + " · Gratitude");
      assert.equal(await el(".gratitude strong").textContent(), mode);
      assert.equal(await dialog.locator("button:visible").count(), 1);
      assert.equal(await dialog.locator(".encounter-scene svg").count(), 1);
      assert.equal(await dialog.locator(".encounter-scene canvas").count(), 1);
      assert.equal(await el(".dialog-message").count(), 0);
      assert.equal(await total(), "Total · " + count);
    }
    for (const [i, mode] of ["Signe", "Vision", "Exaltation"].entries()) {
      const { name, raw } = fixtures.thanks[i];
      await load(raw);
      await checkEncounter(name, mode, 100);
      await collect.tap();
      await dialog.waitFor({ state: "hidden" });
      assert.equal(await total(), "Total · 101");
    }
    for (const speed of ["1", "10"]) {
      await load(fixtures.before);
      await el("#speed").selectOption(speed);
      await el(".prayer-bubble").first().tap();
      assert.match(await el("#dialog-title").textContent(), /Basile/);
      assert.equal(await collect.count(), 0);
      await dialog.getByRole("button", { name: "Laisser la prière" }).tap();
      await pause.tap();
      await checkEncounter("Alix", "Don", 100);
      const frozen = await clock();
      await page.keyboard.press("Escape");
      assert.ok(await dialog.isVisible());
      assert.equal(await el(".power-choices:visible").count(), 0);
      await collect.evaluate((button) => { button.click(); button.click(); });
      await checkEncounter("Aube", "Don", 101);
      assert.equal(await clock(), frozen);
      await collect.tap();
      await dialog.waitFor({ state: "hidden" });
      assert.equal(await total(), "Total · 102");
      assert.equal(await el("#speed").inputValue(), speed);
      assert.ok(await el(".prayer-bubble").first().isVisible());
      await page.waitForFunction((last) => document.querySelector("#time").value !== last, frozen);
      await pause.tap();
    }
    async function resume() {
      await page.reload();
      await el("#resume").tap();
      await el("#world").waitFor();
    }
    await load(fixtures.pending);
    await checkEncounter("Alix", "Don", 100);
    await resume();
    await checkEncounter("Alix", "Don", 100);
    await collect.tap();
    await checkEncounter("Aube", "Don", 101);
    await resume();
    await checkEncounter("Aube", "Don", 101);
    await collect.tap();
    await dialog.waitFor({ state: "hidden" });
    await resume();
    assert.equal(await total(), "Total · 102");
    assert.ok(await dialog.isHidden());
    assert.equal(await pause.getAttribute("aria-pressed"), "true");
    await skill("sign").tap();
    await portrait(0).tap();
    await act("validate-actor").tap();
    assert.match(await el("#step").textContent(), /destination/);
    await act("cancel-sign").tap();
    assert.deepEqual(errors, []);
    console.log("CL-01.02.02 · Vision tactile et gratitude des quatre pouvoirs · " + browser.browserType().name());
  } finally {
    await page.close();
  }
};
