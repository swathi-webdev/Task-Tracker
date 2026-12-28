const express = require('express');
const { rateLimit } = require('express-rate-limit');
const {
  registerUser,
  loginUser,
  getMe,
} = require('../controllers/authController');
const {
  registerValidator,
  loginValidator,
} = require('../validators/authValidator');
const validateRequest = require('../middleware/validateRequest');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 1000 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later',
    errors: [],
  },
});

router.post('/register', authLimiter, registerValidator, validateRequest, registerUser);
router.post('/login', authLimiter, loginValidator, validateRequest, loginUser);
router.get('/me', protect, getMe);

module.exports = router;
