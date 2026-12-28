/**
 * Centralized Express error handler.
 * Maps known operational/database errors to safe HTTP status codes
 * and prevents internal errors or stack traces from leaking to clients.
 */
const errorMiddleware = (err, req, res, _next) => {
  let statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message || 'Internal server error';
  let errors = Array.isArray(err.errors) ? err.errors : [];

  // Malformed JSON payload from express.json()
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    statusCode = 400;
    message = 'Invalid JSON request body';
    errors = [];
  }

  // Invalid MongoDB ObjectId cast
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path || 'resource'} ID format`;
    errors = [];
  }

  // JWT fallback errors if thrown outside authMiddleware
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Not authorized, invalid token';
    errors = [];
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Session expired, please log in again';
    errors = [];
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((val) => ({
      field: val.path,
      message: val.message,
    }));
  }

  // MongoDB duplicate key error (e.g. concurrent registration race condition)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = err.keyValue ? Object.keys(err.keyValue) : [];
    if (duplicateFields.includes('email')) {
      message = 'An account with this email already exists';
    } else {
      message = 'Duplicate resource value';
    }
    errors = [];
  }

  if (statusCode >= 500) {
    console.error('Unhandled server error:', err.message);
    message = 'Internal server error';
    errors = [];
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

module.exports = errorMiddleware;
