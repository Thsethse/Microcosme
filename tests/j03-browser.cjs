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
  const prayers = page.locator("#prayers");
  const dialogTitle = page.locator("#dialog-title");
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
    await prayers.tap();
    assert.equal(await dialogTitle.textContent(), "Prières");
    await page.getByText("Aucune prière pour le moment.").waitFor();
    await close();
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
    for (const [label, expected] of [
      ["Source d’eau potable 1", "40 naturel"], ["Source d’eau potable 2", "40 naturel"],
      ["Arbuste nourricier 1", "20 naturel"], ["Arbuste nourricier 2", "20 naturel"],
      ["Arbre remarquable 2", "Bois"],
    ]) {
      await click("Territoire");
      await click(label);
      assert.equal(await dialogTitle.textContent(), label);
      await page.getByText(expected, { exact: expected === "Bois" }).waitFor();
      if (label.includes("1")) {
        await page.getByText("+1 par jour naturelle · +1 par jour effective", { exact: true }).waitFor();
      }
      await close();
    }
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
    assert.equal(JSON.parse(raw).schema, "microcosme.j03.r02");
    await click("Retour à l’accueil");
    await page.locator("#import-file").setInputFiles(file(raw.replace("microcosme.j03.r02", "microcosme.j03")));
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
      const { W } = await import("../j01/territory.mjs");
      let index = 0;
      const game = story.birth(story.prepare({ seed: 2, rngState: 3, id: "2".padStart(32, "0"),
        allocate: () => (128 + ++index).toString(16).padStart(32, "0") }));
      const { world } = game;
      const key = world.guidance.create("beacon", "arbre-1");
      world.divine.command(key, "allocate", 20);
      world.divine.command("source-1/renewal", "allocate", 60);
      for (let i = 0; i < 4320; i++) world.step();
      const raw = story.snapshot(game, { speed: 10, paused: true, remaining: 50 });
      return { raw, W, sanctuary: game.territory.data.sanctuary, locations: game.territory.data.locations };
    });
    await page.locator("#import-file").setInputFiles(file(ready.raw));
    await prayers.tap();
    assert.equal(await dialogTitle.textContent(), "Prières");
    await page.getByText("En cours", { exact: true }).first().waitFor();
    await page.getByText(/Clôturée au décès|Besoin satisfait/).first().waitFor();
    await close();
    await click("Territoire");
    await click("Source d’eau potable 1");
    const level = page.locator(".evolution").filter({ has: page.getByRole("heading", { name: "Régénération · niveau 1" }) });
    await level.getByRole("button", { name: "Activer" }).tap();
    await page.getByText("+1 par jour naturelle · +2 par jour effective", { exact: true }).waitFor();
    await page.getByRole("spinbutton", { name: "Puissance investie · Régénération · niveau 2" }).waitFor();
    await level.getByRole("button", { name: "Désactiver" }).tap();
    await close();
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
    await page.setViewportSize({ width: 820, height: 1180 });
    await click("Zoom arrière");
    await click("Zoom arrière");
    const { x, y, id } = await page.evaluate(({ W, sanctuary, locations }) => {
      const canvas = document.querySelector("#map");
      const box = canvas.getBoundingClientRect();
      const scale = Math.min(box.width / 21, box.height / 15) / 1.23 ** 2;
      for (const [index, cell] of locations.entries()) {
        const x = box.left + box.width / 2 + (cell % W - sanctuary % W) * scale;
        const y = box.top + box.height / 2 + (Math.floor(cell / W) - Math.floor(sanctuary / W)) * scale;
        if (document.elementFromPoint(x, y) === canvas) {
          const id = index < 2 ? "source-" + (index + 1) : index < 4 ? "arbuste-" + (index - 1) : "arbre-" + (index - 3);
          return { x, y, id };
        }
      }
      throw new Error("Aucun élément accessible depuis la carte de recette.");
    }, ready);
    await page.touchscreen.tap(x, y);
    const mapSheet = page.locator(`#inspection button[data-value="${id}"]`);
    await mapSheet.waitFor();
    const title = await mapSheet.textContent();
    await click("Relancer le temps");
    const center = await mapSheet.boundingBox();
    await page.mouse.move(center.x + center.width / 2, center.y + center.height / 2);
    await page.mouse.down();
    const pressedAt = await time();
    await page.waitForFunction((previous) => document.querySelector("#time").value !== previous, pressedAt);
    await page.mouse.up();
    await page.getByRole("heading", { name: title, exact: true }).waitFor();
    await close();
    await mapSheet.tap();
    await page.getByRole("heading", { name: title, exact: true }).waitFor();
    await close();
    const difficultPrayer = await page.evaluate(async () => {
      const { actions } = await import("../j02/readout.mjs");
      const { openPrayers } = await import("../j02/prayers.mjs");
      const person = { id: "habitant", name: "Alix", body: { water: 80, food: 80, energy: 55, company: 80 } };
      const state = { time: 361, actors: [person], resources: {}, divine: { prayers: [] } };
      const bank = openPrayers(state, (event) => ({ id: 2, at: state.time, ...event }));
      bank.finished(person, { id: 1, target: "sol:44", facts: {
        task: "rest", need: "energy", status: "failed", outcome: "Lieu d’interaction inaccessible",
      } });
      bank.settle();
      const world = { state: { ...state, people: state.actors }, divine: { prayers: () => state.divine.prayers } };
      let rendered;
      actions({
        game: () => ({ world }),
        drawings: { draw: () => document.createElement("span") },
        showDialog: (_, rows) => { rendered = rows.map((row) => row.textContent); },
      }).prayers();
      return rendered;
    });
    assert.ok(difficultPrayer.some((row) => row.includes("Accès difficile · Sol de repos")));
    assert.deepEqual(errors, []);
    console.log(`${browser.browserType().name()} · J03 R02 T01/T02/T03/T08 : éléments, carte en marche après 3 jours, prières, niveaux, pause et reprise`);
  } finally {
    await page.context().close();
  }
};
