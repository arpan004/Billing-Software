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

router.use(authMiddleware);

router.get('/', getCustomers);

router.get('/all', getAllCustomers);

router.get('/export', exportCustomers);

router.get('/:id', getCustomer);

router.post('/', createCustomer);

router.put('/:id', updateCustomer);

router.delete('/:id', deleteCustomer);

module.exports = router;
