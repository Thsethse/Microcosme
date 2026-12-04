import { parseSave, restore } from "./game.mjs";

export const databaseName = "microcosme-mp03-r01";
const storeName = "snapshots";
const slot = "partie";
const lockName = databaseName + "-partie";

function database() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Stockage bloqué par un autre onglet."));
  });
}

function read(db) {
  return new Promise((resolve, reject) => {
    const request = db.transaction(storeName).objectStore(storeName).get(slot);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function publish(db, revision, raw) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);
    const request = store.get(slot);
    let conflict;
    request.onsuccess = () => {
      const current = request.result;
      if ((current?.revision ?? 0) !== revision) {
        conflict = new Error("Sauvegarde modifiée par un autre onglet. Rechargez la partie.");
        conflict.name = "RevisionConflict";
        transaction.abort();
        return;
      }
      try {
        store.put({ revision: revision + 1, raw, backup: current?.raw ?? null }, slot);
      } catch (error) {
        conflict = error;
        transaction.abort();
      }
    };
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(conflict ?? transaction.error ?? new Error("Écriture interrompue."));
  });
}

function acquire() {
  return new Promise((resolve, reject) => {
    if (!navigator.locks) return resolve(null);
    navigator.locks.request(lockName, { ifAvailable: true }, (lock) => {
      if (!lock) return resolve(null);
      return new Promise((release) => resolve(release));
    }).catch(reject);
  });
}

export async function connectSaves() {
  const db = await database();
  let release;
  let stored;
  try {
    release = await acquire();
    stored = await read(db);
  } catch (error) {
    release?.();
    db.close();
    throw error;
  }
  let revision = stored?.revision ?? 0;
  let writable = Boolean(release);
  let game;
  let message = writable ? "" : "Stockage en lecture seule. Fermez l’autre onglet puis rechargez pour écrire.";
  if (!navigator.locks) message = "Verrou d’écriture indisponible sur ce navigateur.";
  if (stored) {
    try {
      if (!Number.isSafeInteger(revision) || revision < 1) throw new Error("Révision de sauvegarde invalide.");
      game = restore(stored.raw);
    } catch (error) {
      writable = false;
      release?.();
      release = null;
      message = "Sauvegarde endommagée, écriture suspendue.";
      if (stored.backup !== null) {
        try {
          game = restore(stored.backup);
          message += " Dernière copie exploitable ouverte.";
        } catch {
          message += " Copie de secours indisponible.";
        }
      }
    }
  }
  let pending = Promise.resolve();
  function save(raw) {
    const write = pending.then(async () => {
      if (!writable) throw new Error(message || "Droit d’écriture perdu. Rechargez la partie.");
      parseSave(raw);
      try {
        await publish(db, revision, raw);
        revision++;
      } catch (error) {
        if (error.name === "RevisionConflict") {
          writable = false;
          release?.();
          release = null;
        }
        throw error;
      }
    });
    pending = write.catch(() => {});
    return write;
  }
  function close() {
    writable = false;
    release?.();
    release = null;
    db.close();
  }
  return { game, message, get writable() { return writable; }, save, close };
}
