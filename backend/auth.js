// TEMPORARY: everyone is signed in as one demo user until real sessions are ready.
// TODO (Database & Authentication): read the user id from the session instead.
// Keep both function names so the item and claim routes work without changes.

// Returns the signed-in user's id, or null for a visitor.
export function getUserId(req) {
  return Number(process.env.DEV_USER ?? 1);
}

// Stops the request with 401 unless the user is signed in.
export function requireAuth(req, res, next) {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json({ error: "Please log in first." });
  }
  req.userId = userId;
  next();
}
