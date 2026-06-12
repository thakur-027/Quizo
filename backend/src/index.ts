/**
 * Quizo Backend — Express + TypeScript
 * Entry point: registers middleware, routes, and starts the HTTP server.
 */
import express from "express";
import cors from "cors";
import session from "express-session";
import dotenv from "dotenv";

import authRouter from "./routes/auth";
import quizzesRouter from "./routes/quizzes";

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || "4000", 10);

// ── Middleware ───────────────────────────────────────────────────────────────

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true, // allow cookies / sessions cross-origin
  })
);

app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "quizo_dev_secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 8, // 8 hours
    },
  })
);

// ── Routes ───────────────────────────────────────────────────────────────────

app.use("/api", authRouter);
app.use("/api/quizzes", quizzesRouter);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// ── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`🚀  Quizo backend running at http://localhost:${PORT}`);
  console.log(`    Environment : ${process.env.NODE_ENV || "development"}`);
});

export default app;
