const assert = require("node:assert/strict");
const fs = require("node:fs/promises");

const historyDb = "microcosme-mp04-r01";

function browserStorage({ name, id, operation, value }) {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open(name, 1);
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      const readOnly = operation === "read";
      const txn = db.transaction("snapshots", readOnly ? "readonly" : "readwrite");
      const store = txn.objectStore("snapshots");
      const request = store.get(id);
      let result;
      request.onsuccess = () => {
        result = request.result;
        if (operation === "damage") store.put({ ...result, raw: value }, id);
        if (operation === "advance") {
          store.put({ ...result, revision: result.revision + 1 }, id);
        }
      };
      txn.oncomplete = () => { db.close(); resolve(result); };
      txn.onabort = () => { db.close(); reject(txn.error); };
    };
  });
}

function installFaults() {
  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (value, key) {
    if (this.transaction.db.name === "microcosme-mp04-r01" && this.name === "selection") {
      if (window.testSaveFault === "quota") throw new DOMException("Quota de preuve", "QuotaExceededError");
      if (window.testSaveFault === "abort") this.transaction.abort();
    }
    return put.call(this, value, key);
  };
}

const current = (page) => page.evaluate(() => JSON.parse(MicrocosmeMesures.snapshot()));
const snapshot = (page, id) => page.evaluate(browserStorage, { name: historyDb, operation: "read", id });

module.exports = async function verifyMP04(browser, origin) {
  const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  const errors = [];
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const url = origin + "/Microcosme/preview/mp04-dev/?mesures";
  page.on("pageerror", (error) => errors.push(error.message));
  const click = (id) => page.locator("#" + id).click();
  const button = (n) => page.locator(`[data-slot="${n}"]`);
  const answer = (accept) => page.once("dialog", (dialog) => accept ? dialog.accept() : dialog.dismiss());
  const status = (text) => page.locator("#status").getByText(text).waitFor();
  const ready = () => page.waitForFunction(() => Boolean(window.MicrocosmeMesures));
  try {
    await page.addInitScript(installFaults);
    await page.goto(url);
    await ready();
    assert.equal((await current(page)).phase, "genesis");
    assert.equal(await page.locator("#residents button").count(), 0);
    assert.match(await page.locator("#clock").textContent(), /Pause/);
    await page.locator('[data-place="gue"]').click();
    assert.match(await page.locator("#place-facts").textContent(), /Champ de la rive \(51, 35\) · 40 portions/);
    await page.locator('[data-place="lisiere"]').click();
    assert.equal((await current(page)).place, "lisiere");
    await click("to-founders");
    await click("to-summary");
    assert(await page.locator("#first-breath").isDisabled());
    await click("back-founders");

    await button(5).click();
    await click("manual-f");
    await page.locator("#founder-name").fill("Aube");
    await page.locator("#matter").selectOption("terre");
    await page.locator("#appearance-editor > fieldset").getByLabel("Pigmentation", { exact: true }).fill("43.375");
    await page.locator("#appearance-editor > fieldset").getByLabel("Pigmentation", { exact: true }).press("Tab");
    await page.getByText("Personnalisation détaillée", { exact: true }).click();
    await page.getByText("Peau et cheveux", { exact: true }).click();
    await page.getByLabel("Tonalité", { exact: true }).fill("51.75");
    await page.getByLabel("Tonalité", { exact: true }).press("Tab");
    await click("draft-view");
    assert.equal(await page.locator("#draft-view").textContent(), "Voir le visage");
    const manual = (await current(page)).founders[5];
    assert.deepEqual(manual.appearance.biology.skin, { pigmentation: 43.375, tonality: 51.75 });
    assert.equal(manual.appearance.generation, null);

    await button(1).click();
    await click("generate");
    await click("generate-name");
    const suggested = await page.locator("#founder-name").inputValue();
    assert(suggested.trim());
    await page.locator("#founder-name").fill("Aube");
    await page.locator("#matter").selectOption("bois");
    await page.getByText("Personnalisation détaillée", { exact: true }).click();
    await page.getByText("Yeux et traits du visage", { exact: true }).click();
    await page.getByText("Iris", { exact: true }).click();
    await page.getByLabel("Hétérochromie", { exact: true }).selectOption("none");
    await page.locator("details[open]").filter({ has: page.getByText("Iris", { exact: true }) })
      .getByLabel("Couleur secondaire", { exact: true }).filter({ visible: true }).selectOption("vert");
    const mixed = (await current(page)).founders[1];
    answer(false);
    await click("generate");
    assert.deepEqual((await current(page)).founders[1], mixed);
    answer(true);
    await click("generate");
    const regenerated = (await current(page)).founders[1];
    assert.equal(regenerated.name, "Aube");
    assert.equal(regenerated.matter, "bois");
    assert.notEqual(regenerated.appearance.generation.seed, mixed.appearance.generation.seed);
    await page.locator("#matter").selectOption("roche");
    const retained = (await current(page)).founders[1];
    await click("fill");
    const draft = await current(page);
    assert.deepEqual(draft.founders[5], manual);
    assert.deepEqual(draft.founders[1], retained);
    assert.equal(await page.locator("#progress").textContent(), "6 / 6 fiches complètes");
    await click("to-summary");
    assert.equal(await page.locator("#summary-grid svg").count(), 6);
    const svgIds = await page.locator("#summary-grid svg [id]").evaluateAll((nodes) => nodes.map(({ id }) => id));
    assert(svgIds.length > 0);
    assert.equal(svgIds.length, new Set(svgIds).size);
    assert(await page.getByRole("button", { name: /Modifier le fondateur 2/ }).isEnabled());

    await click("save");
    await status("Partie sauvegardée.");
    const storedDraft = await snapshot(page, draft.id);
    assert.deepEqual(JSON.parse(storedDraft.raw), draft);
    await page.reload();
    await ready();
    assert.deepEqual(await current(page), draft);

    const other = await context.newPage();
    await other.goto(url);
    await other.waitForFunction(() => Boolean(window.MicrocosmeMesures));
    assert.equal((await current(other)).id, draft.id);
    assert(await other.locator("#save").isDisabled());
    await other.locator("#to-summary").click();
    assert(await other.locator("#first-breath").isDisabled());
    await other.close();

    await click("to-summary");
    await page.evaluate(() => { window.testSaveFault = "quota"; });
    answer(true);
    await click("first-breath");
    await page.locator("#genesis-message").getByText(/Quota de preuve/).waitFor();
    assert.deepEqual(await current(page), draft);
    assert.deepEqual(await snapshot(page, draft.id), storedDraft);
    assert.equal(await page.locator("#residents button").count(), 0);

    await page.evaluate(() => { window.testSaveFault = "abort"; });
    answer(true);
    await click("first-breath");
    await page.locator("#genesis-message").getByText(/Premier souffle impossible/).waitFor();
    assert.deepEqual(await snapshot(page, draft.id), storedDraft);
    await page.evaluate(() => { window.testSaveFault = null; });
    answer(true);
    await page.evaluate(() => {
      const button = document.querySelector("#first-breath");
      button.click();
      button.click();
    });
    await page.locator("#skip-breath").waitFor();
    const atBirth = await current(page);
    const rawBorn = await snapshot(page, draft.id);
    assert.equal(rawBorn.revision, storedDraft.revision + 1);
    assert.equal(JSON.parse(rawBorn.backup).phase, "living");
    assert.equal(atBirth.world.people.length, 6);
    assert.equal(atBirth.world.hour, 8);
    assert.equal(Object.keys(atBirth.traces).length, 6);
    assert.equal(await page.locator("#residents button").count(), 6);
    await page.locator("#residents button").first().click();
    assert.match(await page.locator("#trace").textContent(), /Éveil au premier souffle/);
    assert.equal(await page.locator("#reason").textContent(), "");
    await click("follow");
    await click("zoom-in");
    assert.equal(await page.locator("#follow").getAttribute("aria-pressed"), "true");
    await page.locator("#skip-breath").waitFor({ state: "hidden" });
    await page.waitForFunction(() => JSON.parse(MicrocosmeMesures.snapshot()).world.hour > 8);
    assert.match(await page.locator("#play").textContent(), /Mettre en pause/);
    await click("play");
    await click("save");
    await status("Partie sauvegardée.");
    const savedWorld = await current(page);
    await page.reload();
    await ready();
    assert.deepEqual(await current(page), savedWorld);
    assert.match(await page.locator("#clock").textContent(), /Pause/);
    assert(await page.locator("#genesis").isHidden());

    answer(true);
    await page.locator("#import").setInputFiles({
      name: "ancienne-genese.json", mimeType: "application/json", buffer: Buffer.from(storedDraft.raw),
    });
    await status(/déjà inscrit/);
    assert.deepEqual(await current(page), savedWorld);
    const download = page.waitForEvent("download");
    await click("export");
    const exportPath = await (await download).path();
    const exported = await fs.readFile(exportPath, "utf8");
    assert.deepEqual(JSON.parse(exported), savedWorld);
    answer(true);
    await page.locator("#import").setInputFiles({
      name: "monde.json", mimeType: "application/json", buffer: Buffer.from(exported),
    });
    await status("Copie restaurée en pause.");

    await click("new-story");
    await status("Nouvelle histoire ouverte.");
    const blank = await current(page);
    assert.notEqual(blank.id, draft.id);
    await page.locator('[data-place="gue"]').click();
    await click("to-founders");
    await click("fill");
    await click("to-summary");
    answer(true);
    await click("first-breath");
    await page.locator("#skip-breath").waitFor();
    await click("skip-breath");
    assert.equal((await current(page)).event.place, "gue");
    await click("play");

    await page.locator("#stories").selectOption(draft.id);
    await status("Partie reprise en pause.");
    assert.deepEqual(await current(page), savedWorld);
    const beforeCorruption = await snapshot(page, draft.id);
    await page.evaluate(browserStorage, { name: historyDb, operation: "damage", id: draft.id, value: '{"version":99}' });
    await page.reload();
    await ready();
    await status(/Copie de secours ouverte en lecture seule/);
    assert.equal((await current(page)).phase, "living");
    assert(await page.locator("#genesis").isHidden());
    assert(await page.locator("#save").isDisabled());
    assert.equal((await snapshot(page, draft.id)).backup, beforeCorruption.backup);

    await page.locator("#stories").selectOption(blank.id);
    await status("Partie reprise en pause.");
    const baseline = await snapshot(page, blank.id);
    await page.evaluate(browserStorage, { name: historyDb, operation: "advance", id: blank.id });
    await click("save");
    await status(/Cette partie a changé/);
    assert.equal((await snapshot(page, blank.id)).raw, baseline.raw);
    assert(await page.locator("#save").isDisabled());

    assert.deepEqual(errors, []);
    console.log(`${browser.browserType().name()} MP04 R01 · deux lieux, édition, canon, double appui, quota, interruption, copies et concurrence OK`);
  } finally {
    await context.close();
  }
};
