const express = require('express');
const { login, me, register } = require('../controllers/auth.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/login', login);
router.get('/me', authMiddleware, me);
router.post('/register', authMiddleware, roleMiddleware('admin'), register);

module.exports = router;
