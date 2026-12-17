const { afterEach, test } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const { login, adminLogin } = require('../src/controllers/authController');

const originalFindOne = User.findOne;
const originalCompare = bcrypt.compare;
const originalJwtSecret = process.env.JWT_SECRET;

afterEach(() => {
  User.findOne = originalFindOne;
  bcrypt.compare = originalCompare;
  if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = originalJwtSecret;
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

test('customer and admin login query only their own roles', async () => {
  process.env.JWT_SECRET = 'unit-test-secret';
  const queries = [];
  User.findOne = async (filter) => {
    queries.push(filter);
    const role = filter.role;
    return {
      _id: 'test-user-id',
      name: `${role} user`,
      email: 'account@example.test',
      password: 'stored-hash',
      role,
    };
  };
  bcrypt.compare = async () => true;
  const customerResponse = createResponse();
  const adminResponse = createResponse();
  const credentials = { body: { email: 'account@example.test', password: 'password123' } };

  await login(credentials, customerResponse);
  await adminLogin(credentials, adminResponse);

  assert.deepEqual(queries, [
    { email: 'account@example.test', role: 'customer' },
    { email: 'account@example.test', role: 'admin' },
  ]);
  assert.equal(customerResponse.body.user.role, 'customer');
  assert.equal(adminResponse.body.user.role, 'admin');
  assert.ok(customerResponse.body.token);
  assert.ok(adminResponse.body.token);
});
