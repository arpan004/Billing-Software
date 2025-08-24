const express = require('express');
const router = express.Router();
const {
  getBills,
  getBill,
  createBill,
  updateBill,
  deleteBill,
  permanentDeleteBill,
  exportBills,
  getDashboardStats
} = require('../controllers/billController');
const authMiddleware = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(authMiddleware);

// @route   GET /api/bills
// @desc    Get all bills with pagination, search, and filters
// @access  Private
router.get('/', getBills);

// @route   GET /api/bills/dashboard
// @desc    Get dashboard statistics
// @access  Private
router.get('/dashboard', getDashboardStats);

// @route   GET /api/bills/export
// @desc    Export bills to Excel
// @access  Private
router.get('/export', exportBills);

// @route   GET /api/bills/:id
// @desc    Get single bill
// @access  Private
router.get('/:id', getBill);

// @route   POST /api/bills
// @desc    Create new bill
// @access  Private
router.post('/', createBill);

// @route   PUT /api/bills/:id
// @desc    Update bill
// @access  Private
router.put('/:id', updateBill);

// @route   DELETE /api/bills/:id
// @desc    Cancel bill and restore stock
// @access  Private
router.delete('/:id', deleteBill);

// @route   DELETE /api/bills/:id/permanent
// @desc    Permanently delete bill and restore stock
// @access  Private
router.delete('/:id/permanent', permanentDeleteBill);

module.exports = router;

module.exports = router;
