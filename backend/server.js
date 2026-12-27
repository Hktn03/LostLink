import express from "express";
import { readSession } from "./middleware/requireAuth.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import itemRoutes from "./routes/items.js";
import claimRoutes from "./routes/claims.js";
import notificationRoutes from "./routes/notifications.js";

const app = express();
const port = Number(process.env.PORT ?? 3001);

app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  // The frontend uses the same origin through Vite's /api proxy.
  const site = req.get("Sec-Fetch-Site");
  if (req.method !== "GET" && site && site !== "same-origin") {
    return res.status(403).json({ message: "Use LostLink to submit this request." });
  }
  next();
});
app.use(readSession);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api", itemRoutes);
app.use("/api", claimRoutes);
app.use("/api", notificationRoutes);

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status ?? 500;
  if (status >= 500) console.error(error.message);
  res.status(status).json({ message: status >= 500 ? "Something went wrong." : "Invalid request." });
});

export const server = app.listen(port, "127.0.0.1", (error) => {
  if (error) throw error;
  console.log(`LostLink API running at http://127.0.0.1:${server.address().port}`);
});
