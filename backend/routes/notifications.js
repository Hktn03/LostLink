import { Router } from "express";
import { db } from "../database/database.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

const pendingClaims = db.prepare(`
  SELECT COUNT(*) AS total
  FROM claims JOIN items ON items.id = claims.item_id
  WHERE items.user_id = ? AND claims.status = 'pending' AND items.state = 'open'
`);

// The claimant has confirmed the return, but the poster has not.
const returnsToConfirm = db.prepare(`
  SELECT COUNT(*) AS total FROM items
  WHERE user_id = ? AND state = 'claimed'
    AND id IN (SELECT item_id FROM return_confirmations)
    AND id NOT IN (SELECT item_id FROM return_confirmations WHERE user_id = ?)
`);

const acceptedClaims = db.prepare(`
  SELECT COUNT(*) AS total
  FROM claims JOIN items ON items.id = claims.item_id
  WHERE claims.user_id = ? AND claims.status = 'accepted' AND items.state = 'claimed'
    AND items.id NOT IN (SELECT item_id FROM return_confirmations WHERE user_id = ?)
`);

// Counts what is waiting for the current user in My Items and My Claims.
router.get("/my/notifications", requireAuth, (req, res) => {
  const { userId } = req;
  res.json({
    items: pendingClaims.get(userId).total + returnsToConfirm.get(userId, userId).total,
    claims: acceptedClaims.get(userId, userId).total,
  });
});

export default router;
