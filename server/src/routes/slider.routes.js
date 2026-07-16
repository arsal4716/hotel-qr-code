const express = require('express');
const {
  getSliders,
  createSlider,
  updateSlider,
  deleteSlider,
} = require('../controllers/slider.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');

const router = express.Router();

router.get('/', getSliders);
router.post('/', authMiddleware, roleMiddleware('admin'), upload.single('image'), createSlider);
router.put('/:id', authMiddleware, roleMiddleware('admin'), upload.single('image'), updateSlider);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteSlider);

module.exports = router;
