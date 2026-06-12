import { Router, Request, Response } from "express";
import pool from "../db/pool";

const router = Router();

/**
 * POST /api/login
 * Body: { username: string, password: string }
 * Validates credentials against the users table (plain-text comparison —
 * acceptable for this demo; use bcrypt in production).
 */
router.post("/login", async (req: Request, res: Response) => {
  const { username, password } = req.body as {
    username?: string;
    password?: string;
  };

  if (!username || !password) {
    res.status(400).json({ error: "Username and password are required." });
    return;
  }

  try {
    const result = await pool.query(
      `SELECT id, username FROM users WHERE username = $1 AND password = $2`,
      [username.trim(), password]
    );

    if (result.rowCount === 0) {
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }

    const teacher = result.rows[0];

    // Store teacher identity in server-side session
    (req.session as any).teacherId = teacher.id;
    (req.session as any).username = teacher.username;

    res.json({ message: "Login successful.", username: teacher.username });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

/**
 * POST /api/logout
 * Destroys the current session.
 */
router.post("/logout", (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      res.status(500).json({ error: "Could not log out." });
      return;
    }
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out successfully." });
  });
});

/**
 * GET /api/me
 * Returns the current logged-in teacher's info, or 401 if not authenticated.
 */
router.get("/me", (req: Request, res: Response) => {
  const session = req.session as any;
  if (!session.teacherId) {
    res.status(401).json({ error: "Not authenticated." });
    return;
  }
  res.json({ id: session.teacherId, username: session.username });
});

export default router;
