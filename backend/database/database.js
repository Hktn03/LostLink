import { DatabaseSync } from "node:sqlite";
import { createItemTables } from "../itemTables.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const databasePath = process.env.LOSTLINK_DB ?? path.join(currentDir, "lostlink.sqlite");

export const db = new DatabaseSync(databasePath);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
`);

createItemTables(db);

export const userStatements = {
  findByEmail: db.prepare(
    "SELECT id, full_name, email, password_hash FROM users WHERE email = ?",
  ),
  findPublicById: db.prepare(
    "SELECT id, full_name, email, created_at FROM users WHERE id = ?",
  ),
  create: db.prepare(
    "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
  ),
};

export const sessionStatements = {
  create: db.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
  ),
  find: db.prepare(
    "SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > ?",
  ),
  delete: db.prepare("DELETE FROM sessions WHERE token_hash = ?"),
  deleteExpired: db.prepare("DELETE FROM sessions WHERE expires_at <= ?"),
};
