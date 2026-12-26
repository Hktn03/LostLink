import { Router } from "express";
import { randomBytes, createHash, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { sessionStatements, userStatements } from "../database/database.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();
const scrypt = promisify(scryptCallback);
const STUDENT_EMAIL_DOMAIN = "@student.ius.edu.ba";
const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;

function publicUser(user) {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    ...(user.created_at ? { createdAt: user.created_at } : {}),
  };
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = await scrypt(password, salt, 64);
  return `${salt}:${derivedKey.toString("hex")}`;
}

async function verifyPassword(password, storedHash) {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const actual = await scrypt(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function setSessionCookie(res, token) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `lostlink.sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DURATION_MS / 1000}${secure}`,
  );
}

function createSession(userId, req, res) {
  if (req.sessionTokenHash) sessionStatements.delete.run(req.sessionTokenHash);
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  sessionStatements.deleteExpired.run(Date.now());
  sessionStatements.create.run(tokenHash, userId, expiresAt);
  setSessionCookie(res, token);
}

router.post("/register", async (req, res, next) => {
  try {
    const { fullName, email, password, confirmPassword } = req.body ?? {};
    const normalizedName = typeof fullName === "string" ? fullName.trim() : "";
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedName || !normalizedEmail || !password || !confirmPassword) {
      return res.status(400).json({ message: "Please complete all fields." });
    }
    if (normalizedName.length > 100) {
      return res.status(400).json({ message: "Full name must be 100 characters or fewer." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }
    if (!normalizedEmail.endsWith(STUDENT_EMAIL_DOMAIN)) {
      return res.status(400).json({
        message: "Use your IUS student email address ending in @student.ius.edu.ba.",
      });
    }
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long." });
    }
    if (password.length > 128) {
      return res.status(400).json({ message: "Password must be 128 characters or fewer." });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match." });
    }
    if (userStatements.findByEmail.get(normalizedEmail)) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const passwordHash = await hashPassword(password);
    const result = userStatements.create.run(normalizedName, normalizedEmail, passwordHash);
    const userId = Number(result.lastInsertRowid);
    createSession(userId, req, res);
    const user = userStatements.findPublicById.get(userId);
    return res.status(201).json({ message: "Account created successfully.", user: publicUser(user) });
  } catch (error) {
    if (String(error?.message).includes("UNIQUE constraint failed")) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!normalizedEmail || typeof password !== "string" || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    if (!normalizedEmail.endsWith(STUDENT_EMAIL_DOMAIN)) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const user = userStatements.findByEmail.get(normalizedEmail);
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    createSession(user.id, req, res);
    return res.json({ message: "Login successful.", user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", (req, res) => {
  if (req.sessionTokenHash) sessionStatements.delete.run(req.sessionTokenHash);
  res.setHeader("Set-Cookie", "lostlink.sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
  res.json({ message: "Logout successful." });
});

router.get("/me", requireAuth, (req, res) => {
  const user = userStatements.findPublicById.get(req.userId);
  if (!user) {
    if (req.sessionTokenHash) sessionStatements.delete.run(req.sessionTokenHash);
    res.setHeader("Set-Cookie", "lostlink.sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
    return res.status(401).json({ message: "Your session is no longer valid. Please log in again." });
  }
  res.json({ user: publicUser(user) });
});

export default router;
