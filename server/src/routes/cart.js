const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getMyCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require('../controllers/cart');

const router = express.Router();

router.use(authMiddleware);

router.get('/me', getMyCart);
router.post('/', addCartItem);
router.put('/items/:itemId', updateCartItem);
router.delete('/items/:itemId', removeCartItem);
router.delete('/', clearCart);

module.exports = router;
