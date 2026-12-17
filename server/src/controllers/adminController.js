const User = require('../models/User');

async function getCustomers(req, res) {
  try {
    const customers = await User.find({ role: 'customer' })
      .select('name email createdAt')
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: customers.length,
      customers,
    });
  } catch (error) {
    console.error('Unable to retrieve customers:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve customers',
    });
  }
}

module.exports = { getCustomers };
