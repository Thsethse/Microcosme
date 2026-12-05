const assert = require("node:assert/strict");

module.exports = async function verifyMP08(browser, origin, prefix = "/Microcosme") {
  const { draft, founderIDs, advance } = await import("./mp05-fixture.mjs");
  const { incarnate, snapshot } = await import("../preview/mp08-dev/story.mjs");
  const session = incarnate(draft({ seed: 1984 }), founderIDs());
  advance(session.world, 4800);
  const subject = session.world.state.people.find((person) => person.social.memories.length > 0);
  assert(subject);
  const learned = session.history.journal().find(({ type }) => type === "learning");
  assert(learned);
  const raw = snapshot(session);
  const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const errors = [];
  const el = (id) => page.locator("#" + id);
  const current = () => page.evaluate(() => MicrocosmeMesures.snapshot());
  const observe = () => page.evaluate(() => MicrocosmeMesures.observation());
  const ready = () => page.waitForFunction(() => window.MicrocosmeMesures);
  const clock = () => el("clock").textContent();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("dialog", (dialog) => dialog.accept());
  try {
    await page.goto(origin + prefix + "/preview/mp08-dev/?mesures");
    await ready();
    assert.equal(await page.locator(".platform").count(), 6);
    await el("menu-toggle").tap();
    await el("import").setInputFiles({ name: "mp08.json", mimeType: "application/json", buffer: Buffer.from(raw) });
    await page.waitForFunction(() => document.getElementById("status").textContent === "Copie restaurée en pause.");
    assert.equal(await current(), raw);
    assert.equal(await el("residents").locator("button").count(), 6);
    await el("residents").locator(`button[data-resident="${subject.id}"]`).tap();
    const before = await observe();
    await el("history-toggle").tap();
    assert.match(await el("history-heading").textContent(), /Journal de la Forêt/);
    await el("history-scope").selectOption("collectif");
    assert.match(await el("history-summary").textContent(), /Histoire collective/);
    await el("history-importance").selectOption("marquant");
    const start = el("history-list").getByRole("button", { name: /Premier souffle/ });
    await start.tap();
    assert.equal(await el("history-detail").locator("svg").count(), 6);
    for (const label of ["Comprendre", "Approfondir", "Observer"]) {
      const control = el("history-detail").getByRole("button", { name: label, exact: true });
      await control.tap();
      assert.equal(await control.getAttribute("aria-pressed"), "true");
    }
    await el("history-detail-close").tap();
    await el("history-close").tap();
    assert.deepEqual(await observe(), before);
    assert.equal(await current(), raw);

    await el("open-person").tap();
    for (const topic of ["aptitudes", "etat", "intentions", "savoir", "vecu", "relations"]) {
      await page.locator(`.body-topics [data-body-topic="${topic}"]`).tap();
      assert.equal(await page.locator(`.body-topics [data-body-topic="${topic}"]`).getAttribute("aria-pressed"), "true");
    }
    await page.locator('.body-topics [data-body-topic="vecu"]').tap();
    assert.match(await el("person-social").textContent(), new RegExp("Souvenirs conservés par " + subject.name));
    assert(await el("person-social").locator(".history-people svg").count() > 0);
    await el("person-social").locator(".history-people button").nth(1).tap();
    await el("person-social").getByRole("button", { name: /^Voir le vécu de/ }).tap();
    assert.notEqual(await el("person-title").textContent(), subject.name);
    await el("close-person").tap();
    assert.deepEqual(await observe(), before);
    assert.equal(await current(), raw);
    await el("menu-toggle").tap();
    await el("save").tap();
    await page.waitForFunction(() => document.getElementById("status").textContent === "Partie sauvegardée.");
    await page.reload();
    await ready();
    assert.equal(await current(), raw);
    assert.match(await clock(), /Pause/);
    await page.setViewportSize({ width: 820, height: 1180 });
    for (let i = 0; i < 3; i++) await el("speed").tap();
    assert.match(await el("speed").textContent(), /×10.*expérimental/);
    await el("play").tap();
    await el("history-toggle").tap();
    assert((await observe()).running);
    await el("history-close").tap();
    await el("play").tap();
    await el("history-toggle").tap();
    await el("history-scope").selectOption("");
    await el("history-importance").selectOption("");
    await el("history-person").selectOption(learned.actor);
    const learning = el("history-list").getByRole("button", { name: /apprend l’effet d’un lieu/ }).first();
    while (!(await learning.count()) && await el("history-more").isVisible()) await el("history-more").tap();
    await learning.tap();
    await el("history-detail").getByRole("button", { name: "Approfondir", exact: true }).tap();
    await el("history-detail").getByRole("button", { name: /^cause directe/ }).first().tap();
    await el("history-detail-back").tap();
    await el("history-detail").getByRole("button", { name: "Observer", exact: true }).tap();
    await el("history-detail").getByRole("button", { name: /^Sur la carte/ }).tap();
    await el("element-panel").waitFor({ state: "visible" });
    assert.equal(await el("history-panel").isVisible(), false);
    assert.deepEqual(errors, []);
    console.log(browser.browserType().name() + ": MP08 journal, profondeurs, portraits, vécu, pause et reprise OK");
  } finally { await context.close(); }
};
