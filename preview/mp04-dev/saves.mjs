import { identical } from "../../bio-yeux-01/appearance.mjs";
import { restore } from "./genesis.mjs";

export const databaseName = "microcosme-mp04-r01";

const catalogStore = "stories";
const snapshotStore = "snapshots";
const selectionStore = "selection";
const active = "active";

function openDatabase(name, factory) {
  return new Promise((resolve, reject) => {
    const request = factory.open(name, 1);
    request.onupgradeneeded = () => {
      for (const name of [catalogStore, snapshotStore, selectionStore]) request.result.createObjectStore(name);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Stockage bloqué par un autre onglet."));
  });
}

function acquire(lockName, locks) {
  return new Promise((resolve, reject) => {
    if (!locks) return resolve(null);
    locks.request(lockName, { ifAvailable: true }, (lock) => {
      if (!lock) return resolve(null);
      return new Promise((release) => resolve(release));
    }).catch(reject);
  });
}

function read(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function commit(db, { story, raw, expected, decode, selectOnly = false }) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([catalogStore, snapshotStore, selectionStore], "readwrite", { durability: "strict" });
    const catalog = transaction.objectStore(catalogStore);
    const snapshots = transaction.objectStore(snapshotStore);
    const selection = transaction.objectStore(selectionStore);
    const { id } = story;
    const metadata = catalog.get(id);
    const copy = snapshots.get(id);
    let error;
    let entry;
    transaction.oncomplete = () => resolve(entry);
    transaction.onabort = () => reject(error ?? transaction.error ?? new Error("Écriture interrompue."));
    copy.onsuccess = () => {
      try {
        const previous = metadata.result;
        if ((previous?.revision ?? 0) !== expected ||
            (copy.result?.revision ?? 0) !== expected) {
          error = new Error("Cette partie a changé. Rechargez pour reprendre la dernière copie.");
          error.name = "RevisionConflict";
          transaction.abort();
          return;
        }
        if (selectOnly) {
          selection.put(id, active);
          return;
        }
        if (previous?.phase === "living") {
          const old = decode(copy.result.raw).story;
          if (story.phase !== "living" || (!identical(old.event, story.event) || old.anchor !== story.anchor) ||
              old.world.people.some((person, i) => person.id !== story.world.people[i].id ||
                person.name !== story.world.people[i].name ||
                person.origin.matter !== story.world.people[i].origin.matter ||
                !identical(person.resident, story.world.people[i].resident))) {
            throw new Error("Le premier souffle de cette partie est déjà inscrit dans son histoire.");
          }
        }
        entry = {
          id, revision: expected + 1, phase: story.phase,
          place: story.place ?? story.event?.place ?? null, savedAt: Date.now(),
        };
        // At the birth boundary retain a living recovery copy as well. A fallback
        // after that boundary must never reopen the founder editor.
        const backup = previous?.phase !== "living" && story.phase === "living" ? raw : copy.result?.raw ?? null;
        snapshots.put({ revision: entry.revision, raw, backup }, id);
        catalog.put(entry, id);
        selection.put(id, active);
      } catch (failure) {
        error = failure;
        try {
          transaction.abort();
        } catch (abortError) {
          if (abortError.name !== "InvalidStateError") reject(abortError);
        }
      }
    };
  });
}

export async function connectSaves({ name = databaseName, decode = restore,
  factory = window.indexedDB, locks = navigator.locks } = {}) {
  const db = await openDatabase(name, factory);
  let release;
  let records;
  let activeId;
  try {
    release = await acquire(name + "-parties", locks);
    const transaction = db.transaction([catalogStore, selectionStore]);
    [records, activeId] = await Promise.all([
      read(transaction.objectStore(catalogStore).getAll()),
      read(transaction.objectStore(selectionStore).get(active)),
    ]);
  } catch (error) {
    release?.();
    db.close();
    throw error;
  }
  const catalog = new Map(records.map((entry) => [entry.id, entry]));
  const damaged = new Set();
  let writable = Boolean(release);
  let pending = Promise.resolve();
  const message = writable ? "" : locks ?
    "Stockage en lecture seule. Fermez l’autre onglet puis rechargez pour écrire." :
    "Verrou d’écriture indisponible sur ce navigateur.";

  function enqueue(operation) {
    const result = pending.then(operation);
    pending = result.catch(() => {});
    return result;
  }

  async function load(id) {
    if (!id) return null;
    const copy = await read(db.transaction(snapshotStore).objectStore(snapshotStore).get(id));
    const meta = catalog.get(id);
    const validate = (raw) => {
      const session = decode(raw);
      if (session.story.id !== id || session.story.phase !== meta?.phase) {
        throw new Error("Référence de partie incohérente.");
      }
      return session;
    };
    try {
      if (!Number.isSafeInteger(copy?.revision) || copy.revision < 1 || copy.revision !== meta?.revision) {
        throw new Error("Révision de sauvegarde invalide.");
      }
      return { session: validate(copy.raw), message: "" };
    } catch {
      damaged.add(id);
      try {
        return { session: validate(copy?.backup), message: "Sauvegarde endommagée. Copie de secours ouverte en lecture seule." };
      } catch {
        return { session: null, message: "Sauvegarde endommagée. Aucune copie de secours exploitable." };
      }
    }
  }

  function assertWritable(id) {
    if (!writable) throw new Error(message || "Droit d’écriture perdu. Rechargez la partie.");
    if (damaged.has(id)) throw new Error("Cette partie est protégée après une erreur de lecture.");
  }

  async function publish(story, raw, selectOnly = false) {
    const { id } = story;
    assertWritable(id);
    const expected = catalog.get(id)?.revision ?? 0;
    try {
      const entry = await commit(db, { story, raw, expected, decode, selectOnly });
      if (entry) catalog.set(id, entry);
    } catch (error) {
      if (error.name === "RevisionConflict") {
        writable = false;
        release?.();
        release = null;
      }
      throw error;
    }
  }

  return {
    activeId, message, load,
    get writable() { return writable; },
    canSave(id) { return writable && !damaged.has(id); },
    stories() { return [...catalog.values()].sort((a, b) => b.savedAt - a.savedAt); },
    save(raw) {
      return enqueue(() => publish(decode(raw).story, raw));
    },
    select(id) {
      return enqueue(async () => {
        const result = await load(id);
        if (result?.session && !damaged.has(id) && writable) await publish(result.session.story, null, true);
        return result;
      });
    },
    close() {
      writable = false;
      release?.();
      release = null;
      db.close();
    },
  };
}

// The R02 import menu reads the legacy store without taking its writer lock.
export function readLegacyCopies(name = databaseName, decode = restore, factory = window.indexedDB) {
  return new Promise((resolve, reject) => {
    const open = factory.open(name, 1);
    open.onupgradeneeded = () => open.transaction.abort();
    open.onerror = () => open.error?.name === "AbortError" ? resolve([]) : reject(open.error);
    open.onsuccess = async () => {
      const db = open.result;
      try {
        const tx = db.transaction([catalogStore, snapshotStore]);
        const [catalog, copies, keys] = await Promise.all([
          read(tx.objectStore(catalogStore).getAll()), read(tx.objectStore(snapshotStore).getAll()),
          read(tx.objectStore(snapshotStore).getAllKeys()),
        ]);
        resolve(catalog.map((record) => {
          const copy = copies[keys.indexOf(record.id)];
          if (record.revision === copy?.revision) {
            for (const raw of [copy.raw, copy.backup]) {
              if (!raw) continue;
              try {
                const { story } = decode(raw);
                if (story.id === record.id && story.phase === record.phase) return { ...record, raw };
              } catch { /* Leave the legacy store untouched. */ }
            }
          }
          // Even if both copies are damaged, a recorded birth closes the draft.
          return { ...record, raw: null };
        }));
      } catch (error) { reject(error); }
      finally { db.close(); }
    };
  });
}

// A fixed set of manual slots shares the same IndexedDB transaction guarantees
// as the story catalogue. Its separate database never touches earlier editions.
export async function connectSlots({ name, keys, decode, factory = window.indexedDB }) {
  const db = await openDatabase(name, factory);
  const records = db.transaction(snapshotStore).objectStore(snapshotStore);
  const saved = await Promise.all(keys.map((key) => read(records.get(key))));
  const slots = new Map(keys.map((key, index) => [key, saved[index]]));
  db.onversionchange = () => db.close();

  function requireSlot(key) {
    if (!slots.has(key)) throw new Error("Emplacement inconnu.");
  }

  return {
    entries() {
      return keys.map((key) => {
        const record = slots.get(key);
        if (!record) return { key, revision: 0 };
        try {
          const session = decode(record.raw);
          return { key, revision: record.revision, savedAt: record.savedAt, time: session.world.state.time };
        } catch {
          return { key, revision: record.revision, damaged: true };
        }
      });
    },
    raw(key) {
      requireSlot(key);
      return slots.get(key)?.raw ?? null;
    },
    async save(key, raw, expected) {
      requireSlot(key);
      decode(raw);
      const entry = { raw, revision: expected + 1, savedAt: Date.now() };
      await new Promise((resolve, reject) => {
        const transaction = db.transaction(snapshotStore, "readwrite", { durability: "strict" });
        const store = transaction.objectStore(snapshotStore);
        const request = store.get(key);
        let failure;
        request.onsuccess = () => {
          const existing = request.result;
          try {
            if ((existing?.revision ?? 0) !== expected) {
              slots.set(key, existing);
              throw new Error("Cet emplacement a changé dans un autre onglet. Vérifiez son contenu avant de réessayer.");
            }
            if (existing) decode(existing.raw);
            store.put(entry, key);
          } catch (error) {
            failure = error;
            transaction.abort();
          }
        };
        transaction.oncomplete = resolve;
        transaction.onabort = () => reject(failure ?? transaction.error ?? new Error("Écriture interrompue."));
      });
      slots.set(key, entry);
    },
  };
}
