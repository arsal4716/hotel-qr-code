const express = require('express');
const {
  getTables,
  getTableByNumber,
  createTable,
  updateTable,
  deleteTable,
  getTableQrCode,
} = require('../controllers/table.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', getTables);
router.get('/number/:tableNumber', getTableByNumber);
router.post('/', authMiddleware, roleMiddleware('admin'), createTable);
router.put('/:id', authMiddleware, roleMiddleware('admin'), updateTable);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteTable);
router.get('/:id/qrcode', authMiddleware, roleMiddleware('admin'), getTableQrCode);

module.exports = router;
