const assert = require("node:assert/strict");

module.exports = async function verifySigns(browser, base) {
  const page = await browser.newPage({ viewport: { width: 820, height: 1180 },
    isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const act = (key) => page.locator(`[data-act="${key}"]`);
  const skill = (key) => page.locator(`[data-act="skill"][data-value="${key}"]`);
  const dialog = page.locator("#dialog");
  const power = () => page.locator("#divine-power").textContent();
  const clock = () => page.locator("#time").textContent();
  const lights = page.locator(".lumen:not(.preview)");
  const preview = page.locator(".lumen.preview");
  const cells = (items) => items.evaluateAll((els) => els.map((el) => Number(el.dataset.cell)));
  const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  const zoom = () => page.locator("#inhabitants").evaluate((el) => Number(el.style.getPropertyValue("--map-zoom")));
  const portrait = (i) => page.locator(".portrait").nth(i);
  try {
    await page.goto(base + "/preview/cl-01-signe/");
    const fixture = await page.evaluate(async () => {
      const ed = await import("../cl-01-r02/story.mjs");
      const { W } = await import("../j01/territory.mjs");
      let slot = 0;
      const game = ed.birth(ed.prepare({ seed: 2, rngState: 3, id: "2".padStart(32, "0"),
        allocate: () => (128 + ++slot).toString(16).padStart(32, "0") }));
      const { world, territory } = game;
      const api = world.guidance.prayerWorkshop;
      const person = world.state.people[0];
      person.body.water = 10;
      world.step();
      const tempo = { paused: true, speed: 1, remaining: 500 };
      const raw = ed.snapshot(game, tempo);
      const routes = [2, 4].map((i) => {
        const destination = territory.sites[i].cell;
        const quote = api.quote(person.id, "sign", { destination });
        return { destination, cost: quote.cost, markers: quote.markers.map((m) => m.cell) };
      });
      const origin = person.pos;
      for (let i = 0; i < 16; i++) world.step();
      return { W, raw, origin, routes, later: ed.snapshot(game, tempo) };
    });
    async function load(raw = fixture.raw) {
      await page.locator("#import-file").setInputFiles({ name: "r02.json", mimeType: "application/json", buffer: Buffer.from(raw) });
      await page.waitForFunction(() => !document.querySelector("#world").hidden &&
        document.querySelector("#pause").getAttribute("aria-pressed") === "true" && !document.querySelector(".lumen"));
      await settle();
    }
    const [first, second] = fixture.routes;
    async function destination({ destination }) {
      for (let i = 0; i < 12 && await zoom() > .83; i++) await act("zoom-out").tap();
      assert.ok(await zoom() <= .83);
      await settle();
      const { W, origin } = fixture;
      const map = await page.locator("#map").boundingBox();
      const scale = Math.max(12, Math.min(map.width / 21, map.height / 15)) * await zoom();
      const pawn = await page.locator(".pawn").first().evaluate((el) =>
        ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) }));
      const x = map.x + pawn.x + (destination % W - origin % W) * scale;
      const y = map.y + pawn.y + (Math.floor(destination / W) - Math.floor(origin / W)) * scale;
      await page.touchscreen.tap(x, y);
      await settle();
    }
    async function start() {
      await skill("sign").tap();
      await portrait(0).tap();
      await act("validate-actor").tap();
    }
    await load();
    assert.equal(await page.locator(".skills button").count(), 4);
    for (const [action, title] of [["prayers", "Prières"], ["recognitions", "Reconnaissances"],
      ["pending", "Interventions"], ["objects", "Territoire"]]) {
      assert.equal(await page.locator(`#world [data-act="${action}"]`).count(), 0);
      await act("menu").tap();
      await act(action).tap();
      assert.equal(await page.locator("#dialog-title").textContent(), title);
      await act("close-dialog").tap();
    }
    await portrait(0).tap();
    await act("profile").tap();
    assert.equal(await act("direct-intervention").count(), 0);
    await act("close-dialog").tap();
    const before = await power();
    await skill("sign").tap();
    assert.ok(await act("pause").isDisabled());
    await page.locator(".pawn").nth(1).tap();
    assert.match(await page.locator("#step").textContent(), /Aube/);
    await portrait(0).tap();
    await settle();
    assert.ok(await zoom() > 1);
    const map = await page.locator("#map").boundingBox();
    const center = await page.locator(".pawn").first().evaluate((el) => parseFloat(el.style.left));
    assert.ok(Math.abs(center - map.width / 2) < 1);
    assert.match(await page.locator("#step").textContent(), /Alix/);
    await act("validate-actor").tap();
    await destination(first);
    assert.deepEqual(await cells(preview), first.markers);
    assert.match(await page.locator("#hint").textContent(), /6 de puissance · gel maximal 6 h/);
    await destination(second);
    assert.deepEqual(await cells(preview), second.markers);
    assert.match(await page.locator("#hint").textContent(), /8 de puissance/);
    await page.mouse.move(350, 370);
    await page.mouse.down();
    await page.mouse.move(410, 410, { steps: 4 });
    await page.mouse.up();
    if (browser.browserType().name() === "chromium") {
      const cdp = await page.context().newCDPSession(page);
      const previous = await zoom();
      for (const [type, positions] of [["touchStart", [230, 380]], ["touchMove", [190, 420]], ["touchEnd", []]]) {
        await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: positions.map((x, id) => ({ x, y: 430, id })) });
      }
      assert.ok(await zoom() > previous);
    }
    await act("zoom-in").tap();
    assert.deepEqual(await cells(preview), second.markers);
    assert.equal(await power(), before);
    await act("cancel-sign").tap();
    assert.equal(await power(), before);
    assert.equal(await act("pause").getAttribute("aria-pressed"), "true");
    for (const path of fixture.routes) {
      await start();
      await destination(path);
      assert.deepEqual(await cells(preview), path.markers);
      await act("confirm-sign").evaluate((el) => { el.click(); el.click(); });
      await settle();
      assert.equal(await act("pause").getAttribute("aria-pressed"), "true");
    }
    assert.deepEqual(await cells(lights), [...first.markers, ...second.markers]);
    assert.match(await power(), /86 disponibles.*14 gelés/s);
    assert.equal(await lights.locator("i:visible").count(), 7);
    await act("menu").tap();
    await act("save").tap();
    await page.getByRole("button", { name: "Enregistrer emplacement 1" }).tap();
    await dialog.waitFor({ state: "hidden" });
    await page.reload();
    await act("resume").tap();
    await lights.first().waitFor();
    assert.deepEqual(await cells(lights), [...first.markers, ...second.markers]);
    assert.match(await power(), /86 disponibles.*14 gelés/s);
    await portrait(2).tap();
    await settle();
    assert.equal(await lights.count(), 7);
    await act("deselect").tap();
    await page.locator("#speed").selectOption("10");
    await act("pause").tap();
    await page.waitForFunction(() => parseFloat(document.querySelector(".lumen").style.getPropertyValue("--left")) < 100);
    await act("pause").tap();
    await lights.first().tap();
    assert.equal(await act("remove-sign").count(), 2);
    assert.match(await dialog.textContent(), /Alix.*Destination.*Durée restante.*Puissance gelée · 6/s);
    await act("remove-sign").first().tap();
    await settle();
    assert.deepEqual(await cells(lights), second.markers);
    assert.match(await power(), /92 disponibles.*8 gelés/s);
    await lights.first().tap();
    await act("remove-sign").tap();
    assert.equal(await power(), before);

    for (const speed of ["1", "10"]) {
      await load();
      await page.locator("#speed").selectOption(speed);
      await act("pause").tap();
      await skill("sign").tap();
      const frozen = await clock();
      await page.waitForTimeout(550);
      assert.equal(await clock(), frozen);
      await act("cancel-sign").tap();
      await page.waitForFunction((last) => document.querySelector("#time").value !== last, frozen);
      assert.equal(await page.locator("#speed").inputValue(), speed);
    }
    await page.setViewportSize({ width: 1180, height: 820 });
    await load();
    await page.locator("#speed").selectOption("10");
    await act("pause").tap();
    await page.locator(".prayer-bubble").first().tap();
    const stopped = await clock();
    const sign = dialog.locator('[data-value="sign"]');
    await sign.tap();
    assert.match(await page.locator("#step").textContent(), /Alix.*destination/);
    assert.equal(await dialog.isVisible(), false);
    await act("cancel-sign").tap();
    assert.ok(await dialog.isVisible());
    assert.equal(await power(), before);
    await sign.tap();
    await destination(first);
    await act("confirm-sign").tap();
    await dialog.locator(".reception").waitFor();
    await page.waitForTimeout(250);
    assert.equal(await clock(), stopped);
    await dialog.getByRole("button", { name: "Revenir au monde" }).tap();
    await page.waitForFunction((last) => document.querySelector("#time").value !== last, stopped);
    assert.equal(await page.locator("#speed").inputValue(), "10");
    await load(fixture.later);
    for (const mode of ["vision", "gift", "exaltation"]) {
      await skill(mode).tap();
      await dialog.locator("[data-act=choose-recipient]:enabled").first().tap();
      await dialog.getByRole("button", { name: "Confirmer", exact: true }).tap();
      assert.match(await dialog.textContent(), /Intervention en cours|Vision non reçue|Bénéfice attesté/);
      await dialog.getByRole("button", { name: "Revenir au monde" }).tap();
    }
    assert.deepEqual(errors, []);
    console.log(browser.browserType().name() + " · CL-01.02.01 · composition, gestes, croisements, retrait et rencontre OK");
  } finally {
    await page.context().close();
  }
};
