const express = require('express');
const { getCustomers } = require('../controllers/adminController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, authorizeAdmin);
router.get('/customers', getCustomers);

module.exports = router;
