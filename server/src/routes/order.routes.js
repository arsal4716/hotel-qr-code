const express = require('express');
const {
  createOrder,
  getOrders,
  getActiveOrderForTable,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
} = require('../controllers/order.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/', createOrder);
router.get('/', authMiddleware, roleMiddleware('admin', 'kitchen'), getOrders);
router.get('/table/:tableNumber/active', getActiveOrderForTable);
router.get('/:id', getOrderById);
router.patch('/:id/status', authMiddleware, roleMiddleware('admin', 'kitchen'), updateOrderStatus);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteOrder);

module.exports = router;
