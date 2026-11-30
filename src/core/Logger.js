export class Logger {
  constructor(limit = 80) { this.limit = limit; this.entries = []; this.enabled = true; }
  write(level, message, data = null) {
    const entry = Object.freeze({ time: new Date().toISOString(), level, message: String(message), data });
    this.entries.push(entry);
    if (this.entries.length > this.limit) this.entries.shift();
    if (this.enabled && level === "error") console.error("[GameH]", message, data ?? "");
    else if (this.enabled && level === "warn") console.warn("[GameH]", message, data ?? "");
    return entry;
  }
  info(message, data) { return this.write("info", message, data); }
  warn(message, data) { return this.write("warn", message, data); }
  error(message, data) { return this.write("error", message, data); }
  snapshot() { return this.entries.slice(); }
}
