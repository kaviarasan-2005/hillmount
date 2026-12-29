const mongoose = require('mongoose');
const dns = require('dns');

// Keep the system DNS servers: public DNS may be blocked by the local network.
dns.setDefaultResultOrder('ipv4first');

const connectDB = async () => {
  const uri = (process.env.MONGO_URI || process.env.MONGODB_URI || '').trim();
  if (!uri) {
    throw new Error('MongoDB is not configured. Set MONGO_URI in backend/.env to your MongoDB connection string (MONGODB_URI is also supported).');
  }
  if (!/^mongodb(?:\+srv)?:\/\//.test(uri)) {
    throw new Error('Invalid MongoDB configuration. MONGO_URI must start with mongodb:// or mongodb+srv://.');
  }
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    throw new Error(`MongoDB connection failed: ${err.message}`);
  }
};

module.exports = connectDB;

