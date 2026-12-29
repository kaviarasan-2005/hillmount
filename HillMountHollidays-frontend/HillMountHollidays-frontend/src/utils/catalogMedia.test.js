import test from 'node:test';
import assert from 'node:assert/strict';
import { mediaUrl } from './media.js';
import { normalizeCatalog } from './tourCatalog.js';

test('media URLs preserve full addresses and local assets while resolving uploaded files', () => {
  const base = 'https://backend.example/api/';
  assert.equal(mediaUrl('/uploads/team/ram.webp', base), 'https://backend.example/uploads/team/ram.webp');
  assert.equal(mediaUrl('uploads\\team\\ram.webp', base), 'https://backend.example/uploads/team/ram.webp');
  assert.equal(mediaUrl('https://cdn.example/photo.webp', base), 'https://cdn.example/photo.webp');
  assert.equal(mediaUrl('blob:preview', base), 'blob:preview');
  assert.equal(mediaUrl('/assets/photo.svg', base), '/assets/photo.svg');
  assert.equal(mediaUrl('/src/assets/photo.svg', base), '/src/assets/photo.svg');
  assert.equal(mediaUrl('', base), '');
});

test('all-tours catalog groups India, World, Speciality and local packages with correct details links', () => {
  const india = { code: 'IN01', title: 'India Family', type: 'Indian', travelType: 'GIT', price: [{ discountedAmount: 15000 }] };
  const world = { code: 'WR01', title: 'World Women Special', type: 'World', travelType: 'FIT', subCategories: [{ subCategoryName: 'Women Special' }], price: 35000 };
  const tours = normalizeCatalog([india, india, world], [{ _id: 'day1', slug: 'resort-day', title: 'Resort', packageType: 'day-outing' }, { _id: 'm1', slug: 'team-trip', title: 'Team Trip', packageType: 'mice' }]);
  assert.equal(tours.length, 4);
  assert.deepEqual(tours[0].groups, ['india']);
  assert.equal(tours[0].price, 15000);
  assert.deepEqual(tours[1].groups, ['world', 'speciality']);
  assert.equal(tours[1].href, '/tour-package/WR01?travelType=FIT');
  assert.equal(tours[2].href, '/day-outing/resort-day');
  assert.equal(tours[3].href, '/mice-tour/team-trip');
});

test('Personalised Holidays catalog contains backend packages only', () => {
  const tours = normalizeCatalog([{ code: 'FIT01', title: 'Partner package', type: 'Indian', travelType: 'FIT' }], [
    { _id: 'custom1', slug: 'our-holiday', title: 'Our holiday', packageType: 'customized' },
  ]);
  const personalised = tours.filter((tour) => tour.groups.includes('customized'));
  assert.equal(personalised.length, 1);
  assert.equal(personalised[0].title, 'Our holiday');
  assert.equal(personalised[0].href, '/personalised-holidays/our-holiday');
});
