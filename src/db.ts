import Database from "better-sqlite3";

// Opens monitor.db in the project folder, or creates it if it doesn't exist
const db = new Database("monitor.db");

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS sites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS checks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    status_code INTEGER,
    response_ms INTEGER NOT NULL,
    ok INTEGER NOT NULL,
    checked_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export default db;