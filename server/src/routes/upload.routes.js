const express = require('express');
const { uploadImage } = require('../controllers/upload.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');

const router = express.Router();

router.post('/', authMiddleware, roleMiddleware('admin'), upload.single('image'), uploadImage);

module.exports = router;
