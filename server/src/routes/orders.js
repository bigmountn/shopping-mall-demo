const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderFulfillmentStatus,
} = require('../controllers/order');

const router = express.Router();

router.use(authMiddleware);

router.post('/', createOrder);
router.get('/me', getMyOrders);
router.get('/admin', adminMiddleware, getAllOrders);
router.patch('/:id/fulfillment-status', adminMiddleware, updateOrderFulfillmentStatus);
router.get('/:id', getOrderById);

module.exports = router;
