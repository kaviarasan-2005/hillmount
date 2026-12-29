const test = require('node:test');
const assert = require('node:assert/strict');
const { validatePublic } = require('./reviewController');

const run = (body) => {
  const res = { statusCode: 200, body: null, status(code) { this.statusCode = code; return this; }, json(data) { this.body = data; return this; } };
  const req = { body };
  let passed = false;
  validatePublic(req, res, () => { passed = true; });
  return { req, res, passed };
};
const valid = { reviewer: 'Anita', destination: 'Kashmir', category: 'Women Special', text: 'Wonderful trip, very well organised by the team.', date: 'May, 2026', rating: '5' };

test('valid public testimonial passes with tags stripped', () => {
  const { req, passed } = run({ ...valid, reviewer: '<b>Anita</b>' });
  assert.equal(passed, true);
  assert.equal(req.publicReview.reviewer, 'Anita');
  assert.equal(req.publicReview.rating, 5);
});

test('missing fields, bad rating and short text are rejected', () => {
  assert.equal(run({ ...valid, destination: '' }).res.statusCode, 400);
  assert.equal(run({ ...valid, rating: '9' }).res.statusCode, 400);
  assert.equal(run({ ...valid, text: 'Nice' }).res.statusCode, 400);
});

test('honeypot submissions are silently accepted but not saved', () => {
  const { res, passed } = run({ ...valid, website: 'http://spam.example' });
  assert.equal(passed, false);
  assert.equal(res.statusCode, 201);
});
