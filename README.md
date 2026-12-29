# TaskFlow – Full-Stack Task Management Application

TaskFlow is a full-stack MERN task management application that allows users to securely manage their personal tasks. It includes JWT authentication, task CRUD operations, server-side search, filtering, sorting, pagination, and dashboard analytics using MongoDB aggregation.

## 1. Features

- User registration and login with JWT authentication.
- Password hashing using bcryptjs.
- Protected API routes.
- User-specific task management.
- Create, view, update, and delete tasks.
- Search tasks by title.
- Filter tasks by status and priority.
- Sort tasks by due date.
- Server-side pagination.
- Dashboard summary with task counts.
- MongoDB compound indexes for query performance.
- Input validation and centralized error handling.
- Responsive React interface.

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router, Axios, Context API, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Validation | express-validator |
| Security | Helmet, CORS, express-rate-limit |
| Testing | Jest, Supertest |

## 3. Project Structure

```text
Tracker App/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── utils/
│   ├── validators/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## 4. MongoDB Atlas Setup

1. Create a MongoDB Atlas account.
2. Create a free M0 cluster.
3. Create a database user with read and write permissions.
4. Configure Network Access.
5. Copy the MongoDB connection string from Connect → Drivers.
6. Add the connection string to the backend environment file.

## 5. Installation

### Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd "Tracker App"
```

### Backend installation

```bash
cd backend
npm install
```

### Frontend installation

Open another terminal:

```bash
cd frontend
npm install
```

## 6. Environment Configuration

Create `.env` files inside both `backend/` and `frontend/` using their `.env.example` templates as references.

### Backend – `backend/.env`

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

### Frontend – `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

**Important:** Never commit real `.env` files or credentials to GitHub. Commit `.env.example` files with placeholder values.

## 7. Run the Application

### Start the backend

```bash
cd backend
npm run dev
```

Backend URL: `http://localhost:5000`

### Start the frontend

```bash
cd frontend
npm run dev
```

Frontend URL: `http://localhost:5173`

API health check:

```http
GET http://localhost:5000/api/health
```

## 8. API Documentation

**Base URL:** `http://localhost:5000`

Root status (`GET /`) and health check (`GET /api/health`) are public; all task endpoints require JWT authentication.

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Get logged-in user details |

### Task APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Get all user tasks |
| GET | `/api/tasks/summary` | Get task counts by status |
| GET | `/api/tasks/:id` | Get a single task |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

### JWT Authentication

For protected endpoints, add the following header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 9. Task Query Parameters

The task listing API supports server-side querying.

| Functionality | Example |
|---|---|
| Search by title | `/api/tasks?search=React` |
| Filter by status | `/api/tasks?status=Pending` |
| Filter by priority | `/api/tasks?priority=High` |
| Sort by due date | `/api/tasks?sortBy=dueDate&order=asc` |
| Pagination | `/api/tasks?page=1&limit=10` |
| Combined filters | `/api/tasks?search=React&status=Pending&priority=High&page=1&limit=10` |

All these requests use the GET method.

## 10. Database Schema

### Users Collection

- name
- email
- password (hashed)
- createdAt
- updatedAt

### Tasks Collection

- user – reference to the owning user
- title
- description
- status – Pending, In Progress, Completed
- priority – Low, Medium, High
- dueDate
- createdAt
- updatedAt

Each task is associated with its owner through the `user` ObjectId reference.

## 11. Indexing

Compound indexes are used to improve task query performance.

```js
taskSchema.index({
  user: 1,
  status: 1,
  priority: 1,
  dueDate: 1
});

taskSchema.index({
  user: 1,
  dueDate: 1
});
```

These indexes support user-specific filtering and due-date sorting.

## 12. Aggregation

The dashboard uses MongoDB aggregation to calculate the number of tasks in each status.

Endpoint:

```http
GET /api/tasks/summary
```

Aggregation pipeline:

```js
[
  {
    $match: {
      user: req.user._id
    }
  },
  {
    $group: {
      _id: "$status",
      count: {
        $sum: 1
      }
    }
  },
  {
    $sort: {
      _id: 1
    }
  },
  {
    $project: {
      _id: 0,
      status: "$_id",
      count: 1
    }
  }
]
```

The dashboard displays total tasks and counts for Pending, In Progress, and Completed tasks.

## 13. Security

- Passwords are hashed using bcryptjs.
- JWT authentication protects task APIs.
- Users can access only their own tasks.
- Input validation is applied to incoming requests.
- Only permitted task fields can be updated.
- Helmet provides HTTP security headers.
- CORS restricts frontend origins.
- Rate limiting protects authentication endpoints.
- Centralized error handling provides consistent API responses.

## 14. Testing

### Backend tests

```bash
cd backend
npm test
```

Jest and Supertest are used for backend API integration testing.

### Frontend production build

```bash
cd frontend
npm run build
```

## 15. Known Limitations

- No password reset or email verification functionality.
- No team collaboration features.
- JWT stored in localStorage has XSS-related security trade-offs.
- The application is designed for individual task management.

## 16. Future Improvements

- Password reset and email verification.
- Team task management.
- Task reminders and notifications.
- Improved dashboard analytics.
- Deployment to cloud hosting.

---

**TaskFlow – A Full-Stack Task Management Application built with the MERN stack.**