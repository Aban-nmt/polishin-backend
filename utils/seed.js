require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB...');

    const exists = await Admin.findOne({ username: process.env.ADMIN_USERNAME });
    if (exists) {
      console.log('⚠️  Admin already exists. Skipping seed.');
      process.exit(0);
    }

    await Admin.create({
      username: process.env.ADMIN_USERNAME,
      password: process.env.ADMIN_PASSWORD,
      email:    process.env.ADMIN_EMAIL,
    });

    console.log(`✅  Admin created: ${process.env.ADMIN_USERNAME}`);
    process.exit(0);
  } catch (err) {
    console.error('❌  Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
