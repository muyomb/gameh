export class EventBus {
  #listeners = new Map();
  on(type, listener) {
    if (typeof listener !== "function") throw new TypeError("Listener must be a function");
    const set = this.#listeners.get(type) ?? new Set();
    set.add(listener); this.#listeners.set(type, set);
    return () => this.off(type, listener);
  }
  off(type, listener) {
    const set = this.#listeners.get(type); if (!set) return false;
    const removed = set.delete(listener); if (!set.size) this.#listeners.delete(type);
    return removed;
  }
  emit(type, payload) {
    for (const listener of this.#listeners.get(type) ?? []) {
      try { listener(payload); } catch (error) { console.error(`[EventBus:${type}]`, error); }
    }
  }
  clear() { this.#listeners.clear(); }
}
