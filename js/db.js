// Storage layer: everything that talks to the browser database (IndexedDB).
import { DB_NAME, STORE } from "./config.js";
let db;

export function init() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => { db = r.result; resolve(); };
    r.onerror = () => reject(r.error);
  });
}

function run(mode, fn) {
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(req && req.result);
    t.onerror = () => reject(t.error);
  });
}

export const getAll = async () => (await run("readonly", s => s.getAll())) || [];
export const save = book => run("readwrite", s => s.put(book));
export const remove = id => run("readwrite", s => s.delete(id));
