const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

function formatCart(cart) {
  const items = cart.products.map((item) => ({
    product: item.product,
    quantity: item.quantity,
    lineTotal: Math.round(item.product.price * 100) * item.quantity / 100,
  }));
  const totalCents = cart.products.reduce(
    (total, item) => total + Math.round(item.product.price * 100) * item.quantity,
    0,
  );

  return {
    items,
    totalAmount: totalCents / 100,
  };
}

async function loadCart(userId) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) return null;

  await cart.populate('products.product');
  return cart;
}

function hasMissingProducts(cart) {
  return cart.products.some((item) => !item.product);
}

async function getCart(req, res) {
  try {
    const cart = await loadCart(req.user._id);
    if (!cart) {
      return res.json({
        success: true,
        cart: { items: [], totalAmount: 0 },
      });
    }

    if (hasMissingProducts(cart)) {
      return res.status(409).json({
        success: false,
        message: 'A product in your cart is no longer available. Remove it to continue.',
      });
    }

    return res.json({ success: true, cart: formatCart(cart) });
  } catch (error) {
    console.error('Unable to retrieve cart:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to retrieve cart' });
  }
}

async function addToCart(req, res) {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!mongoose.isObjectIdOrHexString(productId)) {
      return res.status(400).json({ success: false, message: 'A valid productId is required' });
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be a positive whole number' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, products: [] });
    }

    const normalizedProductId = productId.toLowerCase();
    const existingItem = cart.products.find((item) => item.product.toString() === normalizedProductId);
    const newQuantity = quantity + (existingItem ? existingItem.quantity : 0);
    if (newQuantity > product.stock) {
      return res.status(409).json({
        success: false,
        message: `Only ${product.stock} item(s) are currently in stock`,
      });
    }

    if (existingItem) {
      existingItem.quantity = newQuantity;
    } else {
      cart.products.push({ product: normalizedProductId, quantity });
    }

    await cart.save();
    await cart.populate('products.product');

    return res.status(200).json({
      success: true,
      message: 'Product added to cart',
      cart: formatCart(cart),
    });
  } catch (error) {
    console.error('Unable to add product to cart:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to add product to cart' });
  }
}

async function updateCartItem(req, res) {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.isObjectIdOrHexString(productId)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID' });
    }
    const normalizedProductId = productId.toLowerCase();
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be a positive whole number' });
    }

    const [cart, product] = await Promise.all([
      Cart.findOne({ user: req.user._id }),
      Product.findById(productId),
    ]);

    if (!cart || !cart.products.some((item) => item.product.toString() === normalizedProductId)) {
      return res.status(404).json({ success: false, message: 'Product is not in your cart' });
    }
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    if (quantity > product.stock) {
      return res.status(409).json({
        success: false,
        message: `Only ${product.stock} item(s) are currently in stock`,
      });
    }

    const cartItem = cart.products.find((item) => item.product.toString() === normalizedProductId);
    cartItem.quantity = quantity;
    await cart.save();
    await cart.populate('products.product');

    return res.json({
      success: true,
      message: 'Cart quantity updated',
      cart: formatCart(cart),
    });
  } catch (error) {
    console.error('Unable to update cart:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to update cart' });
  }
}

async function removeFromCart(req, res) {
  try {
    const { productId } = req.params;
    if (!mongoose.isObjectIdOrHexString(productId)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID' });
    }
    const normalizedProductId = productId.toLowerCase();

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || !cart.products.some((item) => item.product.toString() === normalizedProductId)) {
      return res.status(404).json({ success: false, message: 'Product is not in your cart' });
    }

    cart.products = cart.products.filter((item) => item.product.toString() !== normalizedProductId);
    await cart.save();
    await cart.populate('products.product');

    return res.json({
      success: true,
      message: 'Product removed from cart',
      cart: formatCart(cart),
    });
  } catch (error) {
    console.error('Unable to remove product from cart:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to remove product from cart' });
  }
}

module.exports = { getCart, addToCart, updateCartItem, removeFromCart };
