const assert = require("node:assert/strict");
const fs = require("node:fs/promises");

module.exports = async function verifyJ03(browser, base) {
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
  const tree = async () => {
    await click("Territoire");
    await click("Arbre remarquable 1");
  };
  const file = (contents) => ({ name: "test.json", mimeType: "application/json", buffer: Buffer.from(contents) });

  try {
    await page.goto(base + "/preview/j03/");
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
    await click("Territoire");
    assert.equal(await page.locator(".site-list button").count(), 6);
    await click("Arbre remarquable 1");
    await page.getByText("Bois", { exact: true }).waitFor();
    await page.locator("#guidance-property").selectOption("material");
    await click("Préparer une balise · 20 travail, 10 maintien");
    await page.getByRole("spinbutton", { name: "Puissance investie · Balise" }).fill("20");
    await click("Allouer · Balise");
    assert.match(await power(), /20 investis/);
    await click("Préparer un rêve · 10 gelés");
    assert.match(await power(), /10 gelés/);
    await close();
    await click("Zoom avant");
    await click("Zoom arrière");
    await page.locator(".portrait").first().tap();
    await click("Fiche");
    await page.getByText(/^Réceptivité ·/).waitFor();
    await page.getByText("Foi · 80/100", { exact: true }).waitFor();
    await page.getByText("Savoir-faire", { exact: true }).waitFor();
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
    assert.match(await power(), /20 investis · 10 gelés/);
    await click("Menu de la partie");
    const downloading = page.waitForEvent("download");
    await click("Exporter la partie");
    const download = await downloading;
    const raw = await fs.readFile(await download.path(), "utf8");
    assert.equal(JSON.parse(raw).schema, "microcosme.j03");
    await click("Retour à l’accueil");
    await page.locator("#import-file").setInputFiles(file(raw.replace("microcosme.j03", "microcosme.j02")));
    await page.getByText(/Import impossible/).waitFor();
    await page.locator("#import-file").setInputFiles(file(raw));
    assert.equal(await time(), before);
    await click("Interventions");
    await click("Annuler l’intervention");
    assert.match(await power(), /0 gelés/);
    await close();
    await tree();
    await click("Faire un signe · 5 gelés");
    assert.match(await power(), /5 gelés/);
    await close();
    await page.locator("#speed").selectOption("10");
    await click("Relancer le temps");
    await page.waitForFunction(() => document.querySelector("#divine-power").textContent.includes("0 gelés"));
    await click("Mettre en pause");

    await click("Menu de la partie");
    await click("Retour à l’accueil");
    await click("Quitter");
    const ready = await page.evaluate(async () => {
      const story = await import("./story.mjs");
      const game = story.birth(story.prepare({ seed: 3 }));
      const { world } = game;
      const key = world.guidance.create("beacon", "arbre-1");
      world.divine.command(key, "allocate", 20);
      for (let i = 0; i < 1440; i++) world.step();
      return story.snapshot(game, { speed: 10, paused: true, remaining: 50 });
    });
    await page.locator("#import-file").setInputFiles(file(ready));
    await tree();
    await click("Activer");
    assert.match(await power(), /10 gelés/);
    await click("Désactiver");
    assert.match(await power(), /0 gelés/);
    await close();
    for (const viewport of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }]) {
      await page.setViewportSize(viewport);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
        document.documentElement.scrollHeight <= innerHeight));
      await click("Territoire");
      const rest = page.getByRole("button", { name: /^Lieu de repos ·/ }).first();
      await rest.tap();
      await page.getByText(/^Énergie par heure/).waitFor();
      await page.getByRole("spinbutton", { name: "Puissance investie · Récupération" }).waitFor();
      await close();
    }
    assert.deepEqual(errors, []);
    console.log(`${browser.browserType().name()} · J03 : commandes tactiles, fiche, interventions, repos, pause et reprise`);
  } finally {
    await page.context().close();
  }
};
