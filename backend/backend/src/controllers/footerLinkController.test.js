const test = require('node:test');
const assert = require('node:assert/strict');
const { slugify, searchFromLabel } = require('./footerLinkController');

test('footer link slugs and search terms come from the link name', () => {
  assert.equal(slugify('Himachal Tour Packages'), 'himachal-tour-packages');
  assert.equal(slugify('Andaman & Nicobar Packages'), 'andaman-and-nicobar-packages');
  assert.equal(searchFromLabel('Himachal Tour Packages'), 'Himachal');
  assert.equal(searchFromLabel('Andaman & Nicobar Packages'), 'Andaman Nicobar');
  assert.equal(searchFromLabel('Paris Tourism'), 'Paris');
});
