import { Router } from "express";
import { db } from "../database/database.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

router.post("/items/:id/claims", requireAuth, (req, res) => {
  const item = db.prepare("SELECT id, user_id, state FROM items WHERE id = ?").get(Number(req.params.id));
  if (!item) return res.status(404).json({ message: "Item not found." });
  if (item.user_id === req.userId) {
    return res.status(403).json({ message: "You can't claim your own listing." });
  }
  if (item.state !== "open") {
    return res.status(409).json({ message: "This item is no longer available." });
  }

  const answer = typeof req.body?.answer === "string" ? req.body.answer.trim() : "";
  if (answer.length < 3 || answer.length > 500) {
    return res.status(400).json({ message: "Your answer must be 3 to 500 characters." });
  }

  const existing = db
    .prepare("SELECT 1 FROM claims WHERE item_id = ? AND user_id = ?")
    .get(item.id, req.userId);
  if (existing) {
    return res.status(409).json({ message: "You have already sent a claim for this item." });
  }

  const result = db
    .prepare("INSERT INTO claims (item_id, user_id, answer) VALUES (?, ?, ?)")
    .run(item.id, req.userId, answer);
  res.status(201).json({ id: Number(result.lastInsertRowid), status: "pending" });
});

router.get("/my/claims", requireAuth, (req, res) => {
  // The poster's name and email stay hidden until the claim is accepted.
  const claims = db
    .prepare(`
      SELECT claims.id, claims.answer, claims.status,
        items.id AS itemId, items.title, items.image, items.state,
        CASE WHEN claims.status = 'accepted' THEN users.full_name END AS contactName,
        CASE WHEN claims.status = 'accepted' THEN users.email END AS contactEmail
      FROM claims
      JOIN items ON items.id = claims.item_id
      JOIN users ON users.id = items.user_id
      WHERE claims.user_id = ? ORDER BY claims.id DESC
    `)
    .all(req.userId);
  res.json(claims);
});

router.patch("/claims/:id", requireAuth, (req, res) => {
  const status = req.body?.status;
  if (status !== "accepted" && status !== "rejected") {
    return res.status(400).json({ message: "Status must be accepted or rejected." });
  }

  const claim = db
    .prepare(`
      SELECT claims.id, claims.status, claims.item_id, items.user_id AS ownerId, items.state
      FROM claims JOIN items ON items.id = claims.item_id
      WHERE claims.id = ?
    `)
    .get(Number(req.params.id));
  if (!claim) return res.status(404).json({ message: "Claim not found." });
  if (claim.ownerId !== req.userId) {
    return res.status(403).json({ message: "Only the person who posted this item can do that." });
  }
  if (claim.status !== "pending") {
    return res.status(409).json({ message: "This claim has already been reviewed." });
  }
  if (claim.state !== "open") {
    return res.status(409).json({ message: "Another claim is already accepted for this item." });
  }

  if (status === "rejected") {
    db.prepare("UPDATE claims SET status = 'rejected' WHERE id = ?").run(claim.id);
    return res.json({ status });
  }

  // Both updates must succeed or fail together. Other pending claims wait until the return is complete.
  db.exec("BEGIN");
  try {
    db.prepare("UPDATE claims SET status = 'accepted' WHERE id = ?").run(claim.id);
    db.prepare("UPDATE items SET state = 'claimed' WHERE id = ?").run(claim.item_id);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  res.json({ status });
});

export default router;
