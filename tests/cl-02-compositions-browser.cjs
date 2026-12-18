const assert = require("node:assert/strict");

module.exports = async function verifyCompositions(browser, root) {
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", r => { if (!r.url().startsWith(root + "/")) errors.push(r.url()); });
  page.on("response", r => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
  try {
    await page.addInitScript(() => {
      window.opens = 0;
      const open = IDBFactory.prototype.open;
      IDBFactory.prototype.open = function (...args) { window.opens++; return open.apply(this, args); };
      window.original = window.localStorage;
      original.setItem("other-edition", "inchangée");
    });
    const ready = async (valid = true) => {
      await page.waitForSelector('body[aria-busy="false"]');
      if (valid) assert.equal(await page.isVisible("#notice"), false, await page.textContent("#notice"));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    };
    const tap = async (selector, valid) => { await page.locator(selector).tap(); await ready(valid); };
    const code = () => page.inputValue("#code");
    const facts = () => page.innerText("#facts");
    const image = () => page.evaluate(() => {
      const c = document.getElementById("scene");
      const data = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      const colors = new Set();
      for (let i = 0; i < data.length; i += 512) colors.add(data[i] * 256 + data[i + 1]);
      return colors.size;
    });
    await page.goto(root + "/preview/cl-02-compositions/");
    await ready();
    assert.ok(await image() > 100);
    const original = await code(), initial = await facts();
    await tap("#compare");
    await tap("#path");
    assert.match(await page.innerText("#legend"), /passage continu/);
    await tap("#groupView");
    assert.match(await page.innerText("#legend"), /Baies et fleurs/);
    for (const kind of ["forest", "clearing"]) {
      await tap('[data-kind="' + kind + '"]');
      const variants = new Set([await code()]);
      for (let i = 0; i < 2; i++) { await tap("#next"); variants.add(await code()); }
      assert.equal(variants.size, 3);
      assert.match(await facts(), /Baies et fleurs/);
    }
    assert.match(await facts(), /source accessible/);
    assert.ok(await page.isVisible("#pin"));
    await tap("#compare");
    await page.setViewportSize({ width: 820, height: 1180 });
    await tap('[data-kind="edge"]');
    assert.equal(await page.locator("#transition tr").count(), 6);
    await page.selectOption("#group", "stones");
    await page.selectOption("#mode", "line");
    await page.selectOption("#passage", "1");
    await tap("#rock");
    for (const [id, value] of [["spacing", 22], ["conifers", 80], ["density", 115]])
      await page.locator("#" + id).evaluate((slider, v) => {
        slider.value = v;
        slider.dispatchEvent(new Event("input", { bubbles: true }));
      }, value);
    await tap("#generate");
    assert.match(await code(), /115\.80\.22\.line\.stones\.1\.1$/);
    assert.match(await facts(), /Rocaille et baies/);
    const tuned = await code(), previous = await facts();
    await tap("#impossible", false);
    assert.match(await page.innerText("#notice"), /Passage impossible/);
    assert.equal(await code(), tuned);
    assert.equal(await facts(), previous);
    await tap("#remove", false);
    const changed = await facts();
    assert.notEqual(changed, previous);
    await tap("#path", false);
    await tap("#read", false);
    assert.equal(await facts(), changed);
    assert.equal(await code(), tuned);
    await page.reload();
    await ready();
    await tap("#recover");
    await page.fill("#reference", tuned);
    await tap("#restore .primary");
    assert.equal(await facts(), previous);
    await tap("#recover");
    await page.fill("#reference", "C9.test");
    await tap("#restore .primary");
    assert.match(await page.innerText("#invalid"), /Incompatibilité/);
    await page.fill("#reference", original);
    await tap("#restore .primary");
    assert.equal(await facts(), initial);
    assert.equal(await code(), original);
    assert.deepEqual(await page.evaluate(() => [window.opens, window.original.getItem("other-edition"),
      window.original.length, sessionStorage.length]), [0, "inchangée", 1, 0]);
    assert.deepEqual(errors, []);
    console.log(browser.browserType().name(), "· CL-02 lot 02 · lieux, variantes, réglages, état, rejeu et isolation");
  } finally { await page.close(); }
};
