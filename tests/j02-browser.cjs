const assert = require("node:assert/strict");
const fs = require("node:fs/promises");

module.exports = async function verifyJ02(browser, appRoot) {
  const page = await browser.newPage({ viewport: { width: 820, height: 1180 }, hasTouch: true,
    isMobile: true, acceptDownloads: true, reducedMotion: "reduce" });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const click = (name) => button(name).tap();
  const close = () => click("Fermer");
  const power = () => page.locator("#divine-power").textContent();
  const time = () => page.locator("#time").textContent();
  const inspectBush = async () => {
    await click("Ressources");
    assert.equal(await page.locator(".site-list button").count(), 4);
    await page.getByRole("button", { name: /^Arbuste nourricier 1 ·/ }).tap();
    await click("Évolutions");
  };

  try {
    await page.goto(appRoot + "/preview/j02/");
    await click("Charger une partie");
    assert.equal(await page.locator(".slot").count(), 3);
    await click("Retour à l’accueil");
    await click("Nouvelle partie");
    assert.equal(await page.locator(".founder").count(), 6);
    await page.getByRole("button", { name: /Confirmer le groupe/ }).tap();
    await page.getByRole("button", { name: /Donner le premier souffle/ }).tap();
    await click("Mettre en pause");
    assert.equal(await page.locator(".portrait").count(), 6);
    assert.match(await power(), /^100 disponibles/);
    await inspectBush();
    assert.equal(await page.locator(".evolution").count(), 3);
    const allocation = page.getByRole("spinbutton", { name: "Puissance investie · Régénération", exact: true });
    await allocation.fill("60");
    await click("Allouer · Régénération");
    assert.match(await power(), /40 disponibles · 60 investis · 0 gelés/);
    await close();
    await click("Zoom avant");
    await click("Zoom arrière");
    await page.locator(".portrait").first().tap();
    await click("Fiche");
    await page.getByText("Foi · 80/100", { exact: true }).waitFor();
    await close();
    await click("Menu de la partie");
    await click("Sauvegarder");
    await click("Enregistrer emplacement 1");
    await page.getByText("Partie enregistrée dans l’emplacement 1.").waitFor();
    await click("Menu de la partie");
    await click("Sauvegarder");
    await click("Enregistrer emplacement 1");
    await button("Écraser la sauvegarde").waitFor();
    await click("Annuler");
    await close();
    const before = await time();
    await page.reload();
    await click("Reprendre");
    assert.equal(await time(), before);
    assert.match(await power(), /60 investis/);

    await click("Menu de la partie");
    const downloaded = page.waitForEvent("download");
    await click("Exporter la partie");
    const exported = await downloaded;
    const raw = await fs.readFile(await exported.path(), "utf8");
    assert.equal(JSON.parse(raw).schema, "microcosme.j02");
    assert.match(exported.suggestedFilename(), /^microcosme-j02-/);
    await click("Retour à l’accueil");
    const file = (buffer) => ({ name: "partie.json", mimeType: "application/json", buffer: Buffer.from(buffer) });
    await page.locator("#import-file").setInputFiles(file(raw.replace("microcosme.j02", "microcosme.j01")));
    await page.getByText(/Import impossible/).waitFor();
    await page.locator("#import-file").setInputFiles(file(raw));
    assert.equal(await time(), before);
    assert.match(await power(), /60 investis/);
    await click("Menu de la partie");
    await click("Retour à l’accueil");
    await click("Quitter");

    const ready = await page.evaluate(async () => {
      const story = await import("./story.mjs");
      const game = story.birth(story.prepare({ seed: 3 }));
      game.world.divine.command("arbuste-1/renewal", "allocate", 60);
      for (let i = 0; i < 1440; i++) game.world.step();
      return story.snapshot(game, { speed: 10, paused: true, remaining: 50 });
    });
    await page.locator("#import-file").setInputFiles(file(ready));
    await inspectBush();
    await click("Activer");
    assert.match(await power(), /75 disponibles · 0 investis · 25 gelés/);
    await page.getByText("+2 / 6 h 00 naturelle · +4 / 6 h 00 effective", { exact: true }).waitFor();
    await click("Désactiver");
    assert.match(await power(), /^100 disponibles/);
    await click("Activer");
    await close();
    for (const viewport of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }]) {
      await page.setViewportSize(viewport);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
        document.documentElement.scrollHeight <= innerHeight));
      await page.getByRole("button", { name: /^Prières/ }).tap();
      await page.locator(".prayer svg").first().waitFor();
      await close();
    }
    await button("Relancer le temps").waitFor();
    const pausedAt = await time();
    await click("Relancer le temps");
    await page.waitForFunction((before) => document.querySelector("#time").textContent !== before, pausedAt);
    await click("Mettre en pause");
    await click("Menu de la partie");
    await click("Retour à l’accueil");
    await click("Quitter");
    const recognised = await page.evaluate(async () => {
      const story = await import("./story.mjs");
      const game = story.birth(story.prepare({ seed: 3 }));
      const { world } = game;
      world.divine.command("arbuste-1/effect", "allocate", 50);
      for (let i = 0; i < 1440; i++) world.step();
      world.divine.command("arbuste-1/effect", "activate");
      for (let i = 0; i < 1440 && !world.divine.recognitions().length; i++) world.step();
      return story.snapshot(game, { speed: 10, paused: true, remaining: 50 });
    });
    await page.locator("#import-file").setInputFiles(file(recognised));
    await click("Reconnaissances");
    await page.getByText(/points reçus grâce à l’effet · \+1 puissance/).first().waitFor();
    assert.deepEqual(errors, []);
    console.log(`${browser.browserType().name()} · J02 T08 : chemins tactiles, 12 évolutions, prière, activation, reprise, import/export`);
  } finally {
    await page.context().close();
  }
};
