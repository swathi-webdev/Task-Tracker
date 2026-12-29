const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const notFoundMiddleware = require('./middleware/notFoundMiddleware');
const errorMiddleware = require('./middleware/errorMiddleware');

// Load environment variables from backend/.env into process.env
dotenv.config();

const app = express();

// Recursively strip keys starting with '$' or containing '.' to prevent MongoDB operator injection
const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== 'object') {
    return;
  }

  if (Array.isArray(obj)) {
    obj.forEach(sanitizeObject);
    return;
  }

  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete obj[key];
    } else {
      sanitizeObject(obj[key]);
    }
  }
};

// Set security-related HTTP headers
app.use(helmet());

// Restrict cross-origin requests to the configured frontend origin
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Parse incoming JSON and URL-encoded payloads with strict size limits
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

// Sanitize request payloads against MongoDB operator injection
app.use((req, _res, next) => {
  sanitizeObject(req.body);
  sanitizeObject(req.query);
  sanitizeObject(req.params);
  next();
});

// Root API info endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TaskFlow API is running',
    data: {
      health: '/api/health',
      auth: '/api/auth',
      tasks: '/api/tasks',
    },
  });
});

// Health check endpoint to verify server and database readiness
app.get('/api/health', (req, res) => {
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.status(200).json({
    success: true,
    message: 'TaskFlow API is running',
    data: {
      status: 'ok',
      database: dbStates[mongoose.connection.readyState] || 'unknown',
    },
  });
});

// Feature routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// 404 and centralized error handling middleware (must come after all routes)
app.use(notFoundMiddleware);
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your_long_random_secret') {
      throw new Error(
        'JWT_SECRET is not configured. Copy backend/.env.example to backend/.env and set a strong secret.'
      );
    }

    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

// Only bind the HTTP port when executed directly (allows importing `app` in tests)
if (require.main === module) {
  startServer();
}

module.exports = app;
