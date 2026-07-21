# Quizzical — Online Quiz Application

A full-stack, timed online quiz platform with student and admin experiences, built to run locally
with a single command and deploy straight to Vercel.

- **Frontend:** React + Vite, React Router, Recharts, custom glassmorphism design system (dark/light mode)
- **Backend:** Node.js + Express, exposed as a single Vercel serverless function
- **Database:** MongoDB Atlas via Mongoose
- **Auth:** JWT (7-day expiry) + bcrypt password hashing
- **Deployment:** One Vercel project serves both the built React app and the API

---

## 1. Project structure

```text
online-quiz-app/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/axios.js     # Axios instance (auth header + 401 handling)
│   │   ├── components/      # Sidebar, Timer, QuizCard, Modal, etc.
│   │   ├── context/         # Auth, Theme, Toast providers
│   │   ├── pages/           # Landing, Login, Dashboard, QuizAttempt, Admin*, ...
│   │   └── styles/          # tokens.css (design system), base.css, layout.css
│   ├── index.html
│   └── vite.config.js
│
├── api/
│   ├── index.js             # Single Express app — the Vercel serverless entry point
│   └── routes/
│       ├── auth.js          # /api/register, /api/login, /api/profile
│       ├── quiz.js          # /api/quizzes, /api/quizzes/:id
│       ├── results.js       # /api/submit, /api/results, /api/results/:id
│       ├── leaderboard.js   # /api/leaderboard
│       └── admin.js         # /api/admin/** (quizzes, questions, users, attempts, stats)
│
├── models/                  # Mongoose schemas: User, Quiz, Question, Result
├── middleware/auth.js        # verifyToken / requireAdmin
├── lib/mongodb.js            # Cached Mongoose connection (serverless-safe)
├── scripts/seed.js           # Creates an admin account + sample quiz
├── local-server.js           # Thin wrapper so `api/index.js` can run with plain Node locally
├── vercel.json
├── package.json               # Root scripts + backend dependencies
└── .env.example
```

> **Note on structure:** the brief's suggested flat files (`api/auth.js`, `api/quiz.js`, ...) are
> implemented here as `api/routes/*.js`, all mounted onto **one** Express app in `api/index.js`.
> That app is exported directly as the Vercel serverless function (Express apps are valid Node
> request handlers), so every `/api/*` request is handled by a single warm function instead of a
> dozen small ones — fewer cold starts, one shared DB connection, one place for CORS/auth
> middleware.

---

## 2. Prerequisites

- Node.js 18+
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster (or any MongoDB URI)
- A [Vercel](https://vercel.com) account (for deployment only)

---

## 3. Local setup

```bash
# 1. Install dependencies for both the API and the client
npm run install:all

# 2. Configure environment variables
cp .env.example .env
# then edit .env and set MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD

# 3. (optional but recommended) seed an admin account + sample quiz
npm run seed

# 4. Run the app
npm run dev
```

`npm run dev` starts two processes together:

- the Express API on **http://localhost:5000** (via `local-server.js`, auto-reloading with nodemon)
- the Vite dev server on **http://localhost:5173**, which proxies `/api/*` to port 5000

Open **http://localhost:5173** in your browser.

### Default admin login (after `npm run seed`)

- Email: whatever you set as `ADMIN_EMAIL` in `.env`
- Password: whatever you set as `ADMIN_PASSWORD` in `.env`

You can also just register normally through the UI — **the first account registered with the
email matching `ADMIN_EMAIL` is automatically promoted to admin.** Every other registration
becomes a student.

---

## 4. Environment variables

| Variable          | Description                                                              |
|--------------------|---------------------------------------------------------------------------|
| `MONGODB_URI`      | MongoDB Atlas (or any MongoDB) connection string                         |
| `JWT_SECRET`       | Long random string used to sign JWTs                                     |
| `JWT_EXPIRES_IN`   | Token lifetime, e.g. `7d`                                                 |
| `ADMIN_EMAIL`      | Email that is auto-promoted to `admin` on registration                   |
| `ADMIN_PASSWORD`   | Used only by `npm run seed` to create the admin account                  |
| `CLIENT_ORIGIN`    | Allowed CORS origin for local dev when frontend/backend are separate     |

See `.env.example` for a ready-to-copy template.

---

## 5. Deploying to Vercel

1. Push this repository to GitHub (or GitLab/Bitbucket).
2. In Vercel, **Add New Project** → import the repo. Leave the framework preset as **Other** —
   `vercel.json` already defines the build:
   - `buildCommand`: `npm run build` (installs and builds `client/` into `client/dist`)
   - `outputDirectory`: `client/dist`
   - all `/api/**` requests are routed to the Express app in `api/index.js`
   - every other route falls back to `index.html` so React Router can handle client-side routes
3. Add the environment variables from step 4 above in **Project Settings → Environment
   Variables** (at minimum `MONGODB_URI` and `JWT_SECRET`).
4. Deploy. No further configuration is needed — the same `api/index.js` Express app that runs
   locally via `local-server.js` is what Vercel invokes as a serverless function.
5. Make sure your MongoDB Atlas cluster's **Network Access** allows connections from anywhere
   (`0.0.0.0/0`), since Vercel functions run from a range of IPs.

---

## 6. Feature overview

### Student
- Register / log in (JWT), persistent session, profile page with activity stats
- Browse published quizzes by category, with search
- Take a quiz with a countdown timer, next/previous navigation, a jump-to-question strip, and
  auto-submit when time runs out
- Instant score on submit, with a full correct/incorrect answer review
- Result history and a global leaderboard (best % per student, ranked)
- Light/dark mode toggle, fully responsive layout with a collapsible mobile sidebar

### Admin
- Everything a student can do, plus a dedicated `/app/admin` area:
  - **Overview:** total students, quizzes, questions, attempts, average score, a bar chart of
    quizzes per category, and a line chart of attempts over the last 14 days
  - **Quizzes:** create, edit, publish/unpublish, delete
  - **Questions:** per-quiz question bank — add, edit, delete (auto-recalculates quiz total marks)
  - **Users:** promote/demote admins, delete accounts
  - **Attempts:** every submission across every quiz, with score and timing

### Security
- Passwords hashed with bcrypt (never stored or returned in plaintext)
- JWT-protected routes via `middleware/auth.js`; admin-only routes additionally check `role`
- Correct answers are **never sent to the client** while a quiz is in progress — only after
  submission, scoped to that student's own result
- Mongoose schemas validate required fields and enums (e.g. `correctAnswer` must be A–D)
- CORS restricted to expected methods/headers; all secrets read from environment variables

---

## 7. Troubleshooting

- **"Database connection failed" on every request:** `MONGODB_URI` isn't set or your Atlas
  cluster's IP allowlist doesn't include your current IP (or `0.0.0.0/0` for Vercel).
- **Login works but admin pages 403:** your account's `role` is `student`. Either register with
  the exact email in `ADMIN_EMAIL`, or run `npm run seed`, or have an existing admin promote you
  from **Admin → Users**.
- **Styles look unstyled after `vercel dev`/deploy:** confirm `outputDirectory` in `vercel.json`
  matches your build output (`client/dist`) and that the build command ran (`npm run build`).
#   o n l i n e _ q u i z  
 