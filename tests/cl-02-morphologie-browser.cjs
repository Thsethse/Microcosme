const assert = require("node:assert/strict");

module.exports = async function verifyMorphology(browser, root) {
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", r => { if (!r.url().startsWith(root + "/")) errors.push(r.url()); });
  try {
    await page.addInitScript(() => {
      window.opens = 0;
      const open = IDBFactory.prototype.open;
      IDBFactory.prototype.open = function (...args) { window.opens++; return open.apply(this, args); };
    });
    await page.goto(root + "/preview/cl-02-morphologie/");
    const cards = page.locator("#grid .card");
    const pins = page.locator("#pins .card");
    const ids = list => list.evaluateAll(items => items.map(c => c.dataset.id));
    const mark = async (index, list = cards) => list.nth(index).locator(".mark").tap();
    const tap = id => page.locator("#" + id).tap();
    const painted = async () => {
      await page.waitForFunction(() => [...document.querySelectorAll("#grid canvas")].every(canvas =>
        canvas.width && canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height)
          .data.some((v, i) => i % 4 === 3 && v > 150)));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    };
    await cards.first().waitFor();
    await painted();
    const originals = await ids(cards);
    assert.equal(originals.length, 6);
    assert.ok(originals[0].includes("fleche") && originals[1].includes("ramure"));
    await mark(0);
    await mark(1);
    await tap("compare");
    assert.deepEqual(await ids(cards), originals.slice(0, 2));
    await page.selectOption("#direction", "w");
    await tap("derive");
    assert.equal(await cards.count(), 2);
    assert.deepEqual(await ids(pins), [originals[1], originals[0]]);
    await page.setViewportSize({ width: 820, height: 1180 });
    await painted();
    await mark(0);
    await mark(1);
    await page.selectOption("#direction", "c");
    await tap("derive");
    assert.ok((await ids(cards)).every(id => id.includes("wc/")));
    await mark(0);
    await mark(1);
    await tap("vary");
    await painted();
    const variations = await ids(cards);
    assert.equal(new Set(variations).size, 6);
    assert.equal(new Set(variations.map(id => id.split("/")[0])).size, 2);
    await cards.nth(1).locator(".specimen").tap();
    await tap("inspect");
    const code = await page.inputValue("#code");
    assert.equal(code, variations[1]);
    assert.match(await page.innerText("#data"), /Emprise/);
    await page.locator("#detail button").tap();
    for (const family of ["shrub", "spring", "rock", "ground"]) {
      await page.selectOption("#family", family);
      await page.locator("#generation .primary").tap();
      await painted();
      assert.equal(await cards.count(), 6);
    }
    const names = await page.innerText("#grid");
    for (const label of ["Graviers", "Herbes", "Fleurs"]) assert.ok(names.includes(label));
    assert.deepEqual((await ids(pins)).slice(-2), [originals[1], originals[0]]);
    await page.selectOption("#direction", "x");
    await tap("derive");
    await painted();
    assert.ok((await ids(cards))[0].includes("x/"));
    await page.reload();
    await cards.first().waitFor();
    assert.equal(await pins.count(), 0);
    await tap("recover");
    await page.fill("#reference", "2.inconnue");
    await page.locator("#restore button").tap();
    assert.match(await page.innerText("#invalid"), /incompatible/);
    await page.fill("#reference", code);
    await page.locator("#restore button").tap();
    assert.deepEqual(await ids(cards), [code]);
    await painted();
    // Vérifier le trou transparent et la projection indépendante sur le même tracé précalculé.
    const painting = await page.evaluate(async () => {
      const { generate } = await import("./generator.mjs");
      const { realize } = await import("./geometry.mjs");
      const { prepare, paint } = await import("./canvas.mjs");
      const model = generate("vasque", 52);
      const item = realize(model);
      const before = JSON.stringify(item);
      const lines = prepare(model, item);
      const ripple = lines.find(line => line.part.cut);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 200;
      const ctx = canvas.getContext("2d");
      const [x, y] = ripple.shape.center;
      ctx.setTransform(6, 0, 0, -6, 100 - 6 * x, 100 + 6 * y);
      paint(ctx, [ripple], item);
      const empty = ctx.getImageData(100, 100, 1, 1).data[3] === 0;
      const pixels = () => ctx.getImageData(0, 0, 200, 200).data;
      const normal = pixels();
      paint(ctx, [ripple], item, { color: [26, 42, 75], opacity: .31 });
      const dark = pixels();
      return { empty, changed: normal.some((v, i) => v && v !== dark[i]),
        stable: before === JSON.stringify(item), ordered: lines.every((l, i) => !i || l.shape.layer >= lines[i - 1].shape.layer) };
    });
    assert.deepEqual(painting, { empty: true, changed: true, stable: true, ordered: true });
    assert.equal(await page.evaluate(() => window.opens), 0);
    assert.deepEqual(errors, []);
    console.log(browser.browserType().name(), "· CL-02 lot 01 · sélection, déclinaisons, familles et rejeu");
  } finally { await page.close(); }
};
