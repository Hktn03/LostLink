import express from "express";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import { readSession } from "./middleware/requireAuth.js";

const app = express();
const port = Number(process.env.PORT) || 3001;

app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));
app.use(readSession);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.use((error, req, res, next) => {
  console.error("LostLink API error:", error);
  if (res.headersSent) return next(error);
  res.status(500).json({ message: "An unexpected server error occurred." });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`LostLink API running at http://127.0.0.1:${port}`);
});
