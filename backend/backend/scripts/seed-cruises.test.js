const test = require('node:test');
const assert = require('node:assert/strict');
const { packages } = require('./seed-cruises');
const Holiday = require('../src/models/CustomizedHoliday');
const { sampleCosts } = require('./sync-cruise-content');

test('sample cruises cover every company and duration filter with valid database records', async () => {
  assert.equal(packages.length, 9);
  assert.equal(new Set(packages.map((item) => item.title)).size, 9);
  assert.deepEqual([...new Set(packages.map((item) => item.cruise.company))].sort(), ['Cordelia Cruises', 'MSC Cruises', 'Norwegian Cruise Line', 'Royal Caribbean']);
  assert.ok(packages.some((item) => item.nights <= 5));
  assert.ok(packages.some((item) => item.nights >= 6 && item.nights <= 9));
  assert.ok(packages.some((item) => item.nights >= 10));
  for (const item of packages) {
    await new Holiday({ ...item, packageType: 'cruise', published: true, sample: true }).validate();
    assert.ok(item.cruise.route.length >= 3);
  }
});

test('sample cruise hotel options persist distinct 3-star and 4-star costs', async () => {
  const hotelOptions = sampleCosts(packages[0]);
  const doc = new Holiday({ ...packages[0], packageType: 'cruise', hotelOptions });
  await doc.validate();
  assert.deepEqual(doc.hotelOptions.map((group) => group.starRating), [3, 4]);
  assert.ok(doc.hotelOptions[1].pricePerAdult > doc.hotelOptions[0].pricePerAdult);
  assert.match(doc.hotelOptions[0].notes, /Illustrative/);
});
