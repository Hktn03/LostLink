export function createItemTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Lost', 'Found')),
      image TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      question TEXT NOT NULL DEFAULT '',
      state TEXT NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'claimed', 'returned'))
    );

    -- UNIQUE gives each user one claim per item, so nobody can keep guessing answers.
    CREATE TABLE IF NOT EXISTS claims (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id),
      answer TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (item_id, user_id)
    );
  `);
}

// Same order as frontend/src/data/sampleItems.ts, so the ids match.
const sampleItems = [
  ["Black Wireless Earbuds", "Electronics", "IUS Library", "2026-12-18", "Lost", "earbuds"],
  ["Blue Water Bottle", "Drinkware", "Cafeteria", "2026-12-18", "Found", "bottle"],
  ["Student ID Card", "Documents", "Main Entrance", "2026-12-17", "Found", "id-card"],
  ["Black Backpack", "Bags", "Building A", "2026-12-16", "Lost", "backpack"],
  ["Silver Keys", "Accessories", "Computer Lab", "2026-12-15", "Found", "keys"],
  ["Scientific Calculator", "Electronics", "Building A", "2026-12-14", "Lost", "calculator"],
  ["Red Spiral Notebook", "Stationery", "IUS Library", "2026-12-12", "Found", "notebook"],
  ["USB Flash Drive", "Electronics", "Computer Lab", "2026-12-13", "Found", "usb-drive"],
  ["Library Card", "Documents", "Cafeteria", "2026-12-10", "Lost", "id-card"],
  ["Blue Umbrella", "Accessories", "Main Entrance", "2026-12-11", "Lost", "umbrella"],
  ["Laptop Backpack", "Bags", "Building B", "2026-12-09", "Found", "backpack"],
  ["Keys with Yellow Tag", "Accessories", "IUS Library", "2026-12-08", "Lost", "keys"],
];

// Adds the demo listings the first time the database is created.
export function seedItems(db, ownerId) {
  const { total } = db.prepare("SELECT COUNT(*) AS total FROM items").get();
  if (total > 0) return;

  const insert = db.prepare(`
    INSERT INTO items (user_id, title, category, location, date, status, image, question)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const [title, category, location, date, status, image] of sampleItems) {
    const question = status === "Found" ? "Describe one detail that is not shown in this listing." : "";
    insert.run(ownerId, title, category, location, date, status, `/items/${image}.svg`, question);
  }
}
