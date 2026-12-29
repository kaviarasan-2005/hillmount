const test = require('node:test');
const assert = require('node:assert/strict');
const AdBanner = require('../models/AdBanner');
const { update, getAll, create } = require('./adBannerController');

test('replacing one banner original preserves its other image and metadata', async (t) => {
  let changes;
  t.mock.method(AdBanner, 'findByIdAndUpdate', async (_id, updates) => { changes = updates; return { title: 'Europe', desktopImage: '/uploads/desktop/original.webp', ...updates }; });
  const res = { statusCode: 200, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; } };
  await update({ params: { id: 'banner' }, body: {}, files: { mobileImage: [{ filename: 'replacement.webp' }] } }, res);
  assert.deepEqual(changes, { mobileImage: '/uploads/mobile/replacement.webp' });
  assert.equal(res.body.data.desktopImage, '/uploads/desktop/original.webp');
});

test('hero banners are scoped separately from existing promotion banners', async (t) => {
  const queries = [];
  t.mock.method(AdBanner, 'find', (filter) => { queries.push(filter); return { sort: async () => [] }; });
  const res = { json(body) { this.body = body; }, status(code) { this.code = code; return this; } };
  await getAll({ query: { placement: 'home-hero' } }, res);
  await getAll({ query: { placement: 'cruise-hero' } }, res);
  await getAll({ query: {} }, res);
  assert.deepEqual(queries[0], { placement: 'home-hero' });
  assert.deepEqual(queries[1], { placement: 'cruise-hero' });
  assert.deepEqual(queries[2], { $or: [{ placement: 'promotion' }, { placement: { $exists: false } }] });
});

test('desktop/mobile hero images and banner copy persist on creation and editing', async (t) => {
  t.mock.method(AdBanner, 'create', async (data) => { const doc = new AdBanner(data); await doc.validate(); return doc; });
  t.mock.method(AdBanner, 'findByIdAndUpdate', async (_id, changes) => changes);
  const res = { status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
  await create({ body: { title: 'Cruise holidays', placement: 'cruise-hero', tagline: 'Set sail', description: 'Cruise experiences', order: '2' }, files: { mobileImage: [{ filename: 'mobile.webp' }], desktopImage: [{ filename: 'desktop.webp' }] } }, res);
  assert.equal(res.code, 201);
  assert.equal(res.body.data.placement, 'cruise-hero');
  assert.equal(res.body.data.description, 'Cruise experiences');
  assert.equal(res.body.data.order, 2);
  await update({ params: { id: 'hero' }, body: { title: 'New title', tagline: 'New tagline', description: 'New description', order: '1' } }, res);
  assert.equal(res.body.data.title, 'New title');
  assert.equal(res.body.data.order, 1);
});
