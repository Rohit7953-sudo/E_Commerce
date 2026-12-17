const { afterEach, test } = require('node:test');
const assert = require('node:assert/strict');
const Product = require('../src/models/Product');
const { getProducts, createProduct } = require('../src/controllers/productController');

const originalFind = Product.find;
const originalCreate = Product.create;

afterEach(() => {
  Product.find = originalFind;
  Product.create = originalCreate;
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

test('product search escapes regex input and applies category and price filters', async () => {
  let receivedFilter;
  Product.find = (filter) => {
    receivedFilter = filter;
    return { sort: async () => [] };
  };
  const res = createResponse();

  await getProducts({
    query: {
      search: 'phone.*',
      category: 'Electronics',
      minPrice: '100',
      maxPrice: '5000',
    },
  }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(receivedFilter, {
    name: { $regex: 'phone\\.\\*', $options: 'i' },
    category: { $regex: '^Electronics$', $options: 'i' },
    price: { $gte: 100, $lte: 5000 },
  });
});

test('product listing rejects invalid price ranges without querying the database', async () => {
  Product.find = () => {
    assert.fail('Database should not be queried for an invalid range');
  };
  const res = createResponse();

  await getProducts({ query: { minPrice: '900', maxPrice: '100' } }, res);

  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /minPrice cannot be greater than maxPrice/);
});

test('product creation rejects invalid input before database access', async () => {
  Product.create = () => {
    assert.fail('Database should not be queried for invalid product data');
  };
  const res = createResponse();

  await createProduct({
    body: {
      name: 'Invalid product',
      description: 'Missing required data',
      price: -1,
      category: 'Home',
      stock: 2,
      image: 'javascript:alert(1)',
    },
  }, res);

  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /valid values/);
});
