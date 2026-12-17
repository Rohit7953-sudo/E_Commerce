const express = require('express');
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, createOrder);
router.get('/my-orders', authenticate, getMyOrders);
router.get('/', authenticate, authorizeAdmin, getAllOrders);
router.patch('/:id/status', authenticate, authorizeAdmin, updateOrderStatus);

module.exports = router;
