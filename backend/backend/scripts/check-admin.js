const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const SubAdmin = require('../src/models/SubAdmin');

async function checkAdmin() {
  const required = ['ADMIN_EMAIL', 'ADMIN_PASSWORD'];
  if (!process.env.MONGO_URI?.trim() && !process.env.MONGODB_URI?.trim()) required.push('MONGO_URI');
  const missing = required.filter((key) => !process.env[key]?.trim());
  if (missing.length) {
    console.error(`Login setup is incomplete. Set ${missing.join(', ')} in backend/.env, then restart the backend.`);
    process.exitCode = 1;
    return;
  }
  try {
    await connectDB();
    const account = await SubAdmin.findOne({ email: process.env.ADMIN_EMAIL.trim().toLowerCase() });
    if (!account) {
      console.error('The configured email has no account in this database. Restart the backend to create the initial admin if no admin exists. For an existing installation, use its registered account.');
      process.exitCode = 1;
    } else if (!account.comparePassword(process.env.ADMIN_PASSWORD.trim())) {
      console.error('The configured password does not match this account. Use the current account password or the password-reset flow. Existing passwords are not replaced by editing .env.');
      process.exitCode = 1;
    } else {
      console.log('The configured account and password match this database. The frontend must use this same backend.');
    }
  } catch {
    console.error('Unable to verify the account. Check MongoDB access and the backend configuration.');
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

checkAdmin();
