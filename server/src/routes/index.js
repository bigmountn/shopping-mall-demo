const express = require('express');

const router = express.Router();
const cartRoutes = require('./cart');
const orderRoutes = require('./orders');
const productRoutes = require('./products');
const userRoutes = require('./users');

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

router.use('/carts', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/products', productRoutes);
router.use('/users', userRoutes);

module.exports = router;
