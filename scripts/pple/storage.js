/* Chargé avant la livraison. Isolation accidentelle sur l'origine Pages commune. */
(() => {
  "use strict";
  const path = new URL(document.currentScript.src).pathname;
  const match = /-pr([1-9][0-9]*)-([a-f0-9]{40})\/pple-storage\.js$/.exec(path);
  if (!match) throw new Error("Identité de sauvegarde PPLE absente.");
  const prefix = `pple02:pr${match[1]}:${match[2]}:`;
  const scoped = (name) => prefix + String(name);
  const own = (name) => name.startsWith(prefix);
  const strip = (name) => name.slice(prefix.length);

  function wrap(target, method, implementation) {
    if (typeof target?.[method] !== "function") return;
    const original = target[method].bind(target);
    Object.defineProperty(target, method, {
      value: (...args) => implementation(original, ...args),
      configurable: true,
    });
  }

  for (const kind of ["localStorage", "sessionStorage"]) {
    const store = window[kind];
    const keys = () => Array.from({ length: store.length }, (_, i) => store.key(i)).filter(own);
    const methods = {
      getItem: (name) => store.getItem(scoped(name)),
      setItem: (name, value) => store.setItem(scoped(name), value),
      removeItem: (name) => store.removeItem(scoped(name)),
      clear: () => keys().forEach((key) => store.removeItem(key)),
      key: (index) => keys().map(strip)[index >>> 0] ?? null,
    };
    Object.defineProperty(window, kind, {
      configurable: true,
      value: new Proxy(Object.create(null), {
        get(_, key) {
          if (key === "length") return keys().length;
          if (typeof key === "string") return Object.hasOwn(methods, key) ? methods[key] : methods.getItem(key) ?? undefined;
        },
        set(_, key, value) { methods.setItem(key, value); return true; },
        deleteProperty(_, key) { methods.removeItem(key); return true; },
        ownKeys: () => keys().map(strip),
        getOwnPropertyDescriptor(_, key) {
          if (typeof key === "string" && methods.getItem(key) !== null) return { enumerable: true, configurable: true };
        },
      }),
    });
  }

  for (const method of ["open", "deleteDatabase"]) {
    wrap(window.indexedDB, method, (original, name, ...rest) => original(scoped(name), ...rest));
  }
  wrap(window.indexedDB, "databases", async (original) =>
    (await original()).filter(({ name }) => name && own(name)).map((item) => ({ ...item, name: strip(item.name) })));
  const locks = navigator.locks;
  wrap(locks, "request", (original, name, ...rest) => original(scoped(name), ...rest));
  wrap(locks, "query", async (original) => {
    const result = await original();
    return Object.fromEntries(["held", "pending"].map((kind) =>
      [kind, result[kind].filter(({ name }) => own(name)).map((item) => ({ ...item, name: strip(item.name) }))]));
  });
  const cache = window.caches;
  for (const method of ["open", "delete", "has"]) {
    wrap(cache, method, (original, name) => original(scoped(name)));
  }
  wrap(cache, "keys", async (original) => (await original()).filter(own).map(strip));
  wrap(cache, "match", async (_, request, options) => {
    for (const name of options?.cacheName === undefined ? await cache.keys() : [options.cacheName]) {
      if (!await cache.has(name)) continue;
      const response = await (await cache.open(name)).match(request, options);
      if (response) return response;
    }
  });

  // Ces API n'ont pas de nom d'espace compatible avec cette convention.
  const unsupported = () => { throw new Error("Stockage non pris en charge dans une preview PPLE."); };
  wrap(navigator.serviceWorker, "register", unsupported);
  wrap(navigator.storage, "getDirectory", unsupported);
  if ("cookieStore" in window) Object.defineProperty(window, "cookieStore", { get: unsupported });
  Object.defineProperty(document, "cookie", { get: unsupported, set: unsupported });
})();
