const { afterEach, test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Cart = require('../src/models/Cart');
const Product = require('../src/models/Product');
const { getCart, addToCart } = require('../src/controllers/cartController');

const originalCartFindOne = Cart.findOne;
const originalProductFindById = Product.findById;

afterEach(() => {
  Cart.findOne = originalCartFindOne;
  Product.findById = originalProductFindById;
});

function createResponse() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('cart total is calculated from populated product prices and quantities', async () => {
  const cart = {
    products: [
      { product: { _id: 'p1', name: 'Pen', price: 1.25 }, quantity: 2 },
      { product: { _id: 'p2', name: 'Book', price: 4.5 }, quantity: 1 },
    ],
    populate: async function populate() { return this; },
  };
  Cart.findOne = async () => cart;
  const res = createResponse();

  await getCart({ user: { _id: 'customer-1' } }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.cart.totalAmount, 7);
  assert.deepEqual(res.body.cart.items.map((item) => item.lineTotal), [2.5, 4.5]);
});

test('adding more than available stock does not save the cart', async () => {
  const productId = new mongoose.Types.ObjectId();
  const cart = {
    products: [{ product: productId, quantity: 2 }],
    save: async () => assert.fail('Over-stock cart changes must not be saved'),
  };
  Product.findById = async () => ({ _id: productId, price: 10, stock: 3 });
  Cart.findOne = async () => cart;
  const res = createResponse();

  await addToCart({
    user: { _id: 'customer-1' },
    body: { productId: productId.toString(), quantity: 2 },
  }, res);

  assert.equal(res.statusCode, 409);
  assert.match(res.body.message, /Only 3 item/);
});

test('an empty cart returns zero total without creating a cart record', async () => {
  Cart.findOne = async () => null;
  const res = createResponse();

  await getCart({ user: { _id: 'customer-1' } }, res);

  assert.deepEqual(res.body, {
    success: true,
    cart: { items: [], totalAmount: 0 },
  });
});
