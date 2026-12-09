const assert = require("node:assert/strict");

module.exports = async function verifyCL01(browser, base) {
  const page = await browser.newPage({ viewport: { width: 820, height: 1180 }, hasTouch: true,
    isMobile: true, acceptDownloads: true, reducedMotion: "reduce" });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const press = (name) => page.getByRole("button", { name, exact: true }).tap();
  const close = () => press("Fermer");
  const modal = page.locator("dialog");
  const time = () => page.locator("#time").textContent();
  const nextTick = (previous) => page.waitForFunction((last) => document.querySelector("#time").value !== last, previous);

  try {
    await page.goto(base + "/preview/cl-01/");
    const fixture = await page.evaluate(async () => {
      const story = await import("./story.mjs");
      let index = 0;
      const game = story.birth(story.prepare({ seed: 2, rngState: 3, id: "2".padStart(32, "0"),
        allocate: () => (128 + ++index).toString(16).padStart(32, "0") }));
      const { world, territory } = game;
      const workshop = world.guidance.prayerWorkshop;
      let episode;
      for (let i = 0; i < 1600 && !episode; i++) {
        world.step();
        episode = workshop.prayers().find(({ open }) => workshop.landmarks(open.actor).length !== 0 &&
          workshop.limits(open.actor, "gift", open.facts.need).max >= 2 && open.facts.until - world.state.time >= 60);
      }
      if (!episode) throw new Error("Prière de recette introuvable.");
      const person = world.state.people.find(({ id }) => id === episode.open.actor);
      const raw = story.snapshot(game, { speed: 1, paused: true, remaining: 500 });
      const overlap = () => world.state.people.find((member) => !member.death &&
        member.intention?.action?.phase !== "move" && territory.sites.some(({ cell }) => cell === member.pos &&
          Math.abs(cell % territory.W - territory.data.sanctuary % territory.W) < 9 &&
          Math.abs(Math.floor(cell / territory.W) - Math.floor(territory.data.sanctuary / territory.W)) < 6));
      for (let i = 0; i < 1600 && !overlap(); i++) world.step();
      const covered = overlap();
      if (!covered) throw new Error("Superposition de recette introuvable.");
      return { raw, episode: episode.open.id, name: person.name, target: territory.sites.at(-1).cell, W: territory.W,
        overlap: { raw: story.snapshot(game, { speed: 10, paused: true, remaining: 50 }),
          cell: covered.pos, actor: covered.id, sanctuary: territory.data.sanctuary } };
    });
    const data = (raw) => ({ name: "cl-01.json", mimeType: "application/json", buffer: Buffer.from(raw) });
    await page.locator("#import-file").setInputFiles(data(fixture.raw));
    const bubble = page.locator(`#prayer-flow [data-value="${fixture.episode}"]`);
    await bubble.waitFor();
    assert.equal(await bubble.locator("svg").count(), 1);
    const title = page.locator("#dialog-title");

    for (const [speed, viewport] of [["1", { width: 820, height: 1180 }], ["10", { width: 1180, height: 820 }]]) {
      await page.setViewportSize(viewport);
      await page.locator("#speed").selectOption(speed);
      await press("Relancer le temps");
      await bubble.tap();
      await modal.waitFor();
      const stopped = await time();
      const initialPower = await page.locator("#divine-power").textContent();
      assert.match(await title.textContent(), new RegExp(fixture.name));
      assert.equal(await page.locator(".encounter-scene > svg[data-standing]").count(), 1);
      assert.equal(await page.locator(".encounter-scene > canvas").count(), 1);
      assert.equal(await page.locator(".encounter-words > p").count(), 2);
      for (const mode of ["Signe", "Vision", "Don", "Exaltation"]) {
        await press(mode);
        assert.match(await title.textContent(), new RegExp(mode));
        if (mode === "Signe") {
          await page.getByRole("spinbutton", { name: "Colonne" }).fill(String(fixture.target % fixture.W + 1));
          await page.getByRole("spinbutton", { name: "Ligne" }).fill(String(Math.floor(fixture.target / fixture.W) + 1));
        }
        if (mode === "Vision") {
          assert.equal(await page.getByLabel("Direction").locator("option").count(), 8);
          await page.getByRole("button", { name: "Augmenter · Durée de marche" }).tap();
        }
        if (mode === "Don") await page.getByRole("spinbutton", { name: "Points" }).fill("2");
        if (mode === "Exaltation") await page.getByRole("button", { name: "Augmenter · Intensité" }).tap();
        await page.getByText(/^\d+ puissance gelée/).waitFor();
        await press("Retour");
        assert.equal(await time(), stopped);
      }
      await page.waitForTimeout(600);
      assert.equal(await time(), stopped);
      assert.equal(await page.locator("#divine-power").textContent(), initialPower);
      await press("Laisser la prière");
      await nextTick(stopped);
      await press("Mettre en pause");
      assert.equal(await page.locator("#speed").inputValue(), speed);
    }

    await bubble.tap();
    await press("Don");
    await page.getByRole("spinbutton", { name: "Points" }).fill("2");
    await press("Confirmer");
    await page.locator(".encounter-words > .reception").waitFor();
    assert.equal(await page.locator(".encounter-words > p").count(), 3);
    await bubble.waitFor({ state: "detached" });
    await close();
    assert.match(await page.locator("#divine-power").textContent(), /2 gelés/);
    await press("Menu de la partie");
    await press("Sauvegarder");
    await press("Enregistrer emplacement 1");
    await page.getByText("Partie enregistrée dans l’emplacement 1.").waitFor();
    await page.reload();
    await press("Reprendre");
    assert.match(await page.locator("#divine-power").textContent(), /2 gelés/);
    await press("Interventions");
    await press("Retirer");
    assert.match(await page.locator("#divine-power").textContent(), /0 gelés/);
    await close();

    await page.setViewportSize({ width: 820, height: 1180 });
    await page.locator("#import-file").setInputFiles(data(fixture.overlap.raw));
    await page.getByText(/^Sauvegarde importée/).waitFor();
    await page.locator(`.pawn[data-actor="${fixture.overlap.actor}"]`).waitFor();
    const overlap = await page.evaluate(({ cell, sanctuary, W }) => {
      const canvas = document.querySelector("#map");
      const box = canvas.getBoundingClientRect();
      const scale = Math.min(box.width / 21, box.height / 15);
      const x = box.left + box.width / 2 + (cell % W - sanctuary % W) * scale;
      const y = box.top + box.height / 2 + (Math.floor(cell / W) - Math.floor(sanctuary / W)) * scale;
      return { x, y, pawn: Boolean(document.elementFromPoint(x, y)?.closest(".pawn")) };
    }, { W: fixture.W, ...fixture.overlap });
    await page.touchscreen.tap(overlap.x, overlap.y);
    assert.ok(overlap.pawn);
    await page.locator("#selection").waitFor();
    assert.equal(await page.locator("#inspection").isVisible(), false);
    await press("Territoire");
    await page.locator(".site-list button").first().tap();
    await page.getByText("Prochain renouvellement", { exact: true }).waitFor();
    await close();
    assert.deepEqual(errors, []);
    console.log(`${browser.browserType().name()} · CL-01 : dialogue et commandes ×1/×10, reprise, accès aux éléments. Priorité d’un pion au toucher observée : ${overlap.pawn}.`);
  } finally {
    await page.context().close();
  }
};
