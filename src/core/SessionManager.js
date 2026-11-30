const SAVE_KEY = "game-session-v1";
export class SessionManager {
  constructor(storage, logger) { this.storage = storage; this.logger = logger; this.sessionId = crypto.randomUUID?.() ?? `session-${Date.now()}`; }
  async save(state) {
    const record = { version: 1, sessionId: this.sessionId, savedAt: Date.now(), state };
    await this.storage.set(SAVE_KEY, record);
    this.logger.info("Session saved", { sessionId: this.sessionId });
    return record;
  }
  async restore() {
    const record = await this.storage.get(SAVE_KEY);
    if (!record || record.version !== 1 || !record.state) return null;
    this.sessionId = record.sessionId ?? this.sessionId;
    this.logger.info("Session restored", { savedAt: record.savedAt });
    return record.state;
  }
  async clear() { await this.storage.remove(SAVE_KEY); }
}
