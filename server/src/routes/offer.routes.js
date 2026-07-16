const express = require('express');
const {
  getOffers,
  createOffer,
  updateOffer,
  deleteOffer,
} = require('../controllers/offer.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');

const router = express.Router();

router.get('/', getOffers);
router.post('/', authMiddleware, roleMiddleware('admin'), upload.single('image'), createOffer);
router.put('/:id', authMiddleware, roleMiddleware('admin'), upload.single('image'), updateOffer);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteOffer);

module.exports = router;
