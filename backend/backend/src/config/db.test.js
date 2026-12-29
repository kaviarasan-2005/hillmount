const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const connectDB = require('./db');

test('database configuration is validated before connecting and supports either URI name', async () => {
  const original = { mongo: process.env.MONGO_URI, mongodb: process.env.MONGODB_URI, connect: mongoose.connect };
  const restore = (key, value) => { if (value === undefined) delete process.env[key]; else process.env[key] = value; };
  const calls = [];
  mongoose.connect = async (uri) => { calls.push(uri); return { connection: { host: 'test-db' } }; };
  try {
    delete process.env.MONGO_URI;
    delete process.env.MONGODB_URI;
    await assert.rejects(connectDB(), /Set MONGO_URI in backend\/\.env/);
    process.env.MONGO_URI = 'invalid';
    await assert.rejects(connectDB(), /must start with mongodb/);
    assert.equal(calls.length, 0);
    delete process.env.MONGO_URI;
    process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test';
    await connectDB();
    process.env.MONGO_URI = ' mongodb+srv://example.invalid/test ';
    await connectDB();
    assert.deepEqual(calls, ['mongodb://127.0.0.1:27017/test', 'mongodb+srv://example.invalid/test']);
  } finally {
    mongoose.connect = original.connect;
    restore('MONGO_URI', original.mongo);
    restore('MONGODB_URI', original.mongodb);
  }
});
