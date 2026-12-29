const test = require('node:test');
const assert = require('node:assert/strict');
const TeamMember = require('../models/TeamMember');
const Blog = require('../models/Blog');
const { listPeople, resolvePerson } = require('./people');

test('the name directory includes team members and existing blog authors, linking known names to portraits', async (t) => {
  t.mock.method(TeamMember, 'find', () => ({ sort: () => ({ lean: async () => [{ _id: 'ram-id', name: 'Ramaswamy Subbiah', image: '/uploads/team/ram.webp' }, { _id: 'tharini-id', name: 'Tharini', image: '/uploads/team/tharini.webp' }] }) }));
  t.mock.method(Blog, 'distinct', async () => ['Ram', 'Tharini', 'Sanju']);
  const people = await listPeople();
  assert.equal(people.filter((person) => person.name === 'Tharini').length, 1);
  assert.equal(people.find((person) => person.name === 'Ram').memberId, 'ram-id');
  assert.equal(people.find((person) => person.name === 'Ram').image, '/uploads/team/ram.webp');
  assert.equal(people.find((person) => person.name === 'Sanju').source, 'Blog author');
  assert.equal((await resolvePerson({ name: 'Ram' })).memberId, 'ram-id');
  assert.equal(await resolvePerson({ memberId: 'invalid-id', name: 'Ram' }), null);
});
