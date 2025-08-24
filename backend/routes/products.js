const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  exportProducts,
  getCategories,
  getAllProducts
} = require('../controllers/productController');
const authMiddleware = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(authMiddleware);

// @route   GET /api/products
// @desc    Get all products with pagination, search, and filters
// @access  Private
router.get('/', getProducts);

// @route   GET /api/products/all
// @desc    Get all products without pagination (for dropdowns)
// @access  Private
router.get('/all', getAllProducts);

// @route   GET /api/products/categories
// @desc    Get all product categories
// @access  Private
router.get('/categories', getCategories);

// @route   GET /api/products/export
// @desc    Export products to Excel
// @access  Private
router.get('/export', exportProducts);

// @route   GET /api/products/:id
// @desc    Get single product
// @access  Private
router.get('/:id', getProduct);

// @route   POST /api/products
// @desc    Create new product
// @access  Private
router.post('/', createProduct);

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private
router.put('/:id', updateProduct);

// @route   DELETE /api/products/:id
// @desc    Delete product (soft delete)
// @access  Private
router.delete('/:id', deleteProduct);

module.exports = router;
