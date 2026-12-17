const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');

const orderStatuses = ['Processing', 'Shipped', 'Delivered'];

class OrderRequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function createOrder(req, res) {
  const session = await mongoose.startSession();
  let order;

  try {
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ user: req.user._id }).session(session);
      if (!cart || cart.products.length === 0) {
        throw new OrderRequestError(400, 'Your cart is empty');
      }

      const productIds = cart.products.map((item) => item.product);
      const products = await Product.find({ _id: { $in: productIds } }).session(session);
      const productsById = new Map(products.map((product) => [product._id.toString(), product]));
      const orderItems = [];
      let totalCents = 0;

      for (const cartItem of cart.products) {
        const product = productsById.get(cartItem.product.toString());
        if (!product) {
          throw new OrderRequestError(409, 'A product in your cart is no longer available');
        }
        if (product.stock < cartItem.quantity) {
          throw new OrderRequestError(409, `${product.name} does not have enough stock`);
        }

        const stockUpdate = await Product.updateOne(
          { _id: product._id, stock: { $gte: cartItem.quantity } },
          { $inc: { stock: -cartItem.quantity } },
          { session },
        );
        if (stockUpdate.matchedCount !== 1) {
          throw new OrderRequestError(409, `${product.name} does not have enough stock`);
        }

        totalCents += Math.round(product.price * 100) * cartItem.quantity;
        orderItems.push({
          product: product._id,
          name: product.name,
          price: product.price,
          quantity: cartItem.quantity,
          image: product.image,
        });
      }

      const [createdOrder] = await Order.create([{
        customer: req.user._id,
        orderItems,
        totalAmount: totalCents / 100,
        status: 'Processing',
      }], { session });

      cart.products = [];
      await cart.save({ session });
      order = createdOrder;
    });

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order,
    });
  } catch (error) {
    if (error instanceof OrderRequestError) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    console.error('Unable to place order:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to place order' });
  } finally {
    await session.endSession();
  }
}

async function getMyOrders(req, res) {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    return res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    console.error('Unable to retrieve customer orders:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to retrieve orders' });
  }
}

async function getAllOrders(req, res) {
  try {
    const orders = await Order.find()
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });
    return res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    console.error('Unable to retrieve all orders:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to retrieve orders' });
  }
}

async function updateOrderStatus(req, res) {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID' });
    }

    const { status } = req.body;
    if (!orderStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Processing, Shipped or Delivered',
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true },
    );
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    return res.json({ success: true, message: 'Order status updated', order });
  } catch (error) {
    console.error('Unable to update order status:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to update order status' });
  }
}

module.exports = { createOrder, getMyOrders, getAllOrders, updateOrderStatus };
