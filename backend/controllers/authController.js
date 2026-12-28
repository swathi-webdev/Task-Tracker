const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

/**
 * Formats a user document into a safe public payload without sensitive fields.
 */
const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

/**
 * @desc    Register a new user account
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = asyncHandler(async (req, res) => {
  // Explicitly pick allowed fields to prevent mass assignment
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email }).lean();
  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email already exists',
      errors: [],
    });
  }

  const user = await User.create({
    name,
    email,
    password,
  });

  const token = generateToken(user._id.toString());

  return res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      token,
      user: formatUserResponse(user),
    },
  });
});

/**
 * @desc    Authenticate user and return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Explicitly select password hash since it has select: false on the schema
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
      errors: [],
    });
  }

  const token = generateToken(user._id.toString());

  return res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      token,
      user: formatUserResponse(user),
    },
  });
});

/**
 * @desc    Get currently authenticated user's profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'User profile retrieved successfully',
    data: {
      user: formatUserResponse(req.user),
    },
  });
});

module.exports = {
  registerUser,
  loginUser,
  getMe,
};
