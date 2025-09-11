const express = require('express');
const router = express.Router();
const { loginUser, getCurrentUser, createUser } = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

router.post('/login', loginUser);

router.get('/me', authMiddleware, getCurrentUser);

router.post('/create-user', authMiddleware, createUser);

module.exports = router;
