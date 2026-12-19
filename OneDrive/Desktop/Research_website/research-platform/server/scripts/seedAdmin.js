require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'Chief Editor';

  if (!email || !password) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured in .env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/meridian_research_platform');

  let admin = await Admin.findOne({ email: email.toLowerCase().trim() });
  if (admin) {
    admin.name = name;
    admin.password = password;
    admin.isActive = true;
    await admin.save();
    console.log(`Updated existing admin account: ${admin.email}`);
  } else {
    admin = await Admin.create({
      name,
      email: email.toLowerCase().trim(),
      password,
      role: 'super_admin',
      title: 'Editor-in-Chief',
      bio: 'Managing editorial standards, manuscript review workflows, and scholarly publications at Meridian Press & Research Institute.',
    });
    console.log(`Created initial admin account: ${admin.email}`);
  }

  await mongoose.disconnect();
  process.exit(0);
};

seedAdmin().catch((err) => {
  console.error('Admin seed failed:', err);
  process.exit(1);
});
