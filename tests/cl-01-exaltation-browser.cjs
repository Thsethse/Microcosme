const assert = require("node:assert/strict");

module.exports = async function verifyExaltation(browser, base) {
  const page = await browser.newPage({ viewport: { width: 820, height: 1180 },
    isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const ed = await import("../preview/cl-01-exaltation/story.mjs");
  const el = (selector) => page.locator(selector);
  const act = (key) => el(`[data-act="${key}"]`);
  const skill = (key) => el(`[data-act=skill][data-value="${key}"]`);
  const choice = (key) => el(`.capacities [data-capacity="${key}"]`);
  const row = (key) => el(`.exaltations [data-capacity="${key}"]`);
  const gauge = (key) => row(key).evaluate((r) => parseFloat(r.style.getPropertyValue("--left")));
  const shape = (item) => item.locator("path").getAttribute("d");
  const confirm = act("confirm-sign");
  const cancel = act("cancel-sign");
  const pawn = el(".pawn").nth(1);
  const pause = act("pause");
  const dialog = el("#dialog");
  const time = () => el("#time").textContent();
  const settle = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  const advance = (last) => page.waitForFunction((t) => document.querySelector("#time").value !== t, last);

  async function load(scenario) {
    let i = 0;
    const seed = scenario === "gratitude" ? 1 : 2;
    const game = ed.birth(ed.prepare({ seed, rngState: seed + 1, id: String(seed).padStart(32, "0"),
      allocate: () => (64 * seed + ++i).toString(16).padStart(32, "0") }));
    const { world } = game;
    const person = world.state.people[1];
    if (scenario === "expire") {
      for (const [capacity, hours] of [["receptivity", 1], ["perseverance", 2]]) {
        world.guidance.prayerWorkshop.create(person.id, "exaltation", { capacity, hours, intensity: 10 }, null, capacity);
      }
    }
    if (scenario === "gratitude") {
      world.guidance.prayerWorkshop.create(world.state.people[0].id, "exaltation",
        { capacity: "speed", intensity: 30, hours: 2 }, null, "speed");
    }
    const minutes = { expire: 59, gratitude: 4 }[scenario] ?? 80;
    for (let t = 0; t < minutes; t++) world.step();
    if (scenario === "prayer") {
      Object.assign(person.body, { food: 5, water: 10, energy: 70 });
      world.step();
    }
    const buffer = Buffer.from(ed.snapshot(game, { paused: true, speed: 1, remaining: 500 }));
    await page.goto(base + "/preview/cl-01-exaltation/");
    await el("#import-file").setInputFiles({ name: "effets.json", mimeType: "application/json", buffer });
    await el("#world").waitFor();
    await settle();
  }

  async function compose() {
    await skill("exaltation").tap();
    assert.ok(await pause.isDisabled() && await el("#speed").isDisabled());
    await pawn.tap();
    await settle();
    assert.equal(await el("#step").textContent(), "Exaltation · Aube");
    const box = await pawn.boundingBox();
    const map = await el("#map").boundingBox();
    assert.ok(box.width > 90);
    assert.ok(Math.abs(box.x + box.width / 2 - map.x - map.width / 2) < 2);
    assert.ok(Math.abs(box.y + .68 * box.height - map.y - map.height / 2) < 2);
    await act("validate-actor").tap();
    await settle();
    assert.ok(await el("#exaltation").evaluate((g) => g.scrollHeight <= g.clientHeight && g.scrollWidth <= g.clientWidth));
    assert.equal(await el(".capacities button").count(), 3);
  }

  try {
    await load();
    const power = await el("#divine-power").innerText();
    await compose();
    const keys = ["receptivity", "perseverance", "speed"];
    const shapes = await Promise.all(keys.map((key) => shape(choice(key))));
    assert.equal(new Set(shapes).size, 3);
    await choice("perseverance").tap();
    await el(".stepper").first().locator("button").last().tap();
    await el(".stepper").last().locator("button").last().tap();
    assert.deepEqual(await el(".stepper output").allTextContents(), ["20 %", "2 h"]);
    assert.match(await el("#hint").innerText(), /8 de puissance gelée sur 100/);
    await cancel.tap();
    assert.equal(await el("#divine-power").innerText(), power);
    assert.equal(await el(".exaltations").count(), 0);
    assert.equal(await pause.getAttribute("aria-pressed"), "true");

    for (const [index, key] of keys.entries()) {
      await compose();
      for (const prior of keys.slice(0, index)) assert.ok(await choice(prior).isDisabled());
      await choice(key).tap();
      if (index === 1) await el(".stepper").last().locator("button").last().tap();
      await confirm.evaluate((button) => { button.click(); button.click(); });
      await settle();
      assert.equal(await el(".exaltations").count(), 1);
      assert.equal(await pawn.locator(".exaltations span").count(), index + 1);
      assert.equal(await shape(row(key)), shapes[index]);
      assert.equal(await gauge(key), 100);
      assert.equal(await pause.getAttribute("aria-pressed"), "true");
      const box = await row(key).boundingBox();
      const p = await pawn.boundingBox();
      assert.ok(box.y >= p.y + p.height && Math.abs(box.x + box.width / 2 - p.x - p.width / 2) < 3);
      if (index) {
        const previous = await row(keys[index - 1]).boundingBox();
        assert.ok(box.y >= previous.y + previous.height);
      }
    }
    await skill("exaltation").tap();
    await pawn.tap();
    assert.ok(await act("validate-actor").isHidden());
    assert.match(await el("#hint").innerText(), /déjà exaltées/);
    await cancel.tap();
    await act("menu").tap();
    await act("pending").tap();
    const speed = dialog.locator(".evolution").filter({ hasText: "Vitesse de marche" });
    await speed.locator("button").tap();
    assert.equal(await row("speed").count(), 0);
    assert.equal(await act("withdraw-power").count(), 2);
    await act("close-dialog").tap();

    await page.setViewportSize({ width: 1180, height: 820 });
    const minutes = async () => {
      const [, h, m] = (await time()).match(/(\d+) h (\d+)/);
      return Number(h) * 60 + Number(m);
    };
    const start = await minutes();
    for (const speed of ["1", "10"]) {
      await el("#speed").selectOption(speed);
      const frozen = await time();
      await pause.tap();
      await advance(frozen);
      await pause.tap();
      const elapsed = await minutes() - start;
      const left = await gauge("receptivity");
      assert.ok(Math.abs(left - 100 * (60 - elapsed) / 60) < .001);
      assert.ok(Math.abs(await gauge("perseverance") - 100 * (120 - elapsed) / 120) < .001);
      await page.waitForTimeout(600);
      assert.equal(await gauge("receptivity"), left);
      assert.equal(await minutes(), start + elapsed);
    }
    const before = await gauge("receptivity");
    await act("menu").tap();
    await act("save").tap();
    await act("slot-save").first().tap();
    await dialog.waitFor({ state: "hidden" });
    await page.reload();
    await el("#resume").tap();
    await el("#world").waitFor();
    assert.equal(await gauge("receptivity"), before);
    assert.equal(await el(".exaltations span").count(), 2);
    assert.equal(await el("#speed").inputValue(), "10");
    for (const mode of ["sign", "vision", "gift"]) {
      await skill(mode).tap();
      await el(".portrait").nth(1).tap();
      await act("validate-actor").tap();
      assert.match(await el("#step").innerText(), /Aube/);
      await cancel.tap();
    }

    await load("expire");
    assert.ok(Math.abs(await gauge("receptivity") - 100 / 60) < .001);
    await pause.tap();
    await row("receptivity").waitFor({ state: "detached" });
    await pause.tap();
    assert.ok(await gauge("perseverance") <= 50);
    await skill("exaltation").tap();
    await el(".portrait").nth(1).tap();
    await act("validate-actor").tap();
    await choice("receptivity").tap();
    await confirm.tap();
    assert.equal(await gauge("receptivity"), 100);
    await load("gratitude");
    await pause.tap();
    await el('[data-act="collect"]:enabled').waitFor();
    assert.match(await dialog.innerText(), /Exaltation/);
    assert.equal(await el("#divine-total").innerText(), "Total · 100");
    assert.ok(Math.abs(await gauge("speed") - 100 * 115 / 120) < .001);
    await act("collect").evaluate((button) => { button.click(); button.click(); });
    await dialog.waitFor({ state: "hidden" });
    assert.equal(await el("#divine-total").innerText(), "Total · 101");
    await load("prayer");
    await el("#speed").selectOption("10");
    await pause.tap();
    await el(".prayer-bubble").filter({ hasText: "Aube" }).first().tap();
    const stopped = await time();
    const answer = dialog.locator('[data-value="exaltation"]');
    await answer.tap();
    assert.equal(await el("#step").innerText(), "Exaltation · Aube");
    assert.ok(await act("validate-actor").isHidden());
    await cancel.tap();
    await answer.tap();
    await choice("receptivity").tap();
    await confirm.tap();
    assert.match(await dialog.innerText(), /Intervention en cours/);
    assert.equal(await time(), stopped);
    assert.equal(await gauge("receptivity"), 100);
    await dialog.locator('[data-act="close-dialog"]').last().tap();
    await advance(stopped);
    assert.equal(await el("#speed").inputValue(), "10");
    await skill("exaltation").tap();
    const suspended = await time();
    await el(".portrait").nth(1).tap();
    await act("validate-actor").tap();
    assert.equal(await time(), suspended);
    await cancel.tap();
    await advance(suspended);
    assert.equal(await pause.getAttribute("aria-pressed"), "false");
    assert.deepEqual(errors, []);
    console.log("CL-01.02.04 · Exaltation, prière, jauges ×1/×10, retrait, expiration et reprise · " + browser.browserType().name());
  } finally {
    await page.close();
  }
};
