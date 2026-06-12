-- =============================================================
-- Quizo Database Schema — PostgreSQL
-- Run this manually if you prefer SQL over the npm run db:init script
-- =============================================================

-- Drop existing tables (caution: destroys all data)
-- DROP TABLE IF EXISTS quizzes;
-- DROP TABLE IF EXISTS users;

-- ── Users ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  username    VARCHAR(100) UNIQUE NOT NULL,
  password    VARCHAR(255)        NOT NULL,  -- plain-text for demo; use bcrypt in production
  created_at  TIMESTAMPTZ         DEFAULT NOW()
);

-- ── Quizzes ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS quizzes (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(255) NOT NULL,
  description TEXT         NOT NULL,
  teacher_id  INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ  DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  DEFAULT NOW()
);

-- ── Demo seed data ────────────────────────────────────────────
INSERT INTO users (username, password)
VALUES ('teacher', 'quizo123')
ON CONFLICT (username) DO NOTHING;

INSERT INTO quizzes (title, description, teacher_id)
SELECT
  title,
  description,
  (SELECT id FROM users WHERE username = 'teacher')
FROM (VALUES
  ('Introduction to Algebra',  'Covers basic algebraic expressions and equations.'),
  ('World History: WWII',      'Key events and turning points of the Second World War.'),
  ('Biology: Cell Structure',  'Organelles, cell types, and membrane transport.')
) AS q(title, description)
ON CONFLICT DO NOTHING;
