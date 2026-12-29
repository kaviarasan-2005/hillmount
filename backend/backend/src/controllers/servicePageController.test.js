const test = require('node:test');
const assert = require('node:assert/strict');
const ServicePage = require('../models/ServicePage');
const { getService, saveService } = require('./servicePageController');

function response() {
  return { statusCode: 200, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } };
}

test('service pages save rich text separately and return the matching service content', async (t) => {
  const documents = new Map();
  t.mock.method(ServicePage, 'findOneAndUpdate', async ({ slug }, { $set }) => {
    const document = { slug, content: $set.content };
    documents.set(slug, document);
    return document;
  });
  t.mock.method(ServicePage, 'findOne', async ({ slug }) => documents.get(slug) || null);
  for (const [slug, content] of [['passport', '<h2>Passport help</h2><p><strong>Required documents</strong></p>'], ['visa', '<p><em>Visa assistance</em></p>']]) {
    const saved = response();
    await saveService({ params: { slug }, body: { content } }, saved);
    assert.equal(saved.statusCode, 200);
    const loaded = response();
    await getService({ params: { slug } }, loaded);
    assert.equal(loaded.body.data.content, content);
    assert.equal(loaded.body.data.slug, slug);
  }
  assert.notEqual(documents.get('passport').content, documents.get('visa').content);
});

test('unknown services and empty rich text are rejected', async () => {
  const missing = response();
  await getService({ params: { slug: 'unknown' } }, missing);
  assert.equal(missing.statusCode, 404);
  for (const content of ['', '   ', '<p><br></p>', '<div>&nbsp;</div>', { unexpected: true }]) {
    const res = response();
    await saveService({ params: { slug: 'hotel' }, body: { content } }, res);
    assert.equal(res.statusCode, 400);
  }
});

test('services without saved content open as empty editable pages', async (t) => {
  t.mock.method(ServicePage, 'findOne', async () => null);
  const res = response();
  await getService({ params: { slug: 'insurance' } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.data, { slug: 'insurance', content: '' });
});
