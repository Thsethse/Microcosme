// Passage local sur le site assemblé avec le ZIP de la reprise MP06-R02.
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");

const site = new URL(process.argv[2]);
const preview = new URL(process.argv[3], site);
const mp03 = "preview/mp03-r02/";
const bio = "preview/bio-socle-02-r01/";
const mp06 = "preview/mp06-dev/";
const oldDB = "microcosme-mp03-r01";
const oldLibrary = "microcosme.bio-maquillage-01.compositions";
const snapshot = (page) => page.evaluate(() => JSON.parse(MicrocosmeMesures.snapshot()));
const time = (state) => state.day * 24 + state.hour;
const saveStatus = (page) => page.locator("#status").getByText("Partie sauvegardée.");
const databaseCopy = (page, name) => page.evaluate((name) => new Promise((resolve, reject) => {
  const request = indexedDB.open(name);
  request.onerror = () => reject(request.error);
  request.onsuccess = () => {
    const db = request.result;
    const transaction = db.transaction("snapshots");
    const read = transaction.objectStore("snapshots").get("partie");
    transaction.onabort = () => reject(transaction.error);
    transaction.oncomplete = () => { db.close(); resolve(read.result); };
  };
}), name);
const makeup = (page, key) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);

async function saveMP03(page) {
  await page.locator("#save").click();
  await saveStatus(page).waitFor();
}

async function saveBIO(page, name) {
  await page.locator("#makeup-library").evaluate((library) => { library.open = true; });
  await page.locator("#makeup-name").fill(name);
  await page.locator("#makeup-save").click();
  await page.locator("#makeup-saved").locator("option").filter({ hasText: name }).waitFor({ state: "attached" });
}

async function verify(browser) {
  const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, serviceWorkers: "block" });
  const errors = [];
  context.on("page", (page) => page.on("pageerror", (error) => errors.push(error.message)));
  context.on("response", (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} · ${response.url()}`);
  });
  const open = async (root, path, selector) => {
    const page = await context.newPage();
    await page.goto(new URL(path, root).href);
    await page.locator(selector).waitFor();
    return page;
  };

  try {
    const { pr, sourceCommit, sourceEntry, transformations } =
      await (await fetch(new URL("version.json", preview))).json();
    assert.equal(sourceEntry, mp06 + "index.html");
    assert.equal(pr, 106);
    assert.equal(sourceCommit, "5c1f12c6ce7ab2647e0f536cea832ac7d474eacc");
    const copyDB = transformations.find(({ originalKey }) => originalKey === oldDB).isolatedKey;
    const copyLibrary = transformations.find(({ originalKey }) => originalKey === oldLibrary).isolatedKey;
    assert.notEqual(copyDB, oldDB);
    assert.notEqual(copyLibrary, oldLibrary);
    assert.notEqual(copyDB, copyLibrary);

    // Démarrage par le lanceur du ZIP et vérification de l’horloge de MP06.
    const launch = await open(preview, "", "#game");
    await launch.waitForURL(new URL(mp06, preview).href);
    await launch.close();
    const main = await open(preview, mp06 + "?mesures", "#game");
    await main.waitForFunction(() => window.MicrocosmeMesures);
    const mp06Before = await snapshot(main);
    await main.waitForFunction(async () => (await navigator.locks.query()).held.some(
      ({ name }) => name === "microcosme-mp06-r02-parties"
    ));

    const historicalMP03 = await open(site, mp03 + "?mesures", "#game");
    await saveMP03(historicalMP03);
    const was = await databaseCopy(historicalMP03, oldDB);
    const embeddedMP03 = await open(preview, mp03 + "?mesures", "#game");
    await embeddedMP03.waitForFunction(() => window.MicrocosmeMesures);
    const initial = time(await snapshot(embeddedMP03));
    await embeddedMP03.locator("#play").click();
    await embeddedMP03.waitForFunction((initial) => {
      const current = JSON.parse(MicrocosmeMesures.snapshot());
      return current.day * 24 + current.hour > initial;
    }, initial);
    await embeddedMP03.locator("#play").click();
    await saveMP03(embeddedMP03);
    const copy = await databaseCopy(embeddedMP03, copyDB);
    assert.notEqual(copy.raw, was.raw);
    assert.deepEqual(await databaseCopy(embeddedMP03, oldDB), was);

    const locked = await open(preview, mp03 + "?mesures", "#game");
    assert.equal(await locked.locator("#save").isDisabled(), true);
    assert.match(await locked.locator("#status").textContent(), /lecture seule/);
    await locked.close();
    const locks = await main.evaluate(async () => (await navigator.locks.query()).held.map(({ name }) => name));
    for (const name of [oldDB + "-partie", copyDB + "-partie", "microcosme-mp06-r02-parties"]) assert(locks.includes(name));
    await embeddedMP03.reload();
    await embeddedMP03.waitForFunction(() => window.MicrocosmeMesures);
    assert.equal(await embeddedMP03.evaluate(() => MicrocosmeMesures.snapshot()), copy.raw);
    assert.deepEqual(await databaseCopy(historicalMP03, oldDB), was);

    const historicalBIO = await open(site, bio, '#atelier[data-startup="ready"]');
    const embeddedBIO = await open(preview, bio, '#atelier[data-startup="ready"]');
    await saveBIO(historicalBIO, "Composition historique");
    const history = await makeup(historicalBIO, oldLibrary);
    assert.equal(await makeup(embeddedBIO, copyLibrary), null);
    await saveBIO(embeddedBIO, "Composition de la copie");
    const library = await makeup(embeddedBIO, copyLibrary);
    assert.equal(library[0][0], "Composition de la copie");
    await embeddedBIO.reload();
    await embeddedBIO.locator('#atelier[data-startup="ready"]').waitFor();
    assert.deepEqual(await makeup(embeddedBIO, copyLibrary), library);
    assert.deepEqual(await makeup(historicalBIO, oldLibrary), history);
    assert.deepEqual(await databaseCopy(embeddedMP03, copyDB), copy);
    assert.deepEqual(await snapshot(main), mp06Before);
    assert.deepEqual(errors, []);
    console.log(`${browser.browserType().name()} · ZIP MP06 : trois démarrages, sauvegardes rechargées, historiques et verrous indépendants`);
  } finally {
    await context.close();
  }
}

(async () => {
  for (const browserType of [chromium, webkit]) {
    const browser = await browserType.launch();
    try { await verify(browser); } finally { await browser.close(); }
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
