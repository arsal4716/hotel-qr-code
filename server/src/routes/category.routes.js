const express = require('express');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/category.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');

const router = express.Router();

router.get('/', getCategories);
router.post('/', authMiddleware, roleMiddleware('admin'), upload.single('image'), createCategory);
router.put('/:id', authMiddleware, roleMiddleware('admin'), upload.single('image'), updateCategory);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteCategory);

module.exports = router;
