import { Router } from "express";
import { userStatements } from "../database/database.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

router.get("/me", requireAuth, (req, res) => {
  const user = userStatements.findPublicById.get(req.userId);
  if (!user) return res.status(404).json({ message: "User not found." });

  res.json({
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      createdAt: user.created_at,
    },
  });
});

export default router;
