const express = require('express');
const router = express.Router();
const {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  exportCustomers,
  getAllCustomers
} = require('../controllers/customerController');
const authMiddleware = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(authMiddleware);

// @route   GET /api/customers
// @desc    Get all customers with pagination and search
// @access  Private
router.get('/', getCustomers);

// @route   GET /api/customers/all
// @desc    Get all customers without pagination (for dropdowns)
// @access  Private
router.get('/all', getAllCustomers);

// @route   GET /api/customers/export
// @desc    Export customers to Excel
// @access  Private
router.get('/export', exportCustomers);

// @route   GET /api/customers/:id
// @desc    Get single customer
// @access  Private
router.get('/:id', getCustomer);

// @route   POST /api/customers
// @desc    Create new customer
// @access  Private
router.post('/', createCustomer);

// @route   PUT /api/customers/:id
// @desc    Update customer
// @access  Private
router.put('/:id', updateCustomer);

// @route   DELETE /api/customers/:id
// @desc    Delete customer (soft delete)
// @access  Private
router.delete('/:id', deleteCustomer);

module.exports = router;
