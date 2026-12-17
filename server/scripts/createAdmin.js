require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDatabase = require('../src/config/db');
const User = require('../src/models/User');

async function createAdmin() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in server/.env first');
  }
  if (!email.includes('@') || !email.includes('.')) {
    throw new Error('ADMIN_EMAIL must be a valid email address');
  }
  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must contain at least 8 characters');
  }

  await connectDatabase(process.env.MONGO_URI);
  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    if (existingUser.role === 'admin') {
      console.log('An admin account with that email already exists.');
      return;
    }
    throw new Error('That email belongs to a customer. Choose a different admin email.');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: 'admin',
  });

  console.log('Admin account created. Sign in at /admin/login.');
}

createAdmin()
  .catch((error) => {
    console.error(`Admin setup failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
