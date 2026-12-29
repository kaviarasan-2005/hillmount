const test = require('node:test');
const assert = require('node:assert/strict');
const Review = require('../models/Review');
const directory = require('../utils/people');
const controller = require('./reviewController');
const response = () => ({ statusCode: 200, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } });

test('reviews return the selected person name and portrait while preserving guest uploads', async (t) => {
  t.mock.method(directory, 'listPeople', async () => []);
  t.mock.method(Review, 'find', () => ({ sort: () => ({ populate: async () => [
    { toObject: () => ({ reviewer: 'Old Name', reviewerMember: { name: 'Ram', image: '/uploads/team/ram.webp' } }) },
    { toObject: () => ({ reviewer: 'Guest', image: '/uploads/reviews/guest.webp' }) },
  ] }) }));
  const res = response();
  await controller.getAll({ query: {} }, res);
  assert.equal(res.body.data[0].reviewer, 'Ram');
  assert.equal(res.body.data[0].reviewerImage, '/uploads/team/ram.webp');
  assert.equal(res.body.data[1].image, '/uploads/reviews/guest.webp');
});

test('saving a review links the selected team identity instead of trusting the typed name', async (t) => {
  t.mock.method(directory, 'resolvePerson', async () => ({ memberId: '507f1f77bcf86cd799439011', name: 'Ram' }));
  t.mock.method(directory, 'listPeople', async () => [{ name: 'Ram', image: '/uploads/team/ram.webp' }]);
  let saved;
  t.mock.method(Review, 'create', async (record) => { saved = record; return { toObject: () => record }; });
  const res = response();
  await controller.create({ body: { rating: 5, category: 'Family', destination: 'India', text: 'A good trip', reviewer: 'Old name', reviewerMember: '507f1f77bcf86cd799439011', date: 'Nov 2026' } }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(saved.reviewer, 'Ram');
  assert.equal(res.body.data.reviewerImage, '/uploads/team/ram.webp');
});
