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

router.use(authMiddleware);

router.get('/', getBills);

router.get('/dashboard', getDashboardStats);

router.get('/export', exportBills);

router.get('/:id', getBill);

router.post('/', createBill);

router.put('/:id', updateBill);

router.delete('/:id', deleteBill);

router.delete('/:id/permanent', permanentDeleteBill);

module.exports = router;
