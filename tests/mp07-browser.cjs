const assert = require("node:assert/strict");

module.exports = async function verifyMP07(browser, origin, prefix = "/Microcosme") {
  const { draft, founderIDs } = await import("./mp05-fixture.mjs");
  const { incarnate, snapshot } = await import("../preview/mp07-dev/story.mjs");
  const session = incarnate(draft({ seed: 1984 }), founderIDs());
  const world = session.world;
  let episode;
  for (let minute = 0; minute < 60 && !episode; minute++) {
    world.step();
    episode = Object.values(world.autonomy.social.episodes).find(({ stage }) => stage === "waiting");
  }
  assert(episode);
  const initiator = world.state.people.find(({ id }) => id === episode.initiator);
  const recipient = world.state.people.find(({ id }) => id === episode.recipient);
  const raw = snapshot(session);
  const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const errors = [];
  const el = (id) => page.locator("#" + id);
  const actor = (id) => el("residents").locator(`button[data-resident="${id}"]`);
  page.setDefaultTimeout(15000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("dialog", (dialog) => dialog.accept());
  const ready = () => page.waitForFunction(() => window.MicrocosmeMesures);
  const observe = () => page.evaluate(() => MicrocosmeMesures.observation());
  const current = () => page.evaluate(() => MicrocosmeMesures.snapshot());
  try {
    await page.goto(origin + prefix + "/preview/mp07-dev/?mesures");
    await ready();
    assert.equal(await page.locator(".platform").count(), 6);
    await page.locator(".platform").first().tap();
    await el("matter-options").locator("button").first().tap();
    await el("manual-h").tap();
    await el("modelage-dispositions").locator("summary").tap();
    const curiosity = el("modelage-curiosity");
    await curiosity.fill("19");
    const draftRaw = JSON.parse(await current());
    assert.equal(draftRaw.modelage[0].curiosity, 19);
    await el("modelage-values").getByRole("button", { name: "Rétablir les dispositions générées" }).tap();
    assert.equal(JSON.parse(await current()).modelage[0], null);

    await el("menu-toggle").tap();
    await el("import").setInputFiles({ name: "mp07.json", mimeType: "application/json", buffer: Buffer.from(raw) });
    await page.waitForFunction(() => document.getElementById("status").textContent === "Copie restaurée en pause.");
    if (await el("game-menu").isVisible()) await el("close-menu").tap();
    assert.equal(await current(), raw);
    assert.equal(await el("residents").locator("button").count(), 6);
    await actor(initiator.id).tap();
    assert.equal((await observe()).following, initiator.id);
    assert.match(await el("subject-intent").textContent(), new RegExp(recipient.name));
    assert.match(await el("quick-facts").textContent(), /attente de réponse/);
    await el("subject-intent").tap();
    await el("causal-panel").locator("summary").tap();
    assert.match(await el("causal-facts").textContent(), new RegExp("destinataire" + recipient.name));
    const zoom = (await observe()).camera.zoom;
    await el("zoom-in").tap();
    assert((await observe()).camera.zoom > zoom);

    await el("open-person").tap();
    await page.locator('.body-topics [data-body-topic="aptitudes"]').tap();
    assert.match(await el("person-social").textContent(), /Curiosité.*Sociabilité.*Prudence.*Altruisme.*Persévérance/);
    await el("person-social").getByText("Valeurs des dispositions").tap();
    assert.match(await el("person-social").textContent(), /au premier souffle/);
    await page.locator('.body-topics [data-body-topic="savoir"]').tap();
    assert.match(await el("person-social").textContent(), /Habitants reconnus/);
    await page.locator('.body-topics [data-body-topic="vecu"]').tap();
    assert.match(await el("person-social").textContent(), new RegExp(initiator.name + " → " + recipient.name));
    const firstLink = el("person-social").locator("details").first();
    await firstLink.locator(":scope > summary").tap();
    assert.match(await firstLink.textContent(), /Familiarité.*Confiance.*Affinité.*Attachement/);
    await el("close-person").tap();
    assert.equal((await observe()).following, initiator.id);
    assert.equal(await current(), raw);

    await el("menu-toggle").tap();
    await el("save").tap();
    await page.waitForFunction(() => document.getElementById("status").textContent === "Partie sauvegardée.");
    for (let reload = 1; reload <= 3; reload++) {
      await page.reload();
      await ready();
      const restored = await current();
      assert.equal(JSON.parse(restored).base.id, session.story.id, "Partie active au rechargement " + reload);
      assert.equal(restored, raw);
      assert.match(await el("clock").textContent(), /Pause/);
    }
    await page.setViewportSize({ width: 820, height: 1180 });
    assert.equal(await el("map").evaluate((map) => Math.round(map.getBoundingClientRect().width)), 820);
    assert.deepEqual(errors, []);
    console.log(browser.browserType().name() + ": MP07 modelage, épisode social, fiche, suivi tactile et restauration en pause OK");
  } finally {
    await context.close();
  }
};
