import { DatabaseSync } from "node:sqlite";
import { createItemTables, seedItems } from "./itemTables.js";

const db = new DatabaseSync(process.env.LOSTLINK_DB ?? "lostlink.db");
db.exec("PRAGMA foreign_keys = ON");

// TODO (Database & Authentication): replace this table with the real users table.
// The item and claim routes only need the id, name and email columns.
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
  );
  INSERT OR IGNORE INTO users (id, name, email) VALUES
    (1, 'Demo Student One', 'student1@example.com'),
    (2, 'Demo Student Two', 'student2@example.com');
`);

createItemTables(db);
seedItems(db, 1);

export default db;
