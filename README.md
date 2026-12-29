# TaskFlow — Full-Stack Task Management Application

TaskFlow is a production-structured MERN (MongoDB, Express.js, React, Node.js) task management application built with secure JWT authentication, strict per-user resource isolation, server-side search/filtering/sorting/pagination, and MongoDB aggregation analytics.

---

## 1. Project Overview

TaskFlow enables authenticated users to create, organize, filter, search, update, and delete personal tasks while viewing live status breakdowns (`Pending`, `In Progress`, `Completed`) computed directly in MongoDB.

The codebase separates concerns cleanly across validation, authentication middleware, controllers, Mongoose models, centralized error handling, and a modular React + Vite frontend.

---

## 2. Features

- **User Authentication:** Secure registration and login with `bcryptjs` password hashing (12 salt rounds) and signed JWT session tokens.
- **Route & Resource Protection:** Every task endpoint requires a valid JWT and verifies resource ownership (`403 Forbidden` on cross-user access attempts).
- **Task CRUD:** Create, read (single & list), update, and delete tasks with confirmation prompts.
- **Server-Side Queries:** Case-insensitive title search (regex-escaped), status filter, priority filter, combined filters, due-date/creation-date sorting (`asc`/`desc`), and bounded pagination.
- **Aggregation Dashboard:** Live task counts (`Total`, `Pending`, `In Progress`, `Completed`) powered by a MongoDB aggregation pipeline (`GET /api/tasks/summary`).
- **Security Hardening:** Helmet HTTP headers, origin-restricted CORS, authentication rate limiting, `10kb` payload caps, mass-assignment prevention, and NoSQL operator injection sanitization.
- **Responsive UI:** Clean productivity interface built with React Router, Context API, Axios interceptors, loading spinners, empty states, and mobile-first responsive CSS.

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, React Router DOM 7, Axios, Context API, Tailwind CSS 4 |
| **Backend** | Node.js, Express.js 4, Mongoose 9, `jsonwebtoken`, `bcryptjs`, `express-validator`, `helmet`, `cors`, `express-rate-limit` |
| **Database** | MongoDB Atlas (Aggregation Pipeline + Compound Indexes) |
| **Testing** | Jest, Supertest (in-memory Mongoose harness by default, or live DB via `MONGO_TEST_URI`) |

---

## 4. Architecture & Folder Structure

```text
Tracker App/
├── backend/
│   ├── config/
│   │   └── db.js                  # Fail-fast MongoDB Atlas connection
│   ├── controllers/
│   │   ├── authController.js      # registerUser, loginUser, getMe
│   │   └── taskController.js      # Task CRUD, queries, and aggregation summary
│   ├── middleware/
│   │   ├── authMiddleware.js      # Bearer JWT verification & req.user attachment
│   │   ├── errorMiddleware.js     # Centralized safe error mapping
│   │   ├── notFoundMiddleware.js  # JSON 404 handler
│   │   └── validateRequest.js     # express-validator error formatter
│   ├── models/
│   │   ├── User.js                # User schema + bcrypt pre-save hook
│   │   └── Task.js                # Task schema + ESR compound indexes
│   ├── routes/
│   │   ├── authRoutes.js          # /api/auth routes + rate limiting
│   │   └── taskRoutes.js          # Protected /api/tasks routes
│   ├── tests/
│   │   ├── setup.js               # In-memory MongoDB test harness
│   │   ├── auth.test.js           # Auth & JWT integration tests
│   │   └── tasks.test.js          # Task CRUD, ownership, query, aggregation tests
│   ├── utils/
│   │   ├── asyncHandler.js        # Async error wrapper
│   │   └── generateToken.js       # JWT signing helper
│   ├── validators/
│   │   ├── authValidator.js       # Registration & login rules
│   │   └── taskValidator.js       # Task params, body, and query rules
│   ├── .env.example
│   ├── .gitignore
│   ├── jest.config.js
│   ├── package.json
│   └── server.js                  # Express app setup & middleware pipeline
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ErrorMessage.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskDetailModal.jsx
│   │   │   ├── TaskFilters.jsx
│   │   │   └── TaskForm.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── NotFound.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Register.jsx
│   │   │   └── TaskDetails.jsx
│   │   ├── routes/
│   │   │   └── AppRoutes.jsx
│   │   ├── services/
│   │   │   ├── api.js             # Axios instance + JWT & 401 interceptors
│   │   │   ├── authService.js
│   │   │   └── taskService.js
│   │   ├── utils/
│   │   │   └── formatDate.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 5. MongoDB Atlas Setup

1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with **Read and write to any database** permissions and store the username/password securely.
3. Under **Network Access**, add your development IP address (or temporary allowlist entry during evaluation).
4. Under **Database -> Connect -> Drivers**, copy the SRV connection string (`mongodb+srv://<username>:<password>@<cluster>.mongodb.net/taskflow?retryWrites=true&w=majority`).

---

## 6. Backend Installation

```bash
cd backend
npm install
```

---

## 7. Frontend Installation

```bash
cd frontend
npm install
```

---

## 8. Environment Variable Configuration

Create `.env` files from the provided `.env.example` templates. **Never commit `.env` files.**

### Backend (`backend/.env`)

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

Generate a strong `JWT_SECRET` using Node:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 9. Running Instructions

Open two terminals:

**Terminal 1 — Backend API (`http://localhost:5000`):**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend Vite Dev Server (`http://localhost:5173`):**

```bash
cd frontend
npm run dev
```

Verify API readiness at `GET http://localhost:5000/api/health`.

---

## 10. API Endpoint Documentation

All responses follow a consistent JSON envelope:

- **Success:** `{ "success": true, "message": "...", "data": { ... } }`
- **Error:** `{ "success": false, "message": "...", "errors": [] }`

### Authentication

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new account (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Authenticate credentials and receive a JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Return the currently authenticated user's profile |

### Tasks (All Protected via Bearer JWT)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks` | List current user's tasks (`search`, `status`, `priority`, `sortBy`, `order`, `page`, `limit`) |
| `GET` | `/api/tasks/summary` | Aggregate task counts by status for the current user |
| `GET` | `/api/tasks/:id` | Retrieve a single task owned by the current user |
| `POST` | `/api/tasks` | Create a new task assigned to `req.user._id` |
| `PUT` | `/api/tasks/:id` | Update permitted fields of an owned task |
| `DELETE` | `/api/tasks/:id` | Delete an owned task |

---

## 11. Database Schema

### User (`users`)

- `name`: `String`, required, trimmed, 2–50 chars
- `email`: `String`, required, unique, trimmed, lowercase, max 254 chars, email regex
- `password`: `String`, required, 8–128 chars (enforced pre-hash), `select: false`, hashed via `bcryptjs`
- `createdAt`, `updatedAt`: Mongoose `timestamps: true`

### Task (`tasks`)

- `user`: `ObjectId` ref `User`, required
- `title`: `String`, required, trimmed, 2–120 chars
- `description`: `String`, trimmed, max 1000 chars, default `""`
- `status`: `String`, enum `['Pending', 'In Progress', 'Completed']`, default `'Pending'`
- `priority`: `String`, enum `['Low', 'Medium', 'High']`, default `'Medium'`
- `dueDate`: `Date`, default `null`
- `createdAt`, `updatedAt`: Mongoose `timestamps: true`

---

## 12. JWT Authentication Flow

1. **Register (`POST /api/auth/register`):** Input is validated and email normalized. Password is hashed in `User` `pre('save')` middleware with `bcryptjs` (`12` rounds), and `generateToken()` issues a JWT so newly registered users are signed in immediately.
2. **Login (`POST /api/auth/login`):** Controller fetches user with `.select('+password')` and verifies via `bcrypt.compare`. On match, `generateToken()` signs `{ id: user._id }` using `JWT_SECRET` and `JWT_EXPIRES_IN`.
3. **Frontend Storage & Hydration:** Frontend stores only the JWT (`taskflow_token`), never passwords. On reload, `AuthContext` calls `GET /api/auth/me` to validate the session.
4. **Protected API Calls:** Axios attaches `Authorization: Bearer <token>`. Backend `protect` middleware verifies the signature, checks expiration, loads `User` from DB, and sets `req.user`.
5. **Session Expiry:** If a protected endpoint returns `401`, Axios clears the token and emits `taskflow:unauthorized` so `AuthContext` signs the user out cleanly.

---

## 13. Security Decisions

- **Bearer Token vs. HttpOnly Cookie Trade-off:** This assessment uses `Authorization: Bearer <token>` stored in `localStorage` so the REST API works uniformly across browser clients, Postman, and automated Supertest suites across different local ports without CSRF token plumbing. The trade-off is that `localStorage` is readable by JavaScript if an XSS vulnerability exists; we mitigate this by escaping all React output, avoiding `dangerouslySetInnerHTML`, applying `helmet` headers, setting token expiration (`1d`), and verifying sessions via `/api/auth/me`. In a same-site production deployment, moving the JWT to an `HttpOnly`, `Secure`, `SameSite=Strict` cookie removes token access from JavaScript entirely.
- **Mass-Assignment Prevention:** Controllers explicitly destructure only permitted fields (`{ name, email, password }`, `{ title, description, status, priority, dueDate }`), ignoring client-supplied `user`, `_id`, or role fields.
- **NoSQL Operator & ReDoS Protection:** Keys starting with `$` or containing `.` are stripped from `req.body`, `req.query`, and `req.params`; `express-validator` enforces primitive string/enum types; and title search escapes regex metacharacters (`escapeRegex`).
- **Rate Limiting & Payload Caps:** `/api/auth/register` and `/api/auth/login` are rate-limited (`20` requests / `15` min per IP in non-test environments), and JSON body size is capped at `10kb`.
- **Zero Error Leakage:** Centralized `errorMiddleware` maps `CastError`, `ValidationError`, duplicate keys (`11000`), and JWT errors cleanly without exposing stack traces or database internals.

---

## 14. Indexing & Aggregation Decisions

- **Compound Indexes (ESR Rule — Equality, Sort, Range):**
  - `{ user: 1, status: 1, priority: 1, dueDate: 1 }`: Optimizes user-scoped filtered queries (`status`, `priority`) sorted by `dueDate`, and accelerates the `$match` + `$group` status aggregation.
  - `{ user: 1, dueDate: 1 }`: Optimizes due-date sorting across all of a user's tasks when no status/priority filter is selected.
  - **No Redundant Indexes:** A separate `{ user: 1 }` index is omitted because `user` is already the leading prefix of both compound indexes, and `User.email` relies solely on `unique: true` without duplicating `.index()`.
- **Aggregation Pipeline (`GET /api/tasks/summary`):**
  1. `$match`: Filters tasks strictly to `{ user: req.user._id }`.
  2. `$group`: Groups by `$status` and sums counts (`{ $sum: 1 }`).
  3. `$sort`: Orders status groups deterministically (`{ _id: 1 }`).
  4. `$project`: Shapes clean `{ status, count }` documents without `_id`.

---

## 15. Testing Instructions

### Automated Backend Integration Tests (Jest + Supertest)

```bash
cd backend
npm test
```

By default, `tests/setup.js` runs an in-memory Mongoose model harness so the suite executes quickly with zero external database or native binary dependencies. To run the exact same suite against a dedicated MongoDB test database, set `MONGO_TEST_URI` before running `npm test`.

Covers registration, duplicate email `409`, validation `400`, login `200`/`401`, missing/invalid/expired JWT `401`, task CRUD, mass-assignment protection, invalid ObjectId `400`, missing task `404`, cross-user ownership `403`, search/filters/combined filters/sorting/pagination, operator injection protection, and `$match/$group/$sort/$project` aggregation.

### Frontend Production Build Verification

```bash
cd frontend
npm run build
```

---

## 16. Known Limitations

- Bearer tokens stored in `localStorage` remain vulnerable to XSS compared to `HttpOnly` cookies (documented in Section 13).
- Single-tenant personal task workspace: tasks belong to one user (`user` ref) with no team sharing or role-based access control.
- Pagination renders numbered buttons directly; for hundreds of pages, adding an ellipsis window to `Pagination.jsx` is recommended.
- No password reset / email verification flow is included in this assessment scope.
