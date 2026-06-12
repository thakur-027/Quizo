import { Router, Request, Response } from "express";
import pool from "../db/pool";
import { requireAuth } from "../middleware/auth";

const router = Router();

// All quiz routes require an authenticated session
router.use(requireAuth);

/**
 * GET /api/quizzes
 * Returns all quizzes belonging to the logged-in teacher.
 */
router.get("/", async (req: Request, res: Response) => {
  const teacherId = (req.session as any).teacherId as number;

  try {
    const result = await pool.query(
      `SELECT id, title, description, created_at, updated_at
       FROM quizzes
       WHERE teacher_id = $1
       ORDER BY created_at DESC`,
      [teacherId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("GET /quizzes error:", err);
    res.status(500).json({ error: "Failed to fetch quizzes." });
  }
});

/**
 * GET /api/quizzes/:id
 * Returns a single quiz. Only accessible by its owning teacher.
 */
router.get("/:id", async (req: Request, res: Response) => {
  const teacherId = (req.session as any).teacherId as number;
  const { id } = req.params;

  try {
    const result = await pool.query(
      `SELECT id, title, description, created_at, updated_at
       FROM quizzes
       WHERE id = $1 AND teacher_id = $2`,
      [id, teacherId]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: "Quiz not found." });
      return;
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(`GET /quizzes/${id} error:`, err);
    res.status(500).json({ error: "Failed to fetch quiz." });
  }
});

/**
 * POST /api/quizzes
 * Body: { title: string, description: string }
 * Creates a new quiz for the logged-in teacher.
 */
router.post("/", async (req: Request, res: Response) => {
  const teacherId = (req.session as any).teacherId as number;
  const { title, description } = req.body as {
    title?: string;
    description?: string;
  };

  if (!title?.trim() || !description?.trim()) {
    res.status(400).json({ error: "Title and description are required." });
    return;
  }

  try {
    const result = await pool.query(
      `INSERT INTO quizzes (title, description, teacher_id)
       VALUES ($1, $2, $3)
       RETURNING id, title, description, created_at, updated_at`,
      [title.trim(), description.trim(), teacherId]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("POST /quizzes error:", err);
    res.status(500).json({ error: "Failed to create quiz." });
  }
});

/**
 * PUT /api/quizzes/:id
 * Body: { title?: string, description?: string }
 * Updates an existing quiz owned by the logged-in teacher.
 */
router.put("/:id", async (req: Request, res: Response) => {
  const teacherId = (req.session as any).teacherId as number;
  const { id } = req.params;
  const { title, description } = req.body as {
    title?: string;
    description?: string;
  };

  if (!title?.trim() && !description?.trim()) {
    res.status(400).json({ error: "Provide at least a title or description to update." });
    return;
  }

  try {
    // Ensure the quiz belongs to this teacher
    const existing = await pool.query(
      `SELECT id FROM quizzes WHERE id = $1 AND teacher_id = $2`,
      [id, teacherId]
    );

    if (existing.rowCount === 0) {
      res.status(404).json({ error: "Quiz not found." });
      return;
    }

    const result = await pool.query(
      `UPDATE quizzes
       SET
         title       = COALESCE(NULLIF($1, ''), title),
         description = COALESCE(NULLIF($2, ''), description),
         updated_at  = NOW()
       WHERE id = $3 AND teacher_id = $4
       RETURNING id, title, description, created_at, updated_at`,
      [title?.trim() ?? "", description?.trim() ?? "", id, teacherId]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(`PUT /quizzes/${id} error:`, err);
    res.status(500).json({ error: "Failed to update quiz." });
  }
});

/**
 * DELETE /api/quizzes/:id
 * Deletes a quiz owned by the logged-in teacher.
 */
router.delete("/:id", async (req: Request, res: Response) => {
  const teacherId = (req.session as any).teacherId as number;
  const { id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM quizzes WHERE id = $1 AND teacher_id = $2 RETURNING id`,
      [id, teacherId]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: "Quiz not found." });
      return;
    }

    res.json({ message: "Quiz deleted successfully.", id: result.rows[0].id });
  } catch (err) {
    console.error(`DELETE /quizzes/${id} error:`, err);
    res.status(500).json({ error: "Failed to delete quiz." });
  }
});

export default router;
