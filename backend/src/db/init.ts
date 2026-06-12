/**
 * Database initialisation script.
 * Run once with: npm run db:init
 *
 * Creates the `users` and `quizzes` tables and inserts the demo teacher account.
 */
import pool from "./pool";
import dotenv from "dotenv";

dotenv.config();

async function init() {
  const client = await pool.connect();

  try {
    console.log("🔧  Initialising Quizo database...");

    // ── Users table ─────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id          SERIAL PRIMARY KEY,
        username    VARCHAR(100) UNIQUE NOT NULL,
        password    VARCHAR(255) NOT NULL,
        created_at  TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // ── Quizzes table ────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS quizzes (
        id          SERIAL PRIMARY KEY,
        title       VARCHAR(255) NOT NULL,
        description TEXT         NOT NULL,
        teacher_id  INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at  TIMESTAMPTZ  DEFAULT NOW(),
        updated_at  TIMESTAMPTZ  DEFAULT NOW()
      );
    `);

    // ── Seed demo teacher ────────────────────────────────────────
    const username = process.env.DEMO_USERNAME || "teacher";
    const password = process.env.DEMO_PASSWORD || "quizo123";

    await client.query(
      `
      INSERT INTO users (username, password)
      VALUES ($1, $2)
      ON CONFLICT (username) DO NOTHING;
    `,
      [username, password]
    );

    // ── Seed sample quizzes ──────────────────────────────────────
    const userResult = await client.query(
      `SELECT id FROM users WHERE username = $1`,
      [username]
    );
    const teacherId = userResult.rows[0]?.id;

    if (teacherId) {
      await client.query(
        `
        INSERT INTO quizzes (title, description, teacher_id)
        VALUES
          ('Introduction to Algebra',    'Covers basic algebraic expressions and equations.',      $1),
          ('World History: WWII',        'Key events and turning points of the Second World War.', $1),
          ('Biology: Cell Structure',    'Organelles, cell types, and membrane transport.',        $1)
        ON CONFLICT DO NOTHING;
      `,
        [teacherId]
      );
    }

    console.log("✅  Database ready. Demo credentials:");
    console.log(`    Username : ${username}`);
    console.log(`    Password : ${password}`);
  } catch (err) {
    console.error("❌  Initialisation failed:", err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

init();
