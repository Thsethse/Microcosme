import { requireValid as check, integer } from "../cl-02-morphologie/contract.mjs";
import { figure } from "./model.mjs";
import { scene, groupView, references } from "./place.mjs";

export const types = { model: "Modèle", variation: "Individu", component: "Composant", group: "Groupe", place: "Lieu" };
const format = "microcosme-atelier/1";
const conflict = "Conflit de version. Rien n’a été remplacé.";
const invalid = "Fichier ou version incompatible.";

export function draft(type, name, data, previous = null) {
  const id = previous?.id ?? crypto.randomUUID();
  const version = (previous?.version ?? 0) + 1;
  check(!previous || type === previous.type, "Changer de catégorie exige une copie indépendante.");
  return { id, version, key: id + "@" + version, type, name: name.trim(), status: "draft",
    family: data.model?.family ?? type, data: structuredClone(data), refs: references(type, data) };
}

function metadata(row) {
  const { id, version, key, type, name, status, family, data, refs } = row;
  check(typeof id === "string" && /^[a-f0-9-]{36}$/.test(id) && integer(version, 1, Number.MAX_SAFE_INTEGER)
    && key === id + "@" + version && Object.hasOwn(types, type) && typeof name === "string" &&
    name.trim().length && name.length <= 100 && ["draft", "valid"].includes(status) &&
    data?.constructor === Object && Array.isArray(refs) &&
    (["group","place"].includes(type) ? family === type && !("model" in data) :
      family === data.model?.family && family != null) &&
    JSON.stringify(refs) === JSON.stringify(references(type, data)), invalid);
}

export function verify(row, catalog) {
  metadata(row);
  if (row.type === "place") scene(row.data, catalog);
  else if (row.type === "group") groupView(row.data, catalog);
  else {
    check(row.type !== "component" || row.data.model.roots.length === 1, "Composant incomplet.");
    figure(row.data);
  }
  if (row.status === "valid") check(row.refs.every(key => catalog.get(key)?.status === "valid"),
    "Valider les dépendances avant cette production.");
}

function closure(catalog, keys) {
  const result = new Map(), pending = [...keys];
  while (pending.length) {
    const key = pending.pop();
    if (result.has(key)) continue;
    const row = catalog.get(key);
    check(row, "Dépendance absente · " + key);
    result.set(key, row);
    pending.push(...row.refs);
  }
  return [...result.values()];
}

async function digest(rows) {
  const bytes = new TextEncoder().encode(JSON.stringify(rows));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2, "0")).join("");
}

export async function serialize(catalog, keys) {
  check(keys.length, "Cocher les productions à exporter.");
  const rows = closure(catalog, keys);
  return JSON.stringify({ format, rows, sha256: await digest(rows) });
}

export async function parse(text, pause = async () => {}) {
  let file;
  try { file = JSON.parse(text); } catch { throw new Error(invalid); }
  check(file?.format === format && Array.isArray(file.rows) && file.rows.length, invalid);
  const { rows } = file;
  check(await digest(rows) === file.sha256, "Empreinte invalide · fichier altéré.");
  const data = new Map();
  for (const row of rows) {
    metadata(row);
    check(!data.has(row.key), conflict);
    data.set(row.key, row);
  }
  for (const row of rows) {
    verify(row, data);
    await pause();
  }
  return rows;
}

export function openLibrary(trial = false) {
  return new Promise((resolve, reject) => {
    check(window.atelierStorage && (!location.pathname.includes("/preview/pple/") ||
      Object.hasOwn(window.atelierStorage, "open")), "Isolation du stockage indisponible.");
    const request = window.atelierStorage.open("microcosme.cl02.atelier" + (trial ? ".essai" : ""), 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("productions", { keyPath: "key" });
      request.result.createObjectStore("session");
    };
    request.onblocked = () => reject(new Error("Stockage bloqué. Fermer les autres onglets de l’atelier."));
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
  });
}

// La révision couvre ensemble la sélection de disponibilité et les définitions.
// Toute la préparation asynchrone précède la transaction IndexedDB.
function transaction(db, write, run) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(["productions", "session"], write ? "readwrite" : "readonly", { durability: "strict" });
    let error, result;
    tx.onabort = () => reject(error ?? tx.error ?? new Error("Transaction interrompue."));
    tx.oncomplete = () => resolve(result());
    const session = tx.objectStore("session"), rows = tx.objectStore("productions");
    const request = session.get("state");
    request.onsuccess = () => {
      try {
        result = run(rows, session, request.result ?? { revision: 0, available: [] });
      } catch (e) {
        error = e;
        try { tx.abort(); } catch { // Une interruption externe a déjà terminé la transaction.
        }
      }
    };
  });
}

export async function read(db) {
  const { rows, state } = await transaction(db, false, (store, _, state) => {
    const all = store.getAll();
    return () => ({ rows: all.result, state });
  });
  const catalog = new Map(rows.map(row => [row.key, row]));
  for (const row of rows) {
    metadata(row);
    for (const key of row.refs) check(catalog.has(key), "Référence locale absente · " + key);
  }
  check(state.available.every(key => catalog.get(key)?.status === "valid"), "Sélection locale incompatible.");
  return { ...state, catalog };
}

export async function commit(db, snapshot, { add = [], validate = [], enable = [], disable = [] }, pause) {
  const catalog = new Map(snapshot.catalog);
  const available = new Set(snapshot.available);
  const families = new Map();
  for (const row of catalog.values()) families.set(row.id, [row.type, row.family]);
  for (const row of add) {
    metadata(row);
    const previous = families.get(row.id);
    check(!catalog.has(row.key) && (!previous || previous[0] === row.type && previous[1] === row.family), conflict);
    families.set(row.id, [row.type, row.family]);
    catalog.set(row.key, row);
  }
  const changed = validate.map(key => {
    const row = catalog.get(key);
    check(row?.status === "draft", "Seul un brouillon peut être validé.");
    const next = { ...row, status: "valid" };
    catalog.set(key, next);
    return next;
  });
  for (const row of [...add, ...changed]) {
    verify(row, catalog);
    if (pause) await pause();
  }
  for (const key of enable) {
    check(catalog.get(key)?.status === "valid", "Sélectionner uniquement des versions validées.");
    available.add(key);
  }
  for (const key of disable) available.delete(key);
  return transaction(db, true, (store, session, state) => {
    check(state.revision === snapshot.revision, "Bibliothèque modifiée dans un autre onglet. Actualiser.");
    for (const row of add) store.add(row);
    for (const row of changed) store.put(row);
    const next = { revision: state.revision + 1, available: [...available] };
    session.put(next, "state");
    return () => ({ ...next, catalog });
  });
}
