import { Router } from "express";
import db from "../db.js";
import { getUserId, requireAuth } from "../auth.js";

const router = Router();

const categoryImages = {
  Accessories: "/items/other.svg",
  Bags: "/items/backpack.svg",
  Documents: "/items/id-card.svg",
  Drinkware: "/items/bottle.svg",
  Electronics: "/items/earbuds.svg",
  Stationery: "/items/notebook.svg",
  Other: "/items/other.svg",
};

const cardColumns = "id, title, category, location, date, status, image, state";

function findItem(id) {
  return db.prepare("SELECT * FROM items WHERE id = ?").get(Number(id));
}

// Loads the item into req.item and allows only the user who posted it.
function requireOwner(req, res, next) {
  const item = findItem(req.params.id);
  if (!item) return res.status(404).json({ error: "Item not found." });
  if (item.user_id !== req.userId) {
    return res.status(403).json({ error: "Only the person who posted this item can do that." });
  }
  req.item = item;
  next();
}

function isValidDate(value) {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false;
  // One extra day, because the server's UTC date can be behind the user's date.
  return date.getTime() <= Date.now() + 24 * 60 * 60 * 1000;
}

// Trims the form fields and returns either { error } or { values }.
function readItemForm(body) {
  const values = {};
  for (const field of ["title", "category", "location", "date", "status", "description", "question"]) {
    values[field] = typeof body?.[field] === "string" ? body[field].trim() : "";
  }

  if (values.title.length < 3 || values.title.length > 80) {
    return { error: "Title must be 3 to 80 characters." };
  }
  if (!Object.hasOwn(categoryImages, values.category)) return { error: "Choose a category." };
  if (!values.location || values.location.length > 80) {
    return { error: "Location must be 1 to 80 characters." };
  }
  if (!isValidDate(values.date)) return { error: "Enter a valid date that is not in the future." };
  if (!["Lost", "Found"].includes(values.status)) return { error: "Choose Lost or Found." };
  if (values.description.length > 500) return { error: "Description can be up to 500 characters." };
  if (values.question.length > 200) return { error: "Question can be up to 200 characters." };
  if (values.status === "Found" && !values.question) {
    return { error: "Add a verification question for a found item." };
  }
  // The person who lost an item does not need to test the finder.
  if (values.status === "Lost") values.question = "";

  return { values };
}

router.get("/items", (req, res) => {
  const items = db
    .prepare(`SELECT ${cardColumns} FROM items WHERE state = 'open' ORDER BY date DESC, id DESC`)
    .all();
  res.json(items);
});

router.get("/items/:id", (req, res) => {
  const item = findItem(req.params.id);
  if (!item) return res.status(404).json({ error: "Item not found." });

  const userId = getUserId(req);
  const myClaim = userId
    ? db.prepare("SELECT id, status FROM claims WHERE item_id = ? AND user_id = ?").get(item.id, userId)
    : undefined;

  // Send isOwner instead of the poster's user id.
  const { user_id: ownerId, ...publicItem } = item;
  res.json({ ...publicItem, isOwner: ownerId === userId, myClaim: myClaim ?? null });
});

router.post("/items", requireAuth, (req, res) => {
  const { error, values } = readItemForm(req.body);
  if (error) return res.status(400).json({ error });

  const result = db
    .prepare(`
      INSERT INTO items (user_id, title, category, location, date, status, image, description, question)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      req.userId,
      values.title,
      values.category,
      values.location,
      values.date,
      values.status,
      categoryImages[values.category],
      values.description,
      values.question,
    );
  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

router.put("/items/:id", requireAuth, requireOwner, (req, res) => {
  const { item } = req;
  if (item.state !== "open") {
    return res.status(409).json({ error: "You can only edit an open listing." });
  }

  const { error, values } = readItemForm(req.body);
  if (error) return res.status(400).json({ error });

  // Existing answers would no longer match a different question.
  const hasClaims = db.prepare("SELECT 1 FROM claims WHERE item_id = ?").get(item.id);
  if (hasClaims && (values.question !== item.question || values.status !== item.status)) {
    return res.status(409).json({
      error: "The type and question can't change after someone has sent a claim.",
    });
  }

  const image = values.category === item.category ? item.image : categoryImages[values.category];
  db.prepare(`
    UPDATE items
    SET title = ?, category = ?, location = ?, date = ?, status = ?, image = ?, description = ?, question = ?
    WHERE id = ?
  `).run(
    values.title,
    values.category,
    values.location,
    values.date,
    values.status,
    image,
    values.description,
    values.question,
    item.id,
  );
  res.json({ id: item.id });
});

router.delete("/items/:id", requireAuth, requireOwner, (req, res) => {
  if (req.item.state === "claimed") {
    return res.status(409).json({ error: "Confirm the return before deleting this listing." });
  }
  // The item's claims are removed too (ON DELETE CASCADE).
  db.prepare("DELETE FROM items WHERE id = ?").run(req.item.id);
  res.status(204).end();
});

router.post("/items/:id/return", requireAuth, requireOwner, (req, res) => {
  if (req.item.state !== "claimed") {
    return res.status(409).json({ error: "Accept a claim before confirming the return." });
  }
  db.prepare("UPDATE items SET state = 'returned' WHERE id = ?").run(req.item.id);
  res.json({ state: "returned" });
});

router.get("/my/items", requireAuth, (req, res) => {
  const items = db
    .prepare(`
      SELECT ${cardColumns},
        (SELECT COUNT(*) FROM claims WHERE item_id = items.id AND status = 'pending') AS pendingClaims
      FROM items WHERE user_id = ? ORDER BY id DESC
    `)
    .all(req.userId);
  res.json(items);
});

router.get("/items/:id/claims", requireAuth, requireOwner, (req, res) => {
  // The claimant's email stays hidden until the claim is accepted.
  const claims = db
    .prepare(`
      SELECT claims.id, claims.answer, claims.status, users.name,
        CASE WHEN claims.status = 'accepted' THEN users.email END AS email
      FROM claims JOIN users ON users.id = claims.user_id
      WHERE claims.item_id = ? ORDER BY claims.id
    `)
    .all(req.item.id);
  res.json(claims);
});

export default router;
