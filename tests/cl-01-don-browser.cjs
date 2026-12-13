const assert = require("node:assert/strict");

module.exports = async function verifyDon(browser, base) {
  const page = await browser.newPage({ viewport: { width: 820, height: 1180 },
    isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const el = (selector) => page.locator(selector);
  const act = (key) => el(`[data-act="${key}"]`);
  const skill = (key) => el(`[data-act="skill"][data-value="${key}"]`);
  const row = (key) => el(`.gift-row[data-need="${key}"]`);
  const dialog = el("#dialog");
  const amount = (key) => row(key).locator("output").textContent();
  const time = () => el("#time").textContent();
  const total = () => el("#divine-total").textContent();
  const pause = act("pause");
  const settle = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  const ed = await import("../preview/cl-01-don/story.mjs");
  const raw = (prayer = false) => {
    let i = 0;
    const game = ed.birth(ed.prepare({ seed: 2, rngState: 3, id: "2".padStart(32, "0"),
      allocate: () => (128 + ++i).toString(16).padStart(32, "0") }));
    for (let t = 0; t < 80; t++) game.world.step();
    Object.assign(game.world.state.people[1].body, { food: 5, water: 10, energy: 70 });
    if (prayer) game.world.step();
    return Buffer.from(ed.snapshot(game, { paused: true, speed: 1, remaining: 500 }));
  };
  async function load(buffer) {
    await el("#import-file").setInputFiles({ name: "don.json", mimeType: "application/json", buffer });
    await el("#world").waitFor();
    await settle();
  }
  async function resume() {
    await page.reload();
    await el("#resume").tap();
    await el("#world").waitFor();
  }
  async function select() {
    await skill("gift").tap();
    assert.ok(await pause.isDisabled());
    await el(".portrait").nth(1).tap();
    await settle();
    await el(".pawn").nth(1).tap();
    assert.match(await el("#step").textContent(), /Don · Aube/);
    await act("validate-actor").tap();
    assert.equal(await el(".gift-row input").count(), 3);
    assert.equal(await el(".gift-states span").count(), 6);
    assert.ok(await act("confirm-sign").isHidden());
    assert.ok(await el("#gift").evaluate((g) => g.scrollHeight <= g.clientHeight && g.scrollWidth <= g.clientWidth));
  }
  async function slide() {
    const pawn = el(".pawn").nth(1);
    const before = await pawn.boundingBox();
    const box = await row("food").locator("input").boundingBox();
    const x = box.x + 14 + (box.width - 28) * .05;
    const y = box.y + box.height / 2;
    const end = box.x + 14 + (box.width - 28) * .65;
    if (browser.browserType().name() === "chromium") {
      const cdp = await page.context().newCDPSession(page);
      for (const [type, pos] of [["touchStart", x], ["touchMove", x + 40], ["touchMove", end], ["touchEnd"]]) {
        await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pos ? [{ x: pos, y, id: 1 }] : [] });
      }
      await cdp.detach();
    } else {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(end, y, { steps: 6 });
      await page.mouse.up();
    }
    await settle();
    assert.deepEqual(await pawn.boundingBox(), before);
    assert.equal(await amount("food"), "+60");
    assert.match(await row("food").innerText(), /Sérénité/);
    assert.doesNotMatch(await el("#composer").innerText(), /gratitude|reconnaissance/i);
  }
  async function set(need, target) {
    await row(need).locator("input").evaluate((input, value) => {
      input.value = value;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }, target);
  }
  async function encounter(action, title) {
    await el(`[data-act="${action}"]:enabled`).waitFor();
    assert.equal(await el("#dialog-title").textContent(), "Aube · " + title);
    assert.equal(await dialog.locator("button:visible").count(), 1);
    assert.equal(await dialog.locator(".encounter-scene svg").count(), 1);
    assert.equal(await dialog.locator(".encounter-scene canvas").count(), 1);
    assert.equal(await el(".dialog-message").count(), 0);
    await page.keyboard.press("Escape");
    assert.ok(await dialog.isVisible());
  }
  try {
    await page.goto(base + "/preview/cl-01-don/");
    const initial = raw();
    for (const speed of ["1", "10"]) {
      if (speed === "10") await page.setViewportSize({ width: 1180, height: 820 });
      await load(initial);
      await el("#speed").selectOption(speed);
      const frozen = await time();
      const power = await el("#divine-power").innerText();
      await select();
      await row("food").locator("button").last().tap();
      assert.equal(await amount("food"), "+1");
      await row("food").locator("button").first().tap();
      assert.ok(await act("confirm-sign").isHidden());
      await slide();
      await set("water", 100);
      assert.equal(await amount("water"), "+40");
      assert.ok(await row("energy").locator("button").last().isDisabled());
      await act("cancel-sign").tap();
      assert.equal(await el("#divine-power").innerText(), power);
      assert.equal(await pause.getAttribute("aria-pressed"), "true");
      await select();
      await row("food").locator("button").last().tap();
      await act("confirm-sign").tap();
      await encounter("acknowledge", "Réception");
      assert.equal(await act("collect").count(), 0);
      assert.match(await dialog.innerText(), /faim/);
      assert.equal(await time(), frozen);
      await act("acknowledge").tap();
      await dialog.waitFor({ state: "hidden" });
      assert.equal(await total(), "Total · 100");
      await select();
      await set("food", 65);
      await set("water", 45);
      assert.match(await el("#hint").innerText(), /94 de puissance sur 99 disponibles/);
      await act("confirm-sign").tap();
      await encounter("collect", "Gratitude");
      assert.match(await dialog.innerText(), /ventre.*boire/);
      assert.match(await act("collect").innerText(), /\+3/);
      if (speed === "1") {
        await resume();
        await encounter("collect", "Gratitude");
      }
      assert.equal(await total(), "Total · 100");
      assert.equal(await time(), frozen);
      await act("collect").evaluate((button) => { button.click(); button.click(); });
      await dialog.waitFor({ state: "hidden" });
      if (speed === "1") await resume();
      assert.equal(await total(), "Total · 103");
      assert.equal(await pause.getAttribute("aria-pressed"), "true");
      assert.equal(await el("#speed").inputValue(), speed);
      await act("menu").tap();
      await act("pending").tap();
      assert.equal(await act("withdraw-power").count(), 0);
      assert.match(await dialog.innerText(), /94 gelés/);
      await act("close-dialog").tap();
      for (const mode of ["sign", "vision"]) {
        await skill(mode).tap();
        await el(".portrait").nth(1).tap();
        await act("validate-actor").tap();
        assert.match(await el("#step").innerText(), /Aube/);
        await act("cancel-sign").tap();
      }
      await pause.tap();
      await page.waitForFunction((last) => document.querySelector("#time").value !== last, frozen);
      await pause.tap();
    }
    await load(raw(true));
    await el("#speed").selectOption("10");
    await pause.tap();
    await el(".prayer-bubble").filter({ hasText: "Aube" }).first().tap();
    const stopped = await time();
    const answer = dialog.locator('[data-value="gift"]');
    await answer.tap();
    await act("cancel-sign").tap();
    await answer.tap();
    await set("water", 87);
    await act("confirm-sign").tap();
    await encounter("collect", "Gratitude");
    assert.equal(await time(), stopped);
    await act("collect").tap();
    await dialog.waitFor({ state: "hidden" });
    await page.waitForFunction((last) => document.querySelector("#time").value !== last, stopped);
    assert.equal(await total(), "Total · 103");
    assert.deepEqual(errors, []);
    console.log("CL-01.02.03 · Don ×1/×10, pause, glissement, rencontres et reprise · " + browser.browserType().name());
  } finally {
    await page.close();
  }
};
