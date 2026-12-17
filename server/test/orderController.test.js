const { afterEach, test } = require('node:test');
const assert = require('node:assert/strict');
const Order = require('../src/models/Order');
const { getMyOrders, updateOrderStatus } = require('../src/controllers/orderController');

const originalFind = Order.find;
const originalFindByIdAndUpdate = Order.findByIdAndUpdate;

afterEach(() => {
  Order.find = originalFind;
  Order.findByIdAndUpdate = originalFindByIdAndUpdate;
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

test('customers only receive orders matching their own user ID', async () => {
  const customerId = 'customer-123';
  let receivedFilter;
  Order.find = (filter) => {
    receivedFilter = filter;
    return { sort: async () => [{ _id: 'order-1' }] };
  };
  const res = createResponse();

  await getMyOrders({ user: { _id: customerId } }, res);

  assert.deepEqual(receivedFilter, { customer: customerId });
  assert.equal(res.body.count, 1);
});

test('invalid order statuses are rejected before updating the database', async () => {
  Order.findByIdAndUpdate = () => {
    assert.fail('Invalid statuses must not reach the database');
  };
  const res = createResponse();

  await updateOrderStatus({
    params: { id: '507f1f77bcf86cd799439011' },
    body: { status: 'Cancelled' },
  }, res);

  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /Processing, Shipped or Delivered/);
});
