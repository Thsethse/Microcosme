const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

module.exports = async function verifyStorage(browser) {
  const script = fs.readFileSync(path.join(__dirname, "../scripts/pple/storage.js"));
  const site = "http://localhost:8765/Microcosme/";
  const root = (sha) => site + `preview/pple/demo-pr42-${sha.repeat(40)}/`;
  const context = await browser.newContext();
  try {
    await context.route(site + "**", async (route) => {
      const url = route.request().url();
      if (url.endsWith("/pple-storage.js")) {
        await route.fulfill({ contentType: "text/javascript", body: script });
      } else {
        const src = url.startsWith(site + "preview/pple/") ? '<script src="pple-storage.js"></script>' : "";
        await route.fulfill({ contentType: "text/html", body: "<!doctype html>" + src + "<body>fixture</body>" });
      }
    });
    const historical = await context.newPage();
    await historical.goto(site);
    const a = await context.newPage();
    const b = await context.newPage();
    await Promise.all([a.goto(root("a")), b.goto(root("b"))]);
    const roundtrip = (page, value = null) => page.evaluate(async (value) => {
      const db = await new Promise((resolve, reject) => {
        const opening = indexedDB.open("jeu", 1);
        opening.onupgradeneeded = () => opening.result.createObjectStore("saves");
        opening.onsuccess = () => resolve(opening.result);
        opening.onerror = () => reject(opening.error);
      });
      const operation = db.transaction("saves", value ? "readwrite" : "readonly");
      const store = operation.objectStore("saves");
      if (value) {
        localStorage.setItem("jeu", value);
        localStorage.nom = value;
        sessionStorage.setItem("jeu", value);
        store.put(value, "slot");
      }
      const saved = await new Promise((resolve) => {
        const request = store.get("slot");
        request.onsuccess = () => resolve(request.result);
      });
      db.close();
      if (value) await (await caches.open("jeu")).put("/fixture", new Response(value));
      return [localStorage.getItem("jeu"), localStorage.nom, sessionStorage.getItem("jeu"),
        saved, await (await caches.match("/fixture"))?.text()];
    }, value);
    await roundtrip(historical, "historique");
    await roundtrip(a, "version A");
    await roundtrip(b, "version B");
    const reserved = await a.evaluate(async () => {
      const foreign = navigator.locks.request("croise", () => new Promise((resolve) => { window.release = resolve; }));
      while (!window.release) await new Promise((resolve) => setTimeout(resolve, 10));
      window.finished = foreign;
      return (await navigator.locks.query()).held.map(({ name }) => name);
    });
    assert.deepEqual(reserved, ["croise"]);
    assert.equal(await b.evaluate(() => navigator.locks.request("croise", { ifAvailable: true }, Boolean)), true);
    await a.evaluate(() => { window.release(); return window.finished; });
    for (const [page, value] of [[a, "version A"], [b, "version B"], [historical, "historique"]]) {
      await page.reload();
      assert.deepEqual(await roundtrip(page), Array(5).fill(value));
    }
    await a.evaluate(() => localStorage.clear());
    assert.equal(await b.evaluate(() => localStorage.getItem("jeu")), "version B");
    assert.equal(await historical.evaluate(() => localStorage.getItem("jeu")), "historique");
    assert.equal(await a.evaluate(() => localStorage.length), 0);
    console.log(`${browser.browserType().name()} · PPLE-02 : sauvegardes, caches et verrous isolés`);
  } finally {
    await context.close();
  }
};
