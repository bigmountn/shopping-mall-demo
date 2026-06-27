const Cart = require('../models/Cart');
const Product = require('../models/Product');

const handleError = (res, error) => {
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((err) => err.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: '장바구니가 이미 존재합니다.' });
  }

  if (error.name === 'CastError') {
    return res.status(404).json({ message: '리소스를 찾을 수 없습니다.' });
  }

  console.error(error);
  return res.status(500).json({ message: 'Internal server error' });
};

const populateCart = (query) =>
  query.populate({
    path: 'items.product',
    select: 'sku name price category image description',
  });

const findOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  return cart;
};

const getMyCart = async (req, res) => {
  try {
    const cart = await findOrCreateCart(req.user.id);
    const populatedCart = await populateCart(Cart.findById(cart._id));

    res.json(populatedCart);
  } catch (error) {
    handleError(res, error);
  }
};

const addCartItem = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({ message: '상품 ID가 필요합니다.' });
    }

    const parsedQuantity = Number(quantity);

    if (Number.isNaN(parsedQuantity) || parsedQuantity < 1) {
      return res.status(400).json({ message: '수량은 1 이상이어야 합니다.' });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    }

    const cart = await findOrCreateCart(req.user.id);
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId,
    );

    if (existingItem) {
      existingItem.quantity += parsedQuantity;
    } else {
      cart.items.push({ product: productId, quantity: parsedQuantity });
    }

    await cart.save();

    const populatedCart = await populateCart(Cart.findById(cart._id));

    res.status(201).json({
      message: '장바구니에 상품이 추가되었습니다.',
      cart: populatedCart,
    });
  } catch (error) {
    handleError(res, error);
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const parsedQuantity = Number(quantity);

    if (Number.isNaN(parsedQuantity) || parsedQuantity < 1) {
      return res.status(400).json({ message: '수량은 1 이상이어야 합니다.' });
    }

    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({ message: '장바구니를 찾을 수 없습니다.' });
    }

    const item = cart.items.id(req.params.itemId);

    if (!item) {
      return res.status(404).json({ message: '장바구니 항목을 찾을 수 없습니다.' });
    }

    item.quantity = parsedQuantity;
    await cart.save();

    const populatedCart = await populateCart(Cart.findById(cart._id));

    res.json({
      message: '장바구니 수량이 수정되었습니다.',
      cart: populatedCart,
    });
  } catch (error) {
    handleError(res, error);
  }
};

const removeCartItem = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({ message: '장바구니를 찾을 수 없습니다.' });
    }

    const item = cart.items.id(req.params.itemId);

    if (!item) {
      return res.status(404).json({ message: '장바구니 항목을 찾을 수 없습니다.' });
    }

    item.deleteOne();
    await cart.save();

    const populatedCart = await populateCart(Cart.findById(cart._id));

    res.json({
      message: '장바구니에서 상품이 삭제되었습니다.',
      cart: populatedCart,
    });
  } catch (error) {
    handleError(res, error);
  }
};

const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({ message: '장바구니를 찾을 수 없습니다.' });
    }

    cart.items = [];
    await cart.save();

    res.json({
      message: '장바구니가 비워졌습니다.',
      cart,
    });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = {
  getMyCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
};
