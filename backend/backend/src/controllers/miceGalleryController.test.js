const test = require('node:test');
const assert = require('node:assert/strict');
const MiceGallery = require('../models/MiceGallery');
const CustomizedHoliday = require('../models/CustomizedHoliday');
const { update, getAll, getDetail } = require('./miceGalleryController');
const response = () => ({ statusCode: 200, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } });

test('a gallery entry links a real MICE package and preserves its zero-night value and replacement image', async (t) => {
  const id = '507f1f77bcf86cd799439011';
  t.mock.method(CustomizedHoliday, 'exists', async (query) => { assert.equal(query.packageType, 'mice'); return { _id: id }; });
  let saved;
  t.mock.method(MiceGallery, 'findByIdAndUpdate', (_id, updates) => {
    saved = updates;
    return { populate: async () => ({ ...updates, tourPackage: { _id: id, slug: 'goa-meeting', published: true } }) };
  });
  const res = response();
  await update({ params: { id: 'gallery' }, body: { tourPackage: id, nights: '0', startingFrom: '20000' }, file: { filename: 'new.webp' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(saved.tourPackage, id);
  assert.equal(saved.nights, 0);
  assert.equal(saved.startingFrom, 20000);
  assert.equal(saved.imageUrl, '/uploads/mice/new.webp');
  assert.equal(res.body.data.tourPackage.slug, 'goa-meeting');
});

test('gallery linking rejects invalid or non-MICE package references', async (t) => {
  t.mock.method(CustomizedHoliday, 'exists', async () => null);
  for (const id of ['invalid-id', '507f1f77bcf86cd799439011']) {
    const res = response();
    await update({ params: { id: 'gallery' }, body: { tourPackage: id } }, res);
    assert.equal(res.statusCode, 400);
  }
});

test('public MICE gallery data includes the package slug and publication state needed for detail links', async (t) => {
  t.mock.method(MiceGallery, 'find', () => ({ sort: () => ({ populate: async () => [{ label: 'Goa', tourPackage: { slug: 'goa-meeting', published: true, price: 20000 } }] }) }));
  const res = response();
  await getAll({ query: {} }, res);
  assert.equal(res.body.data[0].tourPackage.slug, 'goa-meeting');
  assert.equal(res.body.data[0].tourPackage.published, true);
});

test('an unlinked active MICE gallery image supplies its saved details to the shared single page', async (t) => {
  t.mock.method(MiceGallery, 'findOne', (query) => {
    assert.equal(query.active, true);
    return { populate: async () => ({ _id: query._id, label: 'Goa Team Outing', destination: 'Goa', nights: 3, startingFrom: 20000, imageUrl: '/uploads/mice/goa.webp', sublabel: 'Corporate travel' }) };
  });
  const res = response();
  await getDetail({ params: { id: '507f1f77bcf86cd799439011' } }, res);
  assert.equal(res.body.data.title, 'Goa Team Outing');
  assert.equal(res.body.data.days, 4);
  assert.equal(res.body.data.price, 20000);
  assert.equal(res.body.data.packageType, 'mice');
  assert.deepEqual(res.body.data.itinerary, []);
});

test('a draft package is not exposed through a public gallery detail page', async (t) => {
  t.mock.method(MiceGallery, 'findOne', () => ({ populate: async () => ({ _id: 'gallery', label: 'Public gallery', tourPackage: { title: 'Private draft', published: false, itinerary: [{ title: 'Unpublished' }] } }) }));
  const res = response();
  await getDetail({ params: { id: '507f1f77bcf86cd799439011' } }, res);
  assert.equal(res.body.data.title, 'Public gallery');
  assert.deepEqual(res.body.data.itinerary, []);
});
