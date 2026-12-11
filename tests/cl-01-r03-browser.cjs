const assert = require("node:assert/strict");
const fs = require("node:fs/promises");

module.exports = async function verifyCL01R03(browser, base, { baseline = false } = {}) {
  const page = await browser.newPage({ viewport: { width: 820, height: 1180 }, hasTouch: true,
    isMobile: true, deviceScaleFactor: 2, acceptDownloads: true, reducedMotion: "reduce" });
  page.setDefaultTimeout(10000);
  const engine = browser.browserType().name();
  const evidence = { engine, interactions: [], transitions: [] };
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const buttons = (act) => page.locator(`[data-act="${act}"]`);
  const control = (label) => page.getByRole("button", { name: label, exact: true });
  const dialog = page.locator("#dialog");
  const time = () => page.locator("#time").textContent();
  const zoom = () => page.locator("#inhabitants").evaluate((el) => Number(el.style.getPropertyValue("--map-zoom")));
  const view = (phase) => page.evaluate((phase) => {
    const rect = (selector) => document.querySelector(selector).getBoundingClientRect().toJSON();
    const vv = visualViewport;
    const map = document.querySelector("#map");
    return { phase, viewport: vv && { width: vv.width, height: vv.height, top: vv.offsetTop, left: vv.offsetLeft,
      pageTop: vv.pageTop, pageLeft: vv.pageLeft, scale: vv.scale }, inner: [innerWidth, innerHeight],
    scroll: [scrollX, scrollY, document.scrollingElement.scrollLeft, document.scrollingElement.scrollTop],
    focus: [document.activeElement?.tagName, document.activeElement?.type, document.activeElement?.dataset.act],
    controls: rect(".world-controls"), map: rect("#map"), footer: rect(".world-footer"),
    bitmap: [map.width, map.height], orientation: matchMedia("(orientation: portrait)").matches ? "portrait" : "landscape" };
  }, phase);
  const nextTick = (previous) => page.waitForFunction((last) => document.querySelector("#time").value !== last, previous);
  const assertFit = ({ viewport, controls, map, footer, inner, scroll, bitmap }) => {
    assert.ok(controls.top >= viewport.top && footer.bottom <= viewport.top + viewport.height + 1);
    assert.ok(controls.left >= viewport.left && footer.right <= viewport.left + viewport.width + 1);
    assert.deepEqual([map.width, map.height], inner);
    assert.deepEqual(bitmap, inner.map((size) => size * 2));
    assert.deepEqual(scroll, [0, 0, 0, 0]);
  };

  let cdp;
  try {
    await page.goto(base + "/preview/cl-01-r02/");
    if (engine === "chromium") cdp = await page.context().newCDPSession(page);
    const fixture = await page.evaluate(async () => {
      const edition = await import("./story.mjs");
      const { moment } = await import("../mp06-dev/projection.mjs");
      const { W, H } = await import("../j01/territory.mjs");
      let slot = 0;
      const game = edition.birth(edition.prepare({ seed: 2, rngState: 3, id: "2".padStart(32, "0"),
        allocate: () => (128 + ++slot).toString(16).padStart(32, "0") }));
      const { world } = game;
      const person = world.state.people[0];
      const tempo = { speed: 1, paused: true, remaining: 500 };
      person.body.water = 10;
      world.step();
      const spring = game.territory.sites.find(({ id }) => id === "source-3");
      const raw = edition.snapshot(game, tempo);
      world.state.people[1].body.water = 10;
      const insertion = edition.snapshot(game, tempo);
      person.body.water = 100;
      const expiration = edition.snapshot(game, tempo);
      const sample = edition.restore(raw);
      const api = sample.world.guidance.prayerWorkshop;
      for (let n = 0; n < 16; n++) sample.world.step();
      const actor = sample.world.state.people.find((member) => api.landmarks(member.id).length > 0);
      actor.body.water = 10;
      sample.world.step();
      const { open } = api.prayers().find(({ open }) => open.actor === actor.id && open.facts.need === "water");
      const destination = sample.territory.sites[0].cell;
      api.quote(actor.id, "sign", { destination }, open.id);
      const encounter = { raw: edition.snapshot(sample, tempo), clock: moment(sample.world.state.time),
        actor: actor.id, prayer: open.id, destination, name: actor.name };
      api.create(actor.id, "sign", { destination }, null, "r03-save-sign");
      api.create(actor.id, "vision", { landmark: api.landmarks(actor.id)[0].id, direction: "S", hours: 2 }, null,
        "r03-save-vision");
      api.create(actor.id, "gift", { need: "water", amount: 2 }, null, "r03-save-gift");
      api.create(actor.id, "exaltation", { capacity: "speed", intensity: 30, hours: 2 }, null, "r03-save-exaltation");
      return { raw, insertion, expiration, prayer: world.guidance.prayerWorkshop.prayers()[0].open.id,
        clock: moment(world.state.time), cells: { spring: spring.cell, sanctuary: game.territory.data.sanctuary, width: W, height: H },
        person: person.id, encounter, active: edition.snapshot(sample, tempo) };
    });
    const load = async (raw = fixture.raw, clock = fixture.clock) => {
      await page.evaluate(() => {
        const previous = document.querySelector(".portrait");
        if (previous) previous.dataset.oldFixture = "";
      });
      await page.locator("#import-file").setInputFiles({
        name: "r02.json", mimeType: "application/json", buffer: Buffer.from(raw),
      });
      await page.waitForFunction(({ clock }) => !document.querySelector("#world").hidden &&
        !document.querySelector("[data-old-fixture]") &&
        document.querySelector("#time").value === clock && document.querySelector("#pause").getAttribute("aria-pressed") === "true",
      { clock });
    };

    await page.evaluate(() => {
      let serial = 0;
      const ids = new WeakMap();
      const identify = (el) => {
        if (!ids.has(el)) ids.set(el, ++serial);
        return ids.get(el);
      };
      window.trace = { input: [], ticks: [], long: [], removals: [] };
      const target = () => document.querySelector("[data-measured]");
      const limit = (list, item) => { if (list.length < 200) list.push(item); };
      const onEvent = (event) => {
        const control = event.target.closest("button, summary, select, canvas") ?? event.target;
        const tracked = target();
        const point = [event.clientX, event.clientY];
        const box = control.getBoundingClientRect();
        limit(trace.input, { type: event.type, pointer: event.pointerType, at: performance.now(), stamp: event.timeStamp,
          id: identify(control), label: control.dataset.act ?? control.tagName, value: control.dataset.value,
          tracked: tracked && identify(tracked),
          connected: tracked?.isConnected, hit: document.elementFromPoint(...point)?.closest("button, summary, select, canvas") === control,
          xy: [box.x, box.y], point });
      };
      for (const type of ["pointerdown", "pointerup", "pointercancel", "click"]) document.addEventListener(type, onEvent, true);
      new MutationObserver((records) => {
        for (const { removedNodes } of records) {
          for (const node of removedNodes) {
            if (node.nodeType !== Node.ELEMENT_NODE) continue;
            const controls = [...node.querySelectorAll("button, summary")];
            if (node.matches("button, summary")) controls.push(node);
            for (const control of controls) {
              if (ids.has(control)) limit(trace.removals, { id: identify(control), at: performance.now() });
            }
          }
        }
      }).observe(document.querySelector("#world"), { childList: true, subtree: true });
      new MutationObserver(() => {
        const value = document.querySelector("#time").value;
        if (trace.ticks.at(-1)?.value !== value) limit(trace.ticks, { value, at: performance.now() });
      }).observe(document.querySelector("#time"), { childList: true });
      if (PerformanceObserver.supportedEntryTypes.includes("longtask")) {
        new PerformanceObserver((records) => {
          for (const entry of records.getEntries()) limit(trace.long, { at: entry.startTime, duration: entry.duration });
        }).observe({ type: "longtask" });
      }
    });

    const press = async (selector, hold, afterDown = async () => {}) => {
      const box = await (await page.waitForFunction((selector) => {
        const rect = document.querySelector(selector)?.getBoundingClientRect();
        return rect?.width && rect.height && rect.toJSON();
      }, selector)).jsonValue();
      const x = Math.round(box.x + box.width / 2);
      const y = Math.round(box.y + box.height / 2);
      if (cdp) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
        await afterDown();
        await page.waitForTimeout(hold);
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      } else {
        await page.mouse.move(x, y);
        await page.mouse.down();
        await afterDown();
        await page.waitForTimeout(hold);
        await page.mouse.up();
      }
    };

    const inspect = async () => {
      const canvas = page.locator("#map");
      const coords = await canvas.evaluate((el, { spring, sanctuary, width, height }) => {
        const scale = Math.max(12, Math.min(el.clientWidth / 21, el.clientHeight / 15));
        const clamp = (cell, half, length) => Math.min(length - half, Math.max(cell + .5, half));
        return { x: Math.round(el.clientWidth / 2 + (spring % width + .5 -
          clamp(sanctuary % width, el.clientWidth / (2 * scale), width)) * scale),
        y: Math.round(el.clientHeight / 2 + (Math.floor(spring / width) + .5 -
          clamp(Math.floor(sanctuary / width), el.clientHeight / (2 * scale), height)) * scale) };
      }, fixture.cells);
      await canvas.tap({ position: coords });
      await page.locator("#inspection-copy summary").first().waitFor();
    };

    for (const speed of ["1", "10"]) {
      await page.setViewportSize({ width: 820, height: 1180 });
      const summary = page.locator("#inspection-copy summary").first();
      let executed = 0;
      for (let count = 0; count < 3; count++) {
        await load();
        await page.locator("#speed").selectOption(speed);
        await inspect();
        await buttons("pause").tap();
        const previous = await time();
        await summary.evaluate((el) => {
          el.dataset.measured = "";
          for (const list of Object.values(trace)) list.length = 0;
        });
        await press("#inspection-copy summary", speed === "1" ? 640 : 180);
        await page.waitForTimeout(60);
        const info = await page.evaluate(() => structuredClone(trace));
        const open = await summary.evaluate((el) => el.parentElement.open);
        if (open) executed++;
        evidence.interactions.push({ target: "summary", speed, count, previous, after: await time(), open, ...info });
        if (!baseline) {
          const [down, up, click] = info.input;
          assert.deepEqual(info.input.map(({ type }) => type), ["pointerdown", "pointerup", "click"]);
          assert.equal(down.id, up.id);
          assert.equal(up.id, click.id);
          assert.ok(info.ticks.length > 0);
        }
      }
      console.log(`${engine} · ×${speed} · résumé maintenu ${executed}/3 (${cdp ? "tactile" : "souris"})`);
      if (!baseline) assert.equal(executed, 3);

      for (const [situation, raw] of [["insertion", fixture.insertion], ["expiration", fixture.expiration]]) {
        await load(raw);
        await page.locator("#speed").selectOption(speed);
        const selector = `#prayer-flow [data-value="${fixture.prayer}"]`;
        const prayer = page.locator(selector);
        await prayer.evaluate((el) => {
          el.dataset.measured = "";
          for (const list of Object.values(trace)) list.length = 0;
        });
        await press(selector, speed === "1" ? 640 : 180, () => buttons("pause").evaluate((el) => el.click()));
        await page.waitForTimeout(100);
        const opened = await dialog.isVisible() ? await page.locator("#dialog-title").textContent() : null;
        const info = await page.evaluate(() => structuredClone(trace));
        evidence.interactions.push({ target: situation, speed, opened, ...info });
        console.log(`${engine} · ×${speed} · ${situation} ${opened ?? "(pas de rencontre)"}`);
        if (!baseline) {
          const actions = info.input.filter(({ type, label }) => type === "click" && label === "hear-prayer");
          assert.deepEqual(actions.map(({ value }) => value), [String(fixture.prayer)]);
          if (situation === "insertion") assert.match(opened ?? "", /^Alix ·/);
          else assert.equal(opened, null);
        }
        if (opened) await control("Fermer").tap();
      }

      await load();
      await page.locator("#speed").selectOption(speed);
      await buttons("pause").tap();
      const cadence = await page.evaluate(async () => {
        const clock = document.querySelector("#time");
        const journal = document.querySelector("#prayers");
        const first = clock.value;
        const started = performance.now();
        trace.ticks.length = 0;
        trace.long.length = 0;
        let frame;
        let previous = started;
        const gaps = [];
        const journalPositions = [];
        const moves = new MutationObserver(() => {
          const { x, y } = journal.getBoundingClientRect();
          journalPositions.push([x, y]);
        });
        moves.observe(clock, { childList: true });
        function sample(now) {
          gaps.push(now - previous);
          previous = now;
          frame = requestAnimationFrame(sample);
        }
        frame = requestAnimationFrame(sample);
        await new Promise((resolve) => setTimeout(resolve, 1650));
        moves.disconnect();
        cancelAnimationFrame(frame);
        return { first, last: clock.value, elapsed: performance.now() - started,
          frames: gaps.length, maxFrameGap: Math.max(...gaps), ticks: trace.ticks, long: trace.long, journalPositions };
      });
      evidence.interactions.push({ target: "cadence", speed, ...cadence });
      const minutes = (clock) => {
        const [, day, hour, minute] = clock.match(/J(\d+) · (\d+) h (\d+)/);
        return Number(day) * 1440 + Number(hour) * 60 + Number(minute);
      };
      const progress = minutes(cadence.last) - minutes(cadence.first);
      if (!baseline) {
        assert.ok(progress >= 2 * Number(speed) && progress <= 5 * Number(speed),
          `×${speed} · ${progress} minutes simulées pendant ${Math.round(cadence.elapsed)} ms`);
        assert.equal(new Set(cadence.journalPositions.map(String)).size, 1, "Le compte à rebours déplace le journal.");
      }

      if (!baseline && cdp) {
        await load(fixture.insertion);
        await page.locator("#speed").selectOption(speed);
        const first = page.locator(".prayer-bubble").first();
        const box = await first.boundingBox();
        const x = Math.round(box.x + box.width / 2);
        const y = Math.round(box.y + box.height / 2);
        await page.evaluate(() => { trace.input.length = 0; });
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
        await buttons("pause").evaluate((el) => el.click());
        await cdp.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
        await page.waitForFunction(() => document.querySelectorAll(".prayer-bubble").length === 2);
        assert.equal(await dialog.isVisible(), false);
        const input = await page.evaluate(() => trace.input);
        assert.ok(input.some(({ type }) => type === "pointercancel"));
        assert.ok(!input.some(({ type, label }) => type === "click" && label === "hear-prayer"));
        evidence.interactions.push({ target: "pointercancel", speed, input });
      }

      // Real touchscreen taps in both engines, including the native keyboard
      // activation path for a focused control via Enter.
      if (!baseline) {
        await load();
        await page.locator("#speed").selectOption(speed);
        await buttons("pause").tap();
        const start = await time();
        for (let n = 0; n < 3; n++) {
          await buttons("zoom-in").tap();
          await buttons("zoom-out").tap();
        }
        assert.ok(Math.abs(await zoom() - 1) < 1e-10);
        await nextTick(start);
        await page.locator(`.pawn[data-actor="${fixture.person}"]`).tap();
        assert.match(await page.locator("#perspective").textContent(), /Alix/);
        await buttons("profile").tap();
        const frozen = await time();
        assert.match(await page.locator("#dialog-title").textContent(), /Alix/);
        await control("Fermer").tap();
        await nextTick(frozen);
        await buttons("prayers").tap();
        assert.equal(await page.locator("#dialog-title").textContent(), "Prières");
        await page.keyboard.press("Escape");
        await buttons("menu").tap();
        assert.equal(await page.locator("#dialog-title").textContent(), "Partie en cours");
        await control("Fermer").focus();
        await page.keyboard.press("Enter");
        await buttons("pause").tap();
        assert.equal(await page.locator("#pause").getAttribute("aria-pressed"), "true");
        assert.equal(await page.locator("#speed").inputValue(), speed);
      }

      const openEncounter = async () => {
        await buttons("profile").tap();
        await buttons("direct-intervention").tap();
      };
      const { encounter, cells } = fixture;
      for (const viewport of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }]) {
        const numeric = viewport.width > viewport.height;
        await page.setViewportSize(viewport);
        await load(encounter.raw, encounter.clock);
        await page.locator("#speed").selectOption(speed);
        await page.locator(`.portrait[data-value="${encounter.actor}"]`).tap();
        await buttons("zoom-in").tap();
        const camera = await zoom();
        await buttons("pause").tap();
        const before = await view("carte");
        await page.locator(`#prayer-flow [data-value="${encounter.prayer}"]`).tap();
        const frozen = await time();
        if (!baseline) {
          const initialPower = await page.locator("#divine-power").textContent();
          for (const mode of ["Vision", "Don", "Exaltation", "Signe"]) {
            await control(mode).tap();
            await control("Retour").tap();
            assert.equal(await page.locator("#dialog-title").textContent(), encounter.name + " · Soif");
            assert.equal(await time(), frozen);
          }
          assert.equal(await page.locator("#divine-power").textContent(), initialPower);
        }
        await control("Signe").tap();
        evidence.transitions.push({ speed, ...await view("composition") });
        const x = encounter.destination % cells.width;
        const y = Math.floor(encounter.destination / cells.width);
        if (numeric) {
          const column = page.getByRole("spinbutton", { name: "Colonne" });
          const row = page.getByRole("spinbutton", { name: "Ligne" });
          for (const [field, value] of [[column, x + 1], [row, y + 1]]) {
            await field.tap();
            await field.selectText();
            await page.keyboard.type(String(value));
            assert.equal(await field.inputValue(), String(value));
          }
          evidence.transitions.push({ speed, ...await view("focus") });
        } else {
          const canvas = page.locator(".sign-map");
          const rect = await canvas.boundingBox();
          await canvas.tap({ position: { x: (x + .5) * rect.width / cells.width, y: (y + .5) * rect.height / cells.height } });
        }
        await page.waitForTimeout(540);
        assert.equal(await time(), frozen);
        await control("Confirmer").tap();
        await dialog.locator(".encounter-words .reception").waitFor();
        assert.match(await dialog.textContent(), /Intervention en cours/);
        evidence.transitions.push({ speed, ...await view("réaction") });
        await control("Revenir au monde").tap();
        assert.equal(await dialog.isVisible(), false);
        const after = await view("retour");
        evidence.transitions.push({ speed, numeric, before, ...after });
        assertFit(after);
        assert.equal(await zoom(), camera);
        assert.deepEqual(after.map, before.map);
        await nextTick(frozen);
        if (!baseline) {
          await buttons("pending").tap();
          assert.equal(await dialog.locator(".evolution").getByRole("button", { name: "Retirer" }).count(), 1);
          assert.match(await dialog.locator(".evolution strong").textContent(), /^Signe ·/);
          await control("Fermer").tap();
          for (const mode of ["Vision", "Don", "Exaltation"]) {
            await openEncounter();
            await control(mode).tap();
            await control("Confirmer").tap();
            assert.match(await dialog.textContent(), mode === "Vision" ? /Intervention en cours|Vision non reçue/ : /Intervention en cours/);
            await control("Revenir au monde").tap();
            assertFit(await view("retour " + mode));
          }
          await openEncounter();
          await control("Signe").tap();
          await page.getByRole("spinbutton", { name: "Ligne" }).tap();
          await page.setViewportSize(viewport.width > viewport.height ? { width: 820, height: 1180 } : { width: 1180, height: 820 });
          await page.keyboard.press("Escape");
          await dialog.waitFor({ state: "hidden" });
          const resizeStart = Date.now();
          const beforeLayout = await view("fermeture après redimensionnement");
          evidence.transitions.push({ speed, ...beforeLayout });
          await page.waitForFunction(() => {
            const viewport = window.visualViewport;
            const header = document.querySelector(".world-controls").getBoundingClientRect();
            const footer = document.querySelector(".world-footer").getBoundingClientRect();
            const map = document.querySelector("#map");
            return map.width === 2 * innerWidth && map.height === 2 * innerHeight &&
              header.top >= viewport.offsetTop && header.left >= viewport.offsetLeft &&
              footer.bottom <= viewport.offsetTop + viewport.height + 1 &&
              footer.right <= viewport.offsetLeft + viewport.width + 1;
          }, undefined, { timeout: 3000 });
          const settled = await view("dimensions stabilisées");
          evidence.transitions.push({ speed, ms: Date.now() - resizeStart, ...settled });
          assertFit(settled);
          assert.equal(await zoom(), camera);
        }
      }
    }
    if (!baseline) {
      await load(fixture.active, fixture.encounter.clock);
      await buttons("menu").tap();
      await buttons("save").tap();
      await page.getByRole("button", { name: "Enregistrer emplacement 1" }).tap();
      await dialog.waitFor({ state: "hidden" });
      await page.reload();
      await buttons("resume").tap();
      assert.equal(await time(), fixture.encounter.clock);
      await buttons("menu").tap();
      const download = page.waitForEvent("download");
      await buttons("export").tap();
      const exported = await fs.readFile(await (await download).path(), "utf8");
      assert.deepEqual(JSON.parse(exported), JSON.parse(fixture.active));
    }
    assert.deepEqual(errors, []);
    console.log(`${engine} · CL-01 R03 · parcours terminés`);
  } finally {
    if (process.env.CL_R03_MEASURE) console.log(JSON.stringify(evidence));
    await page.context().close();
  }
};
