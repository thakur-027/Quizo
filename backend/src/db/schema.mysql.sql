-- =============================================================
-- Quizo Database Schema — MySQL
-- Use this instead of schema.postgresql.sql if running MySQL
-- =============================================================

CREATE DATABASE IF NOT EXISTS quizo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE quizo;

-- ── Users ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username    VARCHAR(100) UNIQUE NOT NULL,
  password    VARCHAR(255)        NOT NULL,
  created_at  DATETIME            DEFAULT CURRENT_TIMESTAMP
);

-- ── Quizzes ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS quizzes (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(255)        NOT NULL,
  description TEXT                NOT NULL,
  teacher_id  INT UNSIGNED        NOT NULL,
  created_at  DATETIME            DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME            DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── Demo seed data ────────────────────────────────────────────
INSERT IGNORE INTO users (username, password)
VALUES ('teacher', 'quizo123');

INSERT INTO quizzes (title, description, teacher_id)
SELECT title, description, (SELECT id FROM users WHERE username = 'teacher')
FROM (
  SELECT 'Introduction to Algebra'  AS title, 'Covers basic algebraic expressions and equations.'       AS description
  UNION ALL
  SELECT 'World History: WWII',               'Key events and turning points of the Second World War.'
  UNION ALL
  SELECT 'Biology: Cell Structure',           'Organelles, cell types, and membrane transport.'
) seeds;
