const assert = require("node:assert/strict");

const current = (page) => page.evaluate(() => JSON.parse(MicrocosmeMesures.snapshot()));
const exposed = (page) => page.waitForFunction(() => window.MicrocosmeMesures);

module.exports = async function verifySanctuary(browser, origin) {
  const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  const errors = [];
  const page = await context.newPage();
  const url = origin + "/Microcosme/preview/mp04-r02-dev/?mesures";
  const old = origin + "/Microcosme/preview/mp04-dev/?mesures";
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(e.message));
  const click = (id) => page.locator("#" + id).click();
  const slot = (number) => page.locator(`[data-slot="${number}"]`);
  const answer = (ok) => page.once("dialog", (dialog) => ok ? dialog.accept() : dialog.dismiss());
  const phase = (stage) => page.waitForFunction((value) => JSON.parse(MicrocosmeMesures.snapshot()).stage === value, stage);
  const status = (text) => page.locator("#status").getByText(text).waitFor();
  const save = async () => { await click("save"); await status("Partie sauvegardée."); };

  async function create(index, matter, mode = "random") {
    await slot(index).click();
    await page.locator(`#matter-options [data-matter="${matter}"]`).click();
    await page.locator("#generation-mode").selectOption(mode);
    await click("generate");
    await page.locator("#founder-name").fill("Aube");
    await click("validate-founder");
  }

  try {
    await page.addInitScript(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (value, key) {
        if (window.proofQuota && this.transaction.db.name === "microcosme-mp04-r02" && this.name === "selection") {
          throw new DOMException("Quota R02", "QuotaExceededError");
        }
        return put.call(this, value, key);
      };
    });
    await page.goto(url);
    await exposed(page);
    assert(await page.locator("#world").isHidden());
    assert.equal(await page.locator(".platform[data-state=empty]").count(), 6);
    assert(await page.locator("#ritual").isDisabled());
    await slot(5).click();
    await page.locator('#matter-options [data-matter="terre"]').click();
    assert.equal(await slot(5).getAttribute("data-state"), "matter");
    await click("manual-f");
    assert.equal(await slot(5).getAttribute("data-state"), "modelage");
    assert(await page.locator("#founder-preview svg").isVisible());
    await page.locator("#founder-name").fill("Aube");
    const family = (key) => page.locator(`[data-family="${key}"]`).click();
    await family("pigment");
    const slider = page.getByRole("slider", { name: "Pigmentation", exact: true });
    await slider.evaluate((node) => {
      node.value = "42";
      node.dispatchEvent(new Event("input", { bubbles: true }));
      node.dispatchEvent(new Event("change", { bubbles: true }));
    });
    assert.equal((await current(page)).founders[5].appearance.biology.skin.pigmentation, 42);
    await family("hair");
    await page.getByText("Références visuelles", { exact: true }).click();
    await page.locator(".visual-references svg").first().waitFor();
    await family("face");
    await page.getByText("Yeux et traits du visage", { exact: true }).click();
    await page.getByText("Forme des yeux", { exact: true }).click();
    await page.getByText("Références visuelles", { exact: true }).first().click();
    await page.locator(".visual-references svg").first().waitFor();
    const manual = (await current(page)).founders[5];
    await click("generate-family");
    assert((await current(page)).founders[5].undo);
    await save();
    const before = await current(page);
    await page.reload();
    await exposed(page);
    assert.deepEqual(await current(page), before);
    await slot(5).click();
    assert(await page.locator("#consultation").isVisible());
    await click("edit-founder");
    await click("undo-generation");
    assert.deepEqual((await current(page)).founders[5].appearance, manual.appearance);
    answer(false);
    await click("generate");
    assert.deepEqual((await current(page)).founders[5].appearance, manual.appearance);
    await click("validate-founder");
    await click("next-founder");
    assert.match(await page.locator("#founder-title").textContent(), /1/);
    await click("overview");

    for (const [i, matter, mode] of [[0,"bois","adult-h"], [1,"roche","adult-f"], [2,"terre","random"], [3,"bois","adult-h"], [4,"roche","adult-f"]]) {
      await create(i, matter, mode);
      const f = (await current(page)).founders[i];
      if (mode !== "random") assert.equal(f.appearance.biology.body, mode);
    }
    await click("after-overview");
    assert.equal(await page.locator(".platform[data-state=ready] svg").count(), 6);
    const svgIds = await page.locator(".platform svg [id]").evaluateAll((nodes) => nodes.map((node) => node.id));
    assert.equal(svgIds.length, new Set(svgIds).size);
    assert.equal(await page.locator("#residents button").count(), 0);

    answer(false);
    await click("ritual");
    assert.equal((await current(page)).stage, "sanctuary");
    answer(true);
    await click("ritual");
    await phase("terrestrial");
    assert.equal(await page.locator("#residents button").count(), 0);
    await page.reload();
    await exposed(page);
    assert(await page.locator("#land-panel").isVisible());
    assert(await page.locator("#skip-ritual").isHidden());
    assert.match(await page.locator("#clock").textContent(), /Pause/);
    await click("back-sanctuary");
    assert.equal(await page.locator(".platform[data-state=ready]").count(), 6);

    await page.setViewportSize({ width: 390, height: 844 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const sizes = await page.locator(".platform").evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect()));
    assert(sizes.every(({ width, height }) => width >= 44 && height >= 44));
    await page.setViewportSize({ width: 1180, height: 820 });
    answer(true);
    await click("ritual");
    await phase("terrestrial");
    await page.locator("#skip-ritual").evaluate((node) => { if (!node.hidden) node.click(); });

    await page.locator('[data-place="lisiere"]').click();
    await page.locator("#map-lights i:not([hidden])").nth(5).waitFor();
    const initial = (await current(page)).anchor;
    await page.locator("#birth-point option").last().evaluate((node) => {
      node.parentElement.value = node.value;
      node.parentElement.dispatchEvent(new Event("change"));
    });
    assert.notEqual((await current(page)).anchor, initial);
    await page.locator('[data-place="gue"]').click();
    const draft = await current(page);
    await save();
    await page.evaluate(() => { window.proofQuota = true; });
    answer(true);
    await click("first-breath");
    await status(/Quota R02/);
    assert.deepEqual(await current(page), draft);
    await page.evaluate(() => { window.proofQuota = false; });
    answer(true);
    await page.locator("#first-breath").evaluate((node) => { node.click(); node.click(); });
    await page.waitForFunction(() => JSON.parse(MicrocosmeMesures.snapshot()).phase === "living");
    await page.locator("#residents button").first().waitFor();
    assert.equal(await page.locator("#residents button").count(), 6);
    assert(await page.locator("#sanctuary").isHidden());
    await page.waitForFunction(() => JSON.parse(MicrocosmeMesures.snapshot()).world.hour > 8);
    await click("play");
    const born = await current(page);
    assert.equal(born.event.place, "gue");
    assert.equal(born.anchor, draft.anchor);
    assert.equal(new Set(born.world.people.map((p) => p.resident.identity.id)).size, 6);
    await page.locator("#residents button").first().click();
    assert.match(await page.locator("#trace").textContent(), /premier souffle/);
    await save();
    await page.reload();
    await exposed(page);
    assert.deepEqual(await current(page), born);
    assert.match(await page.locator("#clock").textContent(), /Pause/);

    // Create a genuine R01 local save through the original UI and reopen it in R02.
    const historical = await context.newPage();
    await historical.goto(old);
    await exposed(historical);
    await historical.locator('[data-place="gue"]').click();
    await historical.locator("#to-founders").click();
    await historical.locator("#fill").click();
    await historical.locator("#to-summary").click();
    historical.once("dialog", (dialog) => dialog.accept());
    await historical.locator("#first-breath").click();
    await historical.locator("#residents button").first().waitFor();
    const oldWorld = await current(historical);
    await historical.close();
    await click("legacy-saves");
    answer(true);
    await page.locator("#legacy-list").selectOption(oldWorld.id);
    await status("Copie restaurée en pause.");
    const reopened = await current(page);
    assert.equal(reopened.phase, "living");
    assert.equal(reopened.schema, oldWorld.schema);
    assert.deepEqual(reopened.world.people.map((p) => p.resident.identity.id), oldWorld.world.people.map((p) => p.resident.identity.id));
    assert(await page.locator("#sanctuary").isHidden());
    assert(await page.locator("#first-breath").isHidden());
    assert.deepEqual(errors, []);
    console.log(`${browser.browserType().name()} MP04-R02 · sanctuaire, curseurs, undo, rituel, placement, quota et R01 OK`);
  } finally { await context.close(); }
};
