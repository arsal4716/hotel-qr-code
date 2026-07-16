const express = require('express');
const { getSettings, updateSettings } = require('../controllers/settings.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', getSettings);
router.put('/', authMiddleware, roleMiddleware('admin'), updateSettings);

module.exports = router;
