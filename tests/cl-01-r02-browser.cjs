const assert = require("node:assert/strict");
const path = require("node:path");

module.exports = async function verifyCL01R02(browser, base) {
  const page = await browser.newPage({ viewport: { width: 820, height: 1180 }, hasTouch: true,
    isMobile: true, reducedMotion: "reduce" });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const select = (name) => page.getByRole("button", { name, exact: true });
  const tap = (name) => select(name).tap();
  const close = () => tap("Fermer");
  const flux = page.locator("#prayer-flow");
  const world = page.locator("#world");
  const overlay = page.locator(".encounter-scene");
  const snapshot = (raw) => ({ name: "r02.json", mimeType: "application/json", buffer: Buffer.from(raw) });
  const time = () => page.locator("#time").textContent();
  const capture = async (label) => {
    if (process.env.CL_R02_PROOFS) await page.screenshot({ path: path.join(process.env.CL_R02_PROOFS,
      `${browser.browserType().name()}-${label}.png`) });
  };
  const zoom = () => page.locator("#inhabitants").evaluate((container) =>
    Number(container.style.getPropertyValue("--map-zoom") || 1));
  const tick = (previous) => page.waitForFunction((last) => document.querySelector("#time").value !== last, previous);

  try {
    await page.goto(base + "/preview/cl-01-r02/");
    const fixture = await page.evaluate(async () => {
      const edition = await import("./story.mjs");
      const { renderResident } = await import("../../bio-yeux-01/resident.mjs");
      const { moment } = await import("../mp06-dev/projection.mjs");
      let index = 0;
      const game = edition.birth(edition.prepare({ seed: 2, rngState: 3, id: "2".padStart(32, "0"),
        allocate: () => (128 + ++index).toString(16).padStart(32, "0") }));
      const { world } = game;
      for (const person of world.state.people) Object.assign(person.body, { water: 21, food: 20, energy: 7 });
      world.step();
      const svg = (source) => {
        const template = document.createElement("template");
        template.innerHTML = source;
        return template.content.firstElementChild;
      };
      const figures = Object.fromEntries(world.state.people.map((person) => {
        const rendered = svg(renderResident(person.resident, { representation: "pawn" }));
        return [person.id, { name: person.name, view: rendered.getAttribute("viewBox"),
          geometry: [...rendered.querySelectorAll("path")].map((element) => element.getAttribute("d")) }];
      }));
      return { raw: edition.snapshot(game, { speed: 1, paused: true, remaining: 500 }), start: moment(world.state.time), figures,
        episodes: world.guidance.prayerWorkshop.prayers().map(({ open }) => ({ id: open.id, actor: open.actor })) };
    });
    assert.equal(fixture.episodes.length, 18);
    assert.ok(new Set(Object.values(fixture.figures).map((listing) => JSON.stringify(listing.geometry))).size >= 3);

    for (const viewport of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }]) {
      await page.setViewportSize(viewport);
      for (const speed of ["1", "10"]) {
        await page.locator("#import-file").setInputFiles(snapshot(fixture.raw));
        await page.waitForFunction((initial) => document.querySelector("#prayer-flow").childElementCount === 18 &&
          document.querySelector("#time").value === initial, fixture.start);
        await page.locator("#speed").selectOption(speed);
        await page.locator(".portrait").first().tap();
        const layout = await flux.evaluate((el) => {
          const box = el.getBoundingClientRect();
          const blocks = [...document.querySelectorAll(".world-controls, .world-footer, .zoom")];
          const overlaps = blocks.some((control) => {
            const bounds = control.getBoundingClientRect();
            return Math.min(box.right, bounds.right) > Math.max(box.left, bounds.left) &&
              Math.min(box.bottom, bounds.bottom) > Math.max(box.top, bounds.top);
          });
          return { overlaps, scroll: el.scrollHeight > el.clientHeight, touch: getComputedStyle(el).touchAction,
            targetable: getComputedStyle(el).pointerEvents };
        });
        assert.deepEqual(layout, { overlaps: false, scroll: true, touch: "pan-y", targetable: "auto" });
        assert.equal(await flux.locator("button").count(), 18);
        assert.equal(await flux.locator("button").first().getAttribute("data-value"), String(fixture.episodes.at(-1).id));
        if (viewport.width === 820 && speed === "1") await capture("flux-18");
        const box = await flux.boundingBox();
        if (browser.browserType().name() === "chromium") {
          const input = await page.context().newCDPSession(page);
          const x = Math.round(box.x + box.width / 2);
          const y = Math.round(box.y + Math.min(box.height - 15, 225));
          await input.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
          for (let offset = 30; offset <= 180; offset += 30) {
            await input.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - offset }] });
            await page.waitForTimeout(17);
          }
          await input.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
          await input.detach();
        } else {
          await flux.evaluate((el) => el.scrollTo(0, el.scrollHeight));
        }
        await page.waitForFunction(() => document.querySelector("#prayer-flow").scrollTop > 0);
        const episode = fixture.episodes[0];
        if (browser.browserType().name() === "chromium") await flux.evaluate((el) => {
          el.scrollTop = el.scrollHeight;
        });
        await tap("Relancer le temps");
        await select("Mettre en pause").waitFor();
        await flux.locator(`[data-value="${episode.id}"]`).tap();
        const stopped = await time();
        assert.equal(await overlay.locator(":scope > svg").count(), 1);
        assert.deepEqual(await overlay.locator(":scope > svg").evaluate((drawing) => ({
          view: drawing.getAttribute("viewBox"), geometry: [...drawing.querySelectorAll("path")].map((item) => item.getAttribute("d")),
        })), { view: fixture.figures[episode.actor].view, geometry: fixture.figures[episode.actor].geometry });
        assert.equal(await overlay.locator("canvas").count(), 1);
        assert.equal(await flux.evaluate((el) => getComputedStyle(el).visibility), "hidden");
        await page.waitForTimeout(550);
        assert.equal(await time(), stopped);
        await close();
        await page.locator("dialog").waitFor({ state: "hidden" });
        await select("Mettre en pause").waitFor();
        await tick(stopped);
        await tap("Mettre en pause");
        assert.equal(await page.locator("#speed").inputValue(), speed);
      }
    }

    await page.locator("#import-file").setInputFiles(snapshot(fixture.raw));
    await select("Journal des prières").waitFor();
    for (const idx of [0, 2, 4]) {
      const actor = Object.keys(fixture.figures)[idx];
      const episode = fixture.episodes.find((item) => item.actor === actor);
      const expected = fixture.figures[actor];
      await tap("Journal des prières");
      await page.locator(`dialog [data-value="${episode.id}"]`).tap();
      const observed = await overlay.locator(":scope > svg").evaluate((drawing) => ({
        view: drawing.getAttribute("viewBox"), geometry: [...drawing.querySelectorAll("path")].map((item) => item.getAttribute("d")),
        body: Boolean(drawing.querySelector("g.body-shape"))
      }));
      assert.deepEqual(observed, { view: expected.view, geometry: expected.geometry, body: true });
      assert.match(await page.locator("#dialog-title").textContent(), new RegExp(expected.name));
      await capture("resident-" + idx);
      await close();
    }

    const canvas = page.locator("#map");
    await canvas.focus();
    for (let n = 0; n < 36; n++) await page.keyboard.press("ArrowLeft");
    for (let n = 0; n < 8; n++) await tap("Zoom arrière");
    assert.equal(await zoom(), 0.52);
    await page.evaluate(() => new Promise(requestAnimationFrame));
    const pixels = await canvas.evaluate((el) => [...el.getContext("2d").getImageData(5, 350, 1, 1).data]);
    assert.notDeepEqual(pixels, [20, 31, 27, 255]);
    assert.deepEqual(await world.evaluate((el) => [el.clientWidth, el.clientHeight]), [1180, 820]);
    await capture("bord-de-carte");

    await page.locator(".portrait").first().tap();
    for (let n = 0; n < 16; n++) await tap("Zoom avant");
    assert.equal(await zoom(), 6.4);
    const pawn = page.locator(".pawn[aria-pressed=true] > svg");
    const near = await pawn.boundingBox();
    assert.ok(near.height > 240 && near.x >= 0 && near.y >= 0);
    await capture("zoom-rapproche");
    const container = await canvas.boundingBox();
    const before = await pawn.boundingBox();
    await page.mouse.move(container.x + container.width * .55, container.y + container.height * .61);
    await page.mouse.down();
    await page.mouse.move(container.x + container.width * .7, container.y + container.height * .65, { steps: 7 });
    await page.mouse.up();
    await page.evaluate(() => new Promise(requestAnimationFrame));
    const after = await pawn.boundingBox();
    assert.ok(Math.abs(after.x - before.x) > 40);

    if (browser.browserType().name() === "chromium") {
      const input = await page.context().newCDPSession(page);
      const x = Math.round(container.width * .60), y = Math.round(container.height * .52);
      const points = (d) => [{ x: x - d, y, id: 1 }, { x: x + d, y, id: 2 }];
      await input.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: points(75) });
      for (const d of [65, 50, 35, 20]) {
        await input.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: points(d) });
        await page.waitForTimeout(35);
      }
      await input.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      assert.ok(await zoom() < 6.4);
      await input.detach();
    } else {
      await canvas.evaluate((el) => {
        const surface = el.parentElement;
        const capture = surface.setPointerCapture;
        // Mobile WebKit exposes tap only in Playwright. Dispatch both touch
        // pointers through the actual map handlers without native capture.
        surface.setPointerCapture = () => {};
        const send = (target, type, pointerId, clientX) => target.dispatchEvent(new PointerEvent(type, {
          pointerId, clientX, clientY: 400, button: 0, pointerType: "touch", bubbles: true,
        }));
        try {
          send(el, "pointerdown", 1, 620);
          send(el, "pointerdown", 2, 900);
          send(surface, "pointermove", 1, 680);
          send(surface, "pointermove", 2, 840);
          send(surface, "pointerup", 1, 680);
          send(surface, "pointerup", 2, 840);
        } finally {
          surface.setPointerCapture = capture;
        }
      });
      assert.ok(await zoom() < 6.4);
    }
    await page.setViewportSize({ width: 820, height: 1180 });
    assert.deepEqual(await world.evaluate((el) => [el.clientWidth, el.clientHeight]), [820, 1180]);
    assert.ok(await select("Menu de la partie").isVisible());
    assert.deepEqual(errors, []);
    console.log(`${browser.browserType().name()} · CL-01 R02 : 18 demandes, cadrage vectoriel, ×1/×10, scroll, déplacement et retour.`);
  } finally {
    await page.context().close();
  }
};
