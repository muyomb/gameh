const DB_NAME = "gameh-offline";
const DB_VERSION = 1;
const STORE = "records";

export class StorageService {
  #dbPromise;
  constructor(logger) { this.logger = logger; }
  async #db() {
    if (!("indexedDB" in globalThis)) return null;
    if (!this.#dbPromise) this.#dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE); };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }).catch(error => { this.logger.warn("IndexedDB unavailable; using localStorage", error); return null; });
    return this.#dbPromise;
  }
  async get(key) {
    const db = await this.#db();
    if (!db) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }
    return new Promise((resolve, reject) => {
      const request = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
      request.onsuccess = () => resolve(request.result ?? null); request.onerror = () => reject(request.error);
    });
  }
  async set(key, value) {
    const db = await this.#db();
    if (!db) { localStorage.setItem(key, JSON.stringify(value)); return; }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite"); tx.objectStore(STORE).put(value, key);
      tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
    });
  }
  async remove(key) {
    const db = await this.#db();
    if (!db) { localStorage.removeItem(key); return; }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite"); tx.objectStore(STORE).delete(key);
      tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
    });
  }
}
