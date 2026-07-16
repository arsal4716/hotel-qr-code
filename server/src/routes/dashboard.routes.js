const express = require('express');
const { getSummary, getAnalytics } = require('../controllers/dashboard.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/summary', authMiddleware, roleMiddleware('admin'), getSummary);
router.get('/analytics', authMiddleware, roleMiddleware('admin'), getAnalytics);

module.exports = router;
