const assert = require("node:assert/strict");

module.exports = async function verifyMP05(browser, origin) {
  const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true,
    reducedMotion: "reduce", acceptDownloads: true });
  const url = origin + "/Microcosme/preview/mp05-dev/?mesures";
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("dialog", (dialog) => dialog.accept());
  page.setDefaultTimeout(15000);
  const el = (id) => page.locator("#" + id);
  const click = (id) => el(id).click();
  const current = () => page.evaluate(() => JSON.parse(MicrocosmeMesures.snapshot()));
  const expose = () => page.waitForFunction(() => window.MicrocosmeMesures);
  const status = (text) => el("status").getByText(text).waitFor();
  const pause = async () => {
    await click("play");
    await page.waitForFunction(() => document.getElementById("clock").textContent.includes("Pause"));
  };

  try {
    await page.addInitScript(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (value, key) {
        if (window.proofQuota && this.transaction.db.name === "microcosme-mp05-r01" && this.name === "selection") {
          throw new DOMException("Quota MP05", "QuotaExceededError");
        }
        return put.call(this, value, key);
      };
    });
    await page.goto(url);
    await expose();
    assert(await el("world").isHidden());
    assert.equal(await page.locator(".platform[data-state=empty]").count(), 6);
    for (let i = 0; i < 6; i++) {
      await page.locator(`[data-slot="${i}"]`).click();
      await page.locator('#matter-options [data-matter="terre"]').click();
      await click(i % 2 ? "generate" : "manual-f");
      await el("founder-name").fill("Aube");
      await click("validate-founder");
    }
    await click("after-overview");
    await click("ritual");
    await el("land-panel").waitFor();
    await page.locator('[data-place="gue"]').click();
    await click("first-breath");
    await el("observation").waitFor();
    await page.waitForFunction(() => !document.getElementById("clock").textContent.includes("Incarnation"));
    await pause();
    const born = await current();
    assert.equal(born.base.event.id, "premier-souffle");
    assert.equal(born.autonomy.actors.length, 6);
    assert.equal(new Set(born.autonomy.actors.map(({ id }) => id)).size, 6);
    assert.equal(born.base.world.people[0].resident.version, 2);
    assert.equal(await el("residents").locator("button").count(), 6);
    await el("residents").locator("button").first().click();
    await el("profile").waitFor();
    assert.match(await el("water").textContent(), /^8[45]$/);
    for (const speed of [2, 4, 1]) {
      await click("speed");
      assert.equal(await el("speed").textContent(), "Vitesse ×" + speed);
    }
    await click("speed");
    await click("speed");
    await click("play");
    await page.waitForFunction(() => JSON.parse(MicrocosmeMesures.snapshot()).autonomy.time >= 487);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      document.dispatchEvent(new Event("visibilitychange"));
      delete document.hidden;
    });
    const checkpoint = await current();
    assert.match(await el("clock").textContent(), /Pause/);
    assert(checkpoint.autonomy.actors.some(({ intention }) => intention));
    await click("save");
    await status("Partie sauvegardée.");
    const pending = page.waitForEvent("download");
    await click("export");
    const download = await pending;
    const exportedPath = await download.path();
    await page.evaluate(() => { window.proofQuota = true; });
    await click("remove-field");
    assert.equal((await current()).autonomy.stock["champ-village"], 0);
    await click("save");
    await el("status").getByText(/Sauvegarde impossible/).waitFor();
    await page.reload();
    await expose();
    assert.deepEqual(await current(), checkpoint);
    assert.match(await el("clock").textContent(), /Pause/);
    await page.waitForTimeout(600);
    assert.deepEqual(await current(), checkpoint);

    const other = await context.newPage();
    await other.goto(url);
    await other.waitForFunction(() => window.MicrocosmeMesures);
    assert(await other.locator("#save").isDisabled());
    await other.close();
    await el("import").setInputFiles(exportedPath);
    await status("Copie restaurée en pause.");
    assert.deepEqual(await current(), checkpoint);
    assert.deepEqual(errors, []);
    console.log(`${browser.browserType().name()} MP05 · genèse, vitesses, pause, reprise, export/import, quota et verrou OK`);
  } finally {
    await context.close();
  }
};
