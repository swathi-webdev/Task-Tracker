const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT containing only the user's ID.
 * Fails explicitly if JWT_SECRET is missing or left as the example placeholder.
 */
const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret === 'your_long_random_secret') {
    throw new Error('JWT_SECRET is not configured properly');
  }

  return jwt.sign({ id: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
};

module.exports = generateToken;
