/**
 * Wraps an async Express route handler and forwards rejected promises
 * to Express's centralized error-handling middleware.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
