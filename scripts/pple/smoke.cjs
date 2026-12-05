const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");

(async () => {
  const base = new URL(process.argv[2]);
  const entry = new URL(process.argv[3].replace(/index\.html$/, ""), base);
  assert(["https:", "http:"].includes(base.protocol));
  for (const browserType of [chromium, webkit]) {
    const browser = await browserType.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true, ...(process.argv[4] ? { serviceWorkers: "block" } : {}) });
      const errors = [];
      await page.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.origin === base.origin && url.pathname.startsWith(base.pathname)) return route.continue();
        errors.push("Dépendance hors paquet · " + url);
        return route.abort();
      });
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("response", (response) => {
        if (response.status() >= 400) errors.push(`${response.status()} · ${response.url()}`);
      });
      await page.goto(base.href);
      await page.waitForURL(entry.href);
      await page.locator(process.argv[4] || "#game").waitFor({ state: "visible", timeout: 20000 });
      await page.waitForLoadState("networkidle");
      assert.deepEqual(errors, []);
      console.log(`${browserType.name()} ${browser.version()} · entrée et dépendances jouables`);
    } finally {
      await browser.close();
    }
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
