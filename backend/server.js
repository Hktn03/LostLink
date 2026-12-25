import express from "express";
import claimRoutes from "./routes/claims.js";
import itemRoutes from "./routes/items.js";

const app = express();
const port = 3001;

app.disable("x-powered-by");
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", itemRoutes);
app.use("/api", claimRoutes);

// Send errors as JSON. Express needs all four parameters to detect an error handler.
app.use((error, req, res, next) => {
  const status = error.status ?? 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ error: status >= 500 ? "Something went wrong." : "Invalid request." });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`LostLink API running at http://127.0.0.1:${port}`);
});
