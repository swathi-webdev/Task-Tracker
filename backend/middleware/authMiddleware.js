const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Verifies the Bearer JWT in the Authorization header and attaches
 * the authenticated user document to req.user.
 */
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
      errors: [],
    });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
      errors: [],
    });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret || secret === 'your_long_random_secret') {
    const configError = new Error('JWT_SECRET is not configured properly');
    configError.statusCode = 500;
    throw configError;
  }

  let decoded;
  try {
    decoded = jwt.verify(token, secret);
  } catch (error) {
    const message =
      error.name === 'TokenExpiredError'
        ? 'Session expired, please log in again'
        : 'Not authorized, invalid token';

    return res.status(401).json({
      success: false,
      message,
      errors: [],
    });
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, user no longer exists',
      errors: [],
    });
  }

  req.user = user;
  return next();
});

module.exports = {
  protect,
};
