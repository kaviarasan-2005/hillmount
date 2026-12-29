const test = require('node:test');
const assert = require('node:assert/strict');
const Blog = require('../models/Blog');
const TeamMember = require('../models/TeamMember');
const controller = require('./blogController');
const directory = require('../utils/people');

function response() {
  return { statusCode: 200, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } };
}

test('blog responses use the selected team member photo and current name, with legacy authors preserved', async (t) => {
  t.mock.method(directory, 'listPeople', async () => []);
  const records = [
    { toObject: () => ({ author: 'Old name', authorMember: { _id: 'member', name: 'Ram', image: '/uploads/team/ram.webp', role: 'Team Member' } }) },
    { toObject: () => ({ author: 'Legacy author', authorMember: null }) },
  ];
  t.mock.method(Blog, 'find', () => ({ sort: () => ({ populate: async () => records }) }));
  const res = response();
  await controller.getAll({ query: {} }, res);
  assert.equal(res.body.data[0].author, 'Ram');
  assert.equal(res.body.data[0].authorImage, '/uploads/team/ram.webp');
  assert.equal(res.body.data[1].author, 'Legacy author');
});

test('creating a blog resolves its author from the team instead of trusting typed text', async (t) => {
  const id = '507f1f77bcf86cd799439011';
  t.mock.method(TeamMember, 'findById', async () => ({ _id: id, name: 'Ram' }));
  t.mock.method(Blog, 'findOne', async () => null);
  let saved;
  t.mock.method(Blog, 'create', async (data) => { saved = data; return data; });
  const res = response();
  await controller.create({ body: { title: 'A day out', tag: 'Nature', destination: 'Coimbatore', excerpt: 'Explore nearby', authorMember: id, author: 'Untrusted name' } }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(saved.author, 'Ram');
  assert.equal(saved.authorMember, id);
});

test('invalid team selections return a useful validation error', async () => {
  const res = response();
  await controller.create({ body: { authorMember: 'invalid' } }, res);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /team member/);
});

test('saving a blog preserves table row order and rich text in its article content', async (t) => {
  const content = '<table><thead><tr><th>Place</th></tr></thead><tbody><tr><td><strong>Pokhara</strong></td></tr><tr><td>Kathmandu</td></tr></tbody></table>';
  t.mock.method(Blog, 'findByIdAndUpdate', async (_id, updates) => ({ content: updates.content }));
  const res = response();
  await controller.update({ params: { id: 'blog' }, body: { content } }, res);
  assert.equal(res.body.data.content, content);
});
