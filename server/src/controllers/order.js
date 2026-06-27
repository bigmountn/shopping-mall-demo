const Cart = require('../models/Cart');
const Order = require('../models/Order');

const handleError = (res, error) => {
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((err) => err.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: '중복된 주문 번호입니다.' });
  }

  if (error.name === 'CastError') {
    return res.status(404).json({ message: '리소스를 찾을 수 없습니다.' });
  }

  console.error(error);
  return res.status(500).json({ message: 'Internal server error' });
};

const populateOrder = (query) =>
  query.populate({
    path: 'items.product',
    select: 'sku name price category image',
  });

const populateAdminOrder = (query) =>
  populateOrder(
    query.populate({
      path: 'user',
      select: 'name email',
    }),
  );

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');

  return `ORD-${datePart}-${randomPart}`;
};

const createOrder = async (req, res) => {
  try {
    const { shippingAddress, impUid, merchantUid, paymentMethod } = req.body;

    if (!shippingAddress?.trim()) {
      return res.status(400).json({ message: '배송지 주소를 입력해 주세요.' });
    }

    if (!impUid?.trim()) {
      return res.status(400).json({ message: '결제 정보가 없습니다. 결제를 먼저 완료해 주세요.' });
    }

    const cart = await Cart.findOne({ user: req.user.id }).populate({
      path: 'items.product',
      select: 'sku name price image',
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: '장바구니에 담긴 상품이 없습니다.' });
    }

    const orderItems = [];
    let subtotal = 0;
    let totalQuantity = 0;

    for (const item of cart.items) {
      if (!item.product) {
        return res.status(400).json({ message: '장바구니에 존재하지 않는 상품이 있습니다.' });
      }

      const lineTotal = item.product.price * item.quantity;

      orderItems.push({
        product: item.product._id,
        sku: item.product.sku,
        name: item.product.name,
        price: item.product.price,
        image: item.product.image,
        quantity: item.quantity,
        lineTotal,
      });

      subtotal += lineTotal;
      totalQuantity += item.quantity;
    }

    const shippingFee = subtotal >= 30000 ? 0 : 3000;
    const totalAmount = subtotal + shippingFee;

    const order = await Order.create({
      user: req.user.id,
      orderNumber: generateOrderNumber(),
      items: orderItems,
      totalAmount,
      totalQuantity,
      shippingAddress: shippingAddress.trim(),
      impUid: impUid.trim(),
      merchantUid: merchantUid?.trim(),
      paymentMethod: paymentMethod?.trim(),
      status: 'paid',
      fulfillmentStatus: 'confirmed',
    });

    cart.items = [];
    await cart.save();

    const populatedOrder = await populateOrder(Order.findById(order._id));

    res.status(201).json({
      message: '주문이 완료되었습니다.',
      order: populatedOrder,
    });
  } catch (error) {
    handleError(res, error);
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await populateOrder(
      Order.find({ user: req.user.id }).sort({ createdAt: -1 }),
    );

    res.json({ orders });
  } catch (error) {
    handleError(res, error);
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await populateAdminOrder(Order.find().sort({ createdAt: -1 }));

    res.json({ orders, total: orders.length });
  } catch (error) {
    handleError(res, error);
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await populateOrder(Order.findById(req.params.id));

    if (!order) {
      return res.status(404).json({ message: '주문을 찾을 수 없습니다.' });
    }

    const isOwner = order.user.toString() === req.user.id;
    const isAdmin = req.user.user_type === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: '주문 조회 권한이 없습니다.' });
    }

    res.json(order);
  } catch (error) {
    handleError(res, error);
  }
};

const VALID_FULFILLMENT_STATUSES = [
  'confirmed',
  'preparing',
  'shipping_started',
  'shipping',
  'delivered',
  'cancelled',
];

const updateOrderFulfillmentStatus = async (req, res) => {
  try {
    const { fulfillmentStatus } = req.body;

    if (!VALID_FULFILLMENT_STATUSES.includes(fulfillmentStatus)) {
      return res.status(400).json({ message: '유효하지 않은 주문 상태입니다.' });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: '주문을 찾을 수 없습니다.' });
    }

    order.fulfillmentStatus = fulfillmentStatus;

    if (fulfillmentStatus === 'cancelled') {
      order.status = 'cancelled';
    }

    await order.save();

    const populatedOrder = await populateAdminOrder(Order.findById(order._id));

    res.json({
      message: '주문 상태가 변경되었습니다.',
      order: populatedOrder,
    });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderFulfillmentStatus,
};
