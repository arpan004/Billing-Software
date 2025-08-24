const express = require('express');
const router = express.Router();
const { loginUser, getCurrentUser, createUser } = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', loginUser);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', authMiddleware, getCurrentUser);

// @route   POST /api/auth/create-user
// @desc    Create new user (admin only)
// @access  Private
router.post('/create-user', authMiddleware, createUser);

module.exports = router;
