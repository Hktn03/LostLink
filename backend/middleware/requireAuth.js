import { createHash } from "node:crypto";
import { sessionStatements } from "../database/database.js";

export function readSession(req, res, next) {
  const cookieHeader = req.headers.cookie ?? "";
  const sessionCookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("lostlink.sid="));

  if (!sessionCookie) {
    req.userId = null;
    req.sessionTokenHash = null;
    return next();
  }

  try {
    const token = decodeURIComponent(sessionCookie.slice("lostlink.sid=".length));
    if (!/^[a-f0-9]{64}$/.test(token)) throw new Error("Invalid session token");

    req.sessionTokenHash = createHash("sha256").update(token).digest("hex");
    const session = sessionStatements.find.get(req.sessionTokenHash, Date.now());
    req.userId = session?.user_id ?? null;
  } catch {
    req.userId = null;
    req.sessionTokenHash = null;
  }

  next();
}

export function requireAuth(req, res, next) {
  if (!req.userId) {
    return res.status(401).json({ message: "You must be logged in to access this resource." });
  }
  next();
}
