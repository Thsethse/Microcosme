const assert = require("node:assert/strict");
const fs = require("node:fs/promises");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const openSnapshot = (page) => page.evaluate(() => JSON.parse(MicrocosmeMesures.snapshot()));
const stored = (page, alter) => page.evaluate((alter) => new Promise((resolve, reject) => {
  const request = indexedDB.open("microcosme-mp03-r01", 1);
  request.onerror = () => reject(request.error);
  request.onsuccess = () => {
    const db = request.result;
    const transaction = db.transaction("snapshots", alter ? "readwrite" : "readonly");
    const table = transaction.objectStore("snapshots");
    const read = table.get("partie");
    read.onsuccess = () => {
      if (alter === "corrupt") table.put({ ...read.result, raw: "?" }, "partie");
      if (alter === "advance") table.put({ ...read.result, revision: read.result.revision + 1 }, "partie");
    };
    transaction.onabort = () => reject(transaction.error);
    transaction.oncomplete = () => { db.close(); resolve(read.result); };
  };
}), alter);
const waitForStatus = (page, pattern) => page.waitForFunction(
  (source) => new RegExp(source).test(document.getElementById("status").textContent), pattern.source,
);
const visible = (page) => page.locator("#game").waitFor();
const clock = ({ day, hour }) => (day - 1) * 24 + hour;

const camera = (page) => page.evaluate(() => MicrocosmeMesures.camera());
async function pinch(page, end) {
  await page.locator("#map").evaluate((el, end) => {
    const { x, y, width } = el.getBoundingClientRect();
    const send = (type, pointerId, clientX) => el.dispatchEvent(new PointerEvent(type, {
      pointerId, pointerType: "touch", clientX: x + clientX * width,
      clientY: y + 100, button: 0, bubbles: true,
    }));
    send("pointerdown", 11, .31);
    send("pointerdown", 12, .36);
    send("pointermove", 12, end);
    send("pointerup", 12, end);
    send("pointermove", 11, .311);
    send("pointerup", 11, .311);
  }, end);
}

module.exports = async function verifyMP03(browser, origin) {
  const context = await browser.newContext({
    viewport: { width: 1180, height: 820 }, hasTouch: true, deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  const errors = [];
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  const url = origin + "/Microcosme/preview/mp03-dev/?mesures";
  try {
    // A real R01 save on the same origin remains readable by R02.
    const historical = await context.newPage();
    await historical.goto(origin + "/Microcosme/preview/mp03-r01/?mesures");
    await visible(historical);
    const r01 = await openSnapshot(historical);
    // Navigate away to run R01's pagehide handler and observe release before opening R02.
    await historical.goto(origin + "/Microcosme/preview/mp03-r01/play.css");
    await historical.waitForFunction(async () => {
      const locks = await navigator.locks.query();
      return !locks.held.some(({ name }) => name === "microcosme-mp03-r01-partie");
    });
    await historical.close();
    await page.goto(url);
    await visible(page);
    const protectedKeys = ["microcosme-v03", "microcosme-v02", "microcosme-material-lab-v1",
      "microcosme-six-engines-v1", "microcosme.bio-socle-04-r01.population"];
    await page.evaluate((keys) => keys.forEach((key, index) => localStorage.setItem(key, "historique-" + index)), protectedKeys);
    const initial = await openSnapshot(page);
    assert.equal(initial.people.length, 6);
    assert.deepEqual(initial, r01);
    assert.match(await page.locator("#clock").textContent(), /Pause/);

    for (const p of initial.people) {
      await page.locator(`#residents [data-resident="${p.resident.identity.id}"]`).tap();
      assert.equal(await page.locator("#portrait").getAttribute("data-resident"), p.resident.identity.id);
      assert.equal(await page.locator("#name").textContent(), p.name);
      assert.equal(await page.locator("#position").textContent(), `(${p.position.x}, ${p.position.y})`);
    }
    const svgProof = await page.evaluate(async () => {
      const { createDrawingCache } = await import("../bio-socle-04-r01/drawings.mjs");
      const data = JSON.parse(MicrocosmeMesures.snapshot()).people[1].resident;
      const drawings = createDrawingCache();
      const documents = ["pawn", "pawn", "portrait", "thumbnail"].map((size) => drawings.draw(data, size));
      const ids = documents.flatMap((svg) => [...svg.querySelectorAll("[id]")].map((e) => e.id));
      return { unique: ids.length === new Set(ids).size, count: ids.length,
        mark: documents.slice(0, 3).every((svg) => svg.querySelector("[data-bio-scars]")) };
    });
    assert.ok(svgProof.unique && svgProof.count > 0 && svgProof.mark);
    assert.deepEqual(await openSnapshot(page), initial);

    await page.locator("#home").click();
    const box = await page.locator("#map").boundingBox();
    const beforePan = await page.evaluate(() => MicrocosmeMesures.camera());
    await page.mouse.move(box.x + box.width * .55, box.y + box.height * .45);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * .4, box.y + box.height * .5, { steps: 4 });
    await page.mouse.up();
    assert.notEqual((await page.evaluate(() => MicrocosmeMesures.camera())).x, beforePan.x);
    const beforeZoom = await page.evaluate(() => MicrocosmeMesures.camera().zoom);
    await pinch(page, .90);
    assert.ok((await page.evaluate(() => MicrocosmeMesures.camera().zoom)) > beforeZoom);

    await page.locator("#edge").click();
    await page.locator("#targets button:visible").first().tap();
    const selected = await page.locator("#portrait").getAttribute("data-resident");
    assert.ok(initial.people.some((p) => p.resident.identity.id === selected));
    await page.locator("#follow").click();
    assert.equal(await page.locator("#follow").getAttribute("aria-pressed"), "true");
    for (let i = 0; i < 10; i++) await page.locator("#zoom-in").click();
    const closeUp = await camera(page);
    const birthPosition = initial.people.find((p) => p.resident.identity.id === selected).position;
    assert.equal(closeUp.zoom, 6);
    assert.ok(closeUp.y < birthPosition.y + .5 - 51 / 32);
    assert.ok(closeUp.y + closeUp.height > birthPosition.y + .5 + 5 / 32);
    assert.equal(await page.locator("#follow").getAttribute("aria-pressed"), "true");
    for (let i = 0; i < 10; i++) await page.locator("#zoom-out").click();
    assert.ok((await camera(page)).zoom < 1);
    assert.equal(await page.locator("#follow").getAttribute("aria-pressed"), "true");
    await pinch(page, .98);
    assert.equal((await camera(page)).zoom, 6);
    assert.equal(await page.locator("#follow").getAttribute("aria-pressed"), "true");
    await page.locator("#zoom-out").click();
    const chosenZoom = (await camera(page)).zoom;
    await page.locator("#play").click();
    await page.waitForFunction((initialHour) =>
      JSON.parse(MicrocosmeMesures.snapshot()).hour !== initialHour, initial.hour);
    await page.locator("#speed").click();
    await page.waitForFunction((initialHour) =>
      JSON.parse(MicrocosmeMesures.snapshot()).hour >= initialHour + 4, initial.hour);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      document.dispatchEvent(new Event("visibilitychange"));
      delete document.hidden;
    });
    const stopped = await openSnapshot(page);
    await sleep(350);
    assert.equal(clock(await openSnapshot(page)), clock(stopped));
    assert.match(await page.locator("#clock").textContent(), /Pause/);

    assert.equal((await camera(page)).zoom, chosenZoom);
    assert.equal(await page.locator("#follow").getAttribute("aria-pressed"), "true");
    await page.locator("#follow").click();
    assert.equal(await page.locator("#follow").getAttribute("aria-pressed"), "false");
    await page.locator("#follow").click();
    await page.locator("#home").click();
    assert.equal(await page.locator("#follow").getAttribute("aria-pressed"), "false");
    await page.locator("#follow").click();
    const dragBox = await page.locator("#map").boundingBox();
    await page.mouse.move(dragBox.x + dragBox.width * .4, dragBox.y + dragBox.height * .4);
    await page.mouse.down();
    await page.mouse.move(dragBox.x + dragBox.width * .55, dragBox.y + dragBox.height * .4, { steps: 4 });
    await page.mouse.up();
    assert.equal(await page.locator("#follow").getAttribute("aria-pressed"), "false");

    await page.locator("#witness").click();
    const fieldPixels = async () => {
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      return page.locator("#forest").evaluate((canvas) => {
        const c = MicrocosmeMesures.camera();
        const scale = canvas.width / c.width;
        const x = Math.round((37.08 - c.x) * scale);
        const y = Math.round((34.08 - c.y) * scale);
        const span = Math.floor(scale * .84);
        const { data } = canvas.getContext("2d").getImageData(x, y, span, span);
        // A passing resident can cover the middle of the tile. Sample the plot.
        let fieldColor = 0;
        for (let i = 0; i < data.length; i += 4) {
          fieldColor += Number(data[i] === 148 && data[i + 1] === 108 && data[i + 2] === 70);
        }
        return fieldColor;
      });
    };
    const fieldBefore = await fieldPixels();
    await page.locator("#remove-field").click();
    const fieldAfter = await fieldPixels();
    assert.match(await page.locator("#field").textContent(), /retiré/);
    assert.ok(fieldBefore > fieldAfter, "la surface visible du champ a disparu");
    await page.locator("#save").click();
    await waitForStatus(page, /Partie sauvegardée/);
    const saved = await openSnapshot(page);
    assert.equal(saved.stock["champ-village"], 0);
    assert.ok(saved.witnessEvent.amount > 0);

    const other = await context.newPage();
    await other.goto(url);
    await visible(other);
    assert.match(await other.locator("#status").textContent(), /lecture seule/);
    assert.ok(await other.locator("#save").isDisabled());
    await other.close();

    await page.reload();
    await visible(page);
    assert.match(await page.locator("#clock").textContent(), /Pause/);
    assert.deepEqual(await openSnapshot(page), saved);
    assert.deepEqual(await page.evaluate((keys) => keys.map((key) => localStorage.getItem(key)), protectedKeys),
      protectedKeys.map((_, i) => "historique-" + i));
    for (const viewport of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }]) {
      await page.setViewportSize(viewport);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.locator("#residents button").first().tap();
    }

    const record = await stored(page);
    await page.evaluate(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (...args) {
        IDBObjectStore.prototype.put = put;
        throw new DOMException("Quota simulé pour le test", "QuotaExceededError");
      };
    });
    await page.locator("#save").click();
    await waitForStatus(page, /Sauvegarde impossible/);
    assert.deepEqual(await stored(page), record);

    const downloading = page.waitForEvent("download");
    await page.locator("#export").click();
    const download = await downloading;
    assert.deepEqual(JSON.parse(await fs.readFile(await download.path(), "utf8")), saved);
    await page.locator("#import").setInputFiles({
      name: "broken.json", mimeType: "application/json", buffer: Buffer.from('{"version":99}'),
    });
    await waitForStatus(page, /Import impossible/);
    assert.deepEqual(await stored(page), record);
    const portable = structuredClone(initial);
    for (const [i, p] of portable.people.entries()) {
      p.resident.identity.id = String(i + 1).padStart(32, "0");
    }
    await page.locator("#follow").click();
    page.once("dialog", async (dialog) => dialog.accept());
    await page.locator("#import").setInputFiles({
      name: "copy.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(portable)),
    });
    await waitForStatus(page, /Copie restaurée en pause/);
    assert.deepEqual(await openSnapshot(page), portable);

    const previous = await stored(page, "advance");
    await page.locator("#save").click();
    await waitForStatus(page, /modifiée par un autre onglet/);
    assert.ok(await page.locator("#save").isDisabled());
    assert.equal((await stored(page)).revision, previous.revision + 1);
    const { backup } = await stored(page, "corrupt");
    await page.reload();
    await visible(page);
    assert.match(await page.locator("#status").textContent(), /Dernière copie exploitable ouverte/);
    assert.ok(await page.locator("#save").isDisabled());
    assert.deepEqual(await openSnapshot(page), JSON.parse(backup));
    assert.equal((await stored(page)).raw, "?");
    assert.deepEqual(errors, []);
    console.log(`${browser.browserType().name()} MP03 R02 · zoom et suivi, compatibilité R01, terrain, reprise et protections OK`);
  } finally {
    await context.close();
  }
};
