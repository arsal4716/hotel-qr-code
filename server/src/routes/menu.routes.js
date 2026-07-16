const express = require('express');
const {
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} = require('../controllers/menu.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');

const router = express.Router();

router.get('/', getMenuItems);
router.get('/:id', getMenuItemById);
router.post('/', authMiddleware, roleMiddleware('admin'), upload.single('image'), createMenuItem);
router.put('/:id', authMiddleware, roleMiddleware('admin'), upload.single('image'), updateMenuItem);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteMenuItem);

module.exports = router;
