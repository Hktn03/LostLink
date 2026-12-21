import express from "express";

const app = express();
const port = 3001;

app.disable("x-powered-by");

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`LostLink API running at http://127.0.0.1:${port}`);
});
