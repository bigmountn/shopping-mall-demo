const Product = require('../models/Product');

const handleError = (res, error) => {
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((err) => err.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  if (error.code === 11000) {
    const duplicateField = Object.keys(error.keyPattern || {})[0];

    if (duplicateField === 'sku') {
      return res.status(409).json({ message: '이미 사용 중인 SKU입니다.' });
    }

    return res.status(409).json({ message: '중복된 값이 있습니다.' });
  }

  if (error.name === 'CastError') {
    return res.status(404).json({ message: 'Product not found' });
  }

  console.error(error);
  return res.status(500).json({ message: 'Internal server error' });
};

const getProducts = async (req, res) => {
  try {
    const fetchAll = req.query.all === 'true';

    if (fetchAll) {
      const products = await Product.find().sort({ createdAt: -1 });
      const total = products.length;

      return res.json({
        products,
        pagination: {
          page: 1,
          limit: total,
          total,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Number.parseInt(req.query.limit, 10) || 2);
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
      Product.countDocuments(),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.json({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    handleError(res, error);
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    handleError(res, error);
  }
};

const createProduct = async (req, res) => {
  try {
    const { sku, name, price, category, image, description } = req.body;

    if (!sku?.trim() || !name?.trim() || !category?.trim() || !image?.trim()) {
      return res.status(400).json({ message: 'SKU, 상품 이름, 카테고리, 이미지는 필수입니다.' });
    }

    if (price === undefined || price === null || price === '') {
      return res.status(400).json({ message: '상품 가격을 입력해 주세요.' });
    }

    const parsedPrice = Number(price);

    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ message: '상품 가격은 0 이상의 숫자여야 합니다.' });
    }

    const product = await Product.create({
      sku: sku.trim(),
      name: name.trim(),
      price: parsedPrice,
      category: category.trim(),
      image: image.trim(),
      description: description?.trim() || undefined,
    });

    res.status(201).json({
      message: '상품이 등록되었습니다.',
      product,
    });
  } catch (error) {
    handleError(res, error);
  }
};

const updateProduct = async (req, res) => {
  try {
    const allowedFields = ['sku', 'name', 'price', 'category', 'image', 'description'];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    handleError(res, error);
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
