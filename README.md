# Quizo — Quiz Management System

A full-stack web application that lets teachers **create, view, edit, and delete quizzes** through a clean, responsive interface.

---

## Tech Stack

| Layer    | Technology                                        |
|----------|---------------------------------------------------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, ShadCN UI |
| Backend  | Node.js, Express, TypeScript                      |
| Database | PostgreSQL (or MySQL with minor changes)          |
| Auth     | Express sessions (no JWT)                         |

---

## Project Structure

```
quizo/
├── frontend/          # React + Vite app
│   └── src/
│       ├── components/  # Reusable UI components (ShadCN + custom)
│       ├── pages/       # LoginPage, DashboardPage
│       ├── lib/         # api.ts, auth-context.tsx, types.ts, utils.ts
│       └── hooks/       # use-toast.ts
└── backend/           # Express + TypeScript API
    └── src/
        ├── db/          # pool.ts, init.ts
        ├── middleware/  # auth.ts (requireAuth)
        └── routes/      # auth.ts, quizzes.ts
```

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- PostgreSQL ≥ 14 (running locally or in Docker)

---

### 1. Clone & install

```bash
git clone https://github.com/<your-username>/quizo.git
cd quizo

# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

---

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=quizo
DB_USER=postgres
DB_PASSWORD=your_password_here

SESSION_SECRET=change_me_in_production
PORT=4000

DEMO_USERNAME=teacher
DEMO_PASSWORD=quizo123
```

---

### 3. Create the database and seed data

```bash
# Create the DB in psql first
psql -U postgres -c "CREATE DATABASE quizo;"

# Run the init script
cd backend
npm run db:init
```

This creates the `users` and `quizzes` tables and inserts:
- Demo teacher: `teacher` / `quizo123`
- 3 sample quizzes

---

### 4. Start the backend

```bash
cd backend
npm run dev
# Listening at http://localhost:4000
```

---

### 5. Start the frontend

```bash
cd frontend
npm run dev
# Listening at http://localhost:5173
```

The Vite dev server proxies `/api` requests to the backend automatically.

Open **http://localhost:5173** and log in with:
- Username: `teacher`
- Password: `quizo123`

---

## Docker Compose (optional)

```bash
# From the project root
docker-compose up --build
```

Services:
- `db` — PostgreSQL on port 5432
- `backend` — API on port 4000
- `frontend` — Vite preview on port 5173

---

## API Documentation

Base URL: `http://localhost:4000/api`

All quiz endpoints require an active session (login first).

---

### Authentication

#### `POST /api/login`

Sign in with teacher credentials.

**Request body:**
```json
{ "username": "teacher", "password": "quizo123" }
```

**Success `200`:**
```json
{ "message": "Login successful.", "username": "teacher" }
```

**Error `401`:**
```json
{ "error": "Invalid credentials." }
```

---

#### `POST /api/logout`

Destroys the current session.

**Success `200`:**
```json
{ "message": "Logged out successfully." }
```

---

#### `GET /api/me`

Returns the current logged-in teacher.

**Success `200`:**
```json
{ "id": 1, "username": "teacher" }
```

**Unauthenticated `401`:**
```json
{ "error": "Not authenticated." }
```

---

### Quiz Management

All endpoints below require authentication.

---

#### `GET /api/quizzes`

Returns all quizzes belonging to the logged-in teacher, newest first.

**Success `200`:**
```json
[
  {
    "id": 1,
    "title": "Introduction to Algebra",
    "description": "Covers basic algebraic expressions.",
    "teacher_id": 1,
    "created_at": "2024-06-01T10:00:00.000Z",
    "updated_at": "2024-06-01T10:00:00.000Z"
  }
]
```

---

#### `GET /api/quizzes/:id`

Returns a single quiz by ID (must belong to the logged-in teacher).

**Success `200`:** Single quiz object (same shape as above).

**Not found `404`:**
```json
{ "error": "Quiz not found." }
```

---

#### `POST /api/quizzes`

Creates a new quiz.

**Request body:**
```json
{ "title": "World Geography", "description": "Countries, capitals and flags." }
```

**Success `201`:** Created quiz object.

**Validation error `400`:**
```json
{ "error": "Title and description are required." }
```

---

#### `PUT /api/quizzes/:id`

Updates title and/or description of an existing quiz.

**Request body** (at least one field required):
```json
{ "title": "Updated Title", "description": "Updated description." }
```

**Success `200`:** Updated quiz object.

---

#### `DELETE /api/quizzes/:id`

Deletes a quiz.

**Success `200`:**
```json
{ "message": "Quiz deleted successfully.", "id": 1 }
```

---

## Deployment

| Service    | Platform                |
|------------|-------------------------|
| Frontend   | Vercel / Netlify        |
| Backend    | Render / Railway / Heroku |
| Database   | Supabase / Neon / RDS   |

**Environment variables to set in production:**
- `NODE_ENV=production`
- `SESSION_SECRET=<strong-random-string>`
- `FRONTEND_URL=https://your-frontend.vercel.app`
- `DB_*` variables pointing to your hosted database

---

## Evaluation Checklist

- [x] Login with static credentials (session-based, no JWT)
- [x] Dashboard shows all quizzes with title, description, date
- [x] Create quiz — form with validation
- [x] Edit quiz — pre-populated form
- [x] Delete quiz — confirmation dialog
- [x] ShadCN UI components throughout
- [x] Responsive design (mobile + desktop)
- [x] RESTful API following CRUD conventions
- [x] PostgreSQL schema with `users` and `quizzes` tables
- [x] Clean, modular, well-commented code
- [x] API documentation (this README)
- [x] Docker Compose support (good-to-have ✓)
