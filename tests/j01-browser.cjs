const assert = require("node:assert/strict");
const fs = require("node:fs/promises");

module.exports = async function verifyJ01(browser, appRoot) {
  const page = await browser.newPage({ viewport: { width: 820, height: 1180 },
    hasTouch: true, isMobile: true, acceptDownloads: true, reducedMotion: "reduce" });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const click = (name) => page.getByRole("button", { name, exact: true }).click();
  const visible = (locator) => locator.waitFor({ state: "visible" });
  const title = () => page.locator("#dialog-title").textContent();
  const currentTime = () => page.locator("#time").textContent();
  const snapshots = () => page.evaluate(() => new Promise((resolve, reject) => {
    const open = indexedDB.open("microcosme-j01");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const request = db.transaction("snapshots").objectStore("snapshots").getAll();
      request.onerror = () => reject(request.error);
      request.onsuccess = () => { db.close(); resolve(request.result); };
    };
  }));
  const leave = async () => {
    await click("Menu de la partie");
    await click("Retour à l’accueil");
    const quit = page.getByRole("button", { name: "Quitter", exact: true });
    if (await quit.isVisible()) await quit.click();
    await visible(page.locator("#home"));
  };
  try {
    await page.goto(appRoot + "/preview/j01/");
    const isolated = () => page.evaluate(() => Object.hasOwn(indexedDB, "open"));
    assert.equal(await isolated(), true);
    assert.equal(await page.getByRole("button", { name: "Reprendre" }).count(), 0);
    await click("Charger une partie");
    assert.equal(await page.locator(".slot").count(), 3);
    await click("Retour à l’accueil");
    await click("Nouvelle partie");
    const cards = page.locator(".founder");
    await visible(cards.first());
    assert.equal(await cards.count(), 6);
    const original = await cards.allTextContents();
    for (let index = 0; index < 6; index++) {
      await cards.nth(index).click();
      assert.equal(await title(), original[index]);
      await page.getByText("Traits", { exact: true }).click();
      assert.ok(await page.getByText(/^Curiosité · /).isVisible());
      await click("Revenir au groupe");
    }
    await cards.nth(1).click();
    await click("Régénérer ce fondateur");
    await click("Revenir au groupe");
    const partial = await cards.allTextContents();
    partial.forEach((name, index) => index === 1 ? assert.notEqual(name, original[index]) : assert.equal(name, original[index]));
    await click("Régénérer le groupe");
    const rerolled = await cards.allTextContents();
    assert.ok(rerolled.every((name, index) => name !== partial[index]));
    await click("Confirmer le groupe");
    await visible(page.getByRole("heading", { name: "Le premier souffle" }));
    await click("Donner le premier souffle");
    await visible(page.locator("#world"));
    assert.equal(await page.locator(".pawn").count(), 6);
    assert.deepEqual(await page.locator(".portrait .name").allTextContents(), rerolled);
    await click("Mettre en pause");

    const canvas = page.locator("#map");
    const box = await canvas.boundingBox();
    const scale = Math.max(12, Math.min(box.width / 21, box.height / 15));
    let found = false;
    for (const [dx, dy] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) {
      await page.touchscreen.tap(box.x + box.width / 2 + dx * scale, box.y + box.height / 2 + dy * scale);
      if ((await page.locator("#inspection-title").textContent()) === "Source d’eau potable") {
        found = true;
        break;
      }
    }
    assert.ok(found, "source à portée du sanctuaire");
    await visible(page.getByText(/portion\(s\) d’eau/));
    await click("Fermer l’inspection");
    await canvas.focus();
    await page.keyboard.press("ArrowRight");
    await page.evaluate(() => {
      const context = document.getElementById("map").getContext("2d");
      const ellipse = context.ellipse;
      context.ellipse = function (x, y, rx, ry, ...args) {
        if (this.strokeStyle === "#f4d28d") {
          const transform = this.getTransform();
          const scale = this.canvas.width / this.canvas.clientWidth;
          this.canvas.followHalo = { x: (transform.a * x + transform.e) / scale,
            y: (transform.d * y + transform.f) / scale, width: 2 * rx * transform.a / scale };
        }
        return ellipse.call(this, x, y, rx, ry, ...args);
      };
    });
    await page.locator(".portrait").first().tap();
    const geometry = () => page.evaluate(async () => {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const map = document.getElementById("map");
      const pawn = document.querySelector('.pawn[aria-pressed="true"]');
      const target = pawn.getBoundingClientRect();
      const visual = pawn.querySelector("svg").getBoundingClientRect();
      const origin = map.getBoundingClientRect();
      return { visual: visual.height, target: target.width,
        x: target.left + target.width / 2 - origin.left,
        y: target.top + target.height * .68 - origin.top, halo: map.followHalo };
    });
    const normal = await geometry();
    await click("Zoom avant");
    const closer = await geometry();
    await click("Zoom arrière");
    await click("Zoom arrière");
    const farther = await geometry();
    for (const [view, ratio] of [[closer, 1.23], [farther, 1 / 1.23]]) {
      for (const measure of ["visual", "target"]) {
        assert.ok(Math.abs(view[measure] / normal[measure] - ratio) < .02, measure);
      }
      assert.ok(Math.abs(view.halo.width / normal.halo.width - ratio) < .02);
      assert.ok(Math.abs(view.x - normal.x) < 1 && Math.abs(view.y - normal.y) < 1);
      assert.ok(Math.abs(view.halo.x - view.x) < 1);
      assert.ok(Math.abs((view.halo.y - view.y) - .15 * scale * ratio) < 1);
    }
    await click("Zoom avant");
    await click("Désélectionner");
    if (browser.browserType().name() === "chromium") {
      const cdp = await page.context().newCDPSession(page);
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      const pawnGap = () => page.locator(".pawn").evaluateAll((pawns) => {
        const positions = pawns.map(({ style }) => Number.parseFloat(style.left));
        return Math.max(...positions) - Math.min(...positions);
      });
      const originalGap = await pawnGap();
      const originalHeight = (await page.locator(".pawn svg").first().boundingBox()).height;
      const pinch = (type, distance) => cdp.send("Input.dispatchTouchEvent", { type,
        touchPoints: type === "touchEnd" ? [] : [
          { x: cx - distance, y: cy + 180, id: 1 }, { x: cx + distance, y: cy + 180, id: 2 },
        ] });
      await pinch("touchStart", 80);
      await pinch("touchMove", 118);
      await pinch("touchEnd");
      await page.waitForFunction((gap) => {
        const positions = Array.from(document.querySelectorAll(".pawn"), ({ style }) => Number.parseFloat(style.left));
        return Math.max(...positions) - Math.min(...positions) > gap * 1.15;
      }, originalGap);
      const height = (await page.locator(".pawn svg").first().boundingBox()).height;
      assert.ok(Math.abs(height / originalHeight - 118 / 80) < .02);
      await cdp.detach();
    }
    await click("Réduire les portraits");
    assert.equal(await page.locator("#portraits").isVisible(), false);
    await click("Afficher les portraits");

    const hit = async () => {
      const match = await page.waitForFunction(() => {
        for (const pawn of document.querySelectorAll(".pawn")) {
          if (pawn.hidden) continue;
          const { x, y, width, height } = pawn.getBoundingClientRect();
          if (document.elementFromPoint(x + width / 2, y + height / 2)?.closest(".pawn") === pawn) {
            return pawn.dataset.actor;
          }
        }
        return null;
      });
      return page.locator(`.pawn[data-actor="${await match.jsonValue()}"]`);
    };
    const pawn = await hit();
    const beforeDrag = await pawn.boundingBox();
    const actor = await pawn.getAttribute("data-actor");
    await page.mouse.move(beforeDrag.x + beforeDrag.width / 2, beforeDrag.y + beforeDrag.height / 2);
    await page.mouse.down();
    await page.mouse.move(beforeDrag.x + beforeDrag.width / 2 + 60, beforeDrag.y + beforeDrag.height / 2, { steps: 4 });
    await page.mouse.up();
    assert.equal(await page.locator("#selection").isVisible(), false);
    await page.waitForFunction(({ x, actor }) =>
      document.querySelector(`.pawn[data-actor="${actor}"]`).getBoundingClientRect().x > x + 20,
    { x: beforeDrag.x, actor });
    const tapped = await hit();
    await tapped.tap();
    await visible(page.locator("#selection"));
    assert.equal(await tapped.getAttribute("aria-pressed"), "true");
    assert.match(await page.locator("#perspective").textContent(), /^Vue de /);
    await click("Désélectionner");
    await page.locator(".portrait").nth(4).tap();
    assert.equal(await page.locator("#selected-name").textContent(), rerolled[4]);
    await click("Fiche");
    await visible(page.getByText("Savoir-faire", { exact: true }));
    assert.equal(await page.locator("meter").count(), 4);
    assert.equal(await page.locator("#pause").getAttribute("aria-pressed"), "true");
    const pausedAt = await currentTime();
    await page.waitForTimeout(580);
    assert.equal(await currentTime(), pausedAt);
    await click("Fermer");
    assert.equal(await page.locator("#pause").getAttribute("aria-pressed"), "true");
    const wallTime = Date.now();
    await page.clock.install({ time: wallTime });
    await page.clock.pauseAt(wallTime + 1000);
    await page.locator("#speed").selectOption("10");
    await click("Relancer le temps");
    await page.clock.runFor(100);
    assert.notEqual(await currentTime(), pausedAt);
    await click("Fiche");
    await page.locator("#dialog").waitFor({ state: "visible" });
    const stoppedAt = await currentTime();
    await page.clock.runFor(260);
    assert.equal(await currentTime(), stoppedAt);
    await page.clock.resume();
    await click("Fermer");
    await page.waitForFunction((previous) => document.querySelector("#time").textContent !== previous, stoppedAt);
    await page.getByRole("button", { name: "Mettre en pause", exact: true }).press("Enter");
    await page.waitForFunction(() => document.getElementById("pause").getAttribute("aria-pressed") === "true");
    const now = await currentTime();
    assert.deepEqual(await page.evaluate(() => [scrollX, scrollY]), [0, 0]);

    await click("Menu de la partie");
    await click("Sauvegarder");
    await click("Enregistrer emplacement 1");
    await visible(page.getByText("Partie enregistrée dans l’emplacement 1."));
    const first = await snapshots();
    assert.equal(first.length, 1);
    await click("Menu de la partie");
    await click("Sauvegarder");
    await click("Enregistrer emplacement 1");
    await visible(page.getByText("Remplacer l’emplacement 1 ?"));
    await click("Annuler");
    assert.deepEqual(await snapshots(), first);
    await click("Enregistrer emplacement 2");
    await visible(page.getByText("Partie enregistrée dans l’emplacement 2."));
    const second = await snapshots();
    assert.equal(second.length, 2);
    assert.deepEqual(second[0], first[0]);
    await click("Menu de la partie");
    await click("Sauvegarder");
    await click("Enregistrer emplacement 2");
    await click("Écraser la sauvegarde");
    await visible(page.getByText("Partie enregistrée dans l’emplacement 2."));
    const final = await snapshots();
    assert.deepEqual(final[0], first[0]);
    assert.equal(final[1].revision, 2);

    await page.locator("#dialog").waitFor({ state: "hidden" });
    assert.equal(await currentTime(), now);
    await page.reload();
    assert.equal(await isolated(), true);
    await click("Reprendre");
    await visible(page.locator("#world"));
    assert.equal(await currentTime(), now);
    assert.equal(await page.locator("#pause").getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator("#speed").inputValue(), "10");
    assert.deepEqual(await page.locator(".portrait .name").allTextContents(), rerolled);
    await leave();

    await click("Charger une partie");
    const downloadPromise = page.waitForEvent("download");
    await click("Exporter emplacement 1");
    const download = await downloadPromise;
    const exported = await fs.readFile(await download.path(), "utf8");
    assert.equal(exported, first[0].raw);
    await click("Charger emplacement 1");
    await visible(page.locator("#world"));
    await leave();
    const file = page.locator("#import-file");
    await file.setInputFiles({ name: "invalide.json", mimeType: "application/json", buffer: Buffer.from('{"schema":"faux"}') });
    await visible(page.getByText(/Import impossible/));
    assert.deepEqual(await snapshots(), final);
    await file.setInputFiles({ name: "partie.json", mimeType: "application/json", buffer: Buffer.from(exported) });
    await visible(page.locator("#world"));
    assert.deepEqual(await page.locator(".portrait .name").allTextContents(), rerolled);
    assert.deepEqual(await snapshots(), final);
    await leave();

    const conflicts = await page.evaluate(async () => {
      const [{ connectSlots }, { restore }] = await Promise.all([
        import("../mp04-dev/saves.mjs"), import("./story.mjs"),
      ]);
      const initial = await new Promise((resolve) => {
        const open = indexedDB.open("microcosme-j01");
        open.onsuccess = () => {
          const db = open.result;
          const request = db.transaction("snapshots").objectStore("snapshots").get("1");
          request.onsuccess = () => { db.close(); resolve(request.result.raw); };
        };
      });
      const args = { name: "microcosme-j01-test-concurrence", keys: ["1", "2", "3"], decode: restore };
      const a = await connectSlots(args);
      const b = await connectSlots(args);
      const results = await Promise.allSettled([a.save("1", initial, 0), b.save("1", initial, 0)]);
      const put = IDBObjectStore.prototype.put;
      let aborted;
      try {
        IDBObjectStore.prototype.put = function () { this.transaction.abort(); };
        aborted = await Promise.allSettled([a.save("3", initial, 0)]);
      } finally {
        IDBObjectStore.prototype.put = put;
      }
      const reopened = await connectSlots(args);
      return { status: results.map(({ status }) => status).sort(), intact: reopened.raw("1") === initial,
        other: reopened.raw("2"), interrupted: aborted[0].status, emptyAfterAbort: reopened.raw("3") === null };
    });
    assert.deepEqual(conflicts, { status: ["fulfilled", "rejected"], intact: true, other: null,
      interrupted: "rejected", emptyAfterAbort: true });
    assert.deepEqual(errors, []);
    console.log(`${browser.browserType().name()} · J01 accueil, six fondateurs, rituel, carte tactile, suivi, fiche, temps, trois slots, concurrence, export/import OK`);
  } finally {
    await page.close();
  }
};
