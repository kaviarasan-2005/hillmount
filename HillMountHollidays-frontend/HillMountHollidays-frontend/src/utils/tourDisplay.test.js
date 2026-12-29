import test from 'node:test';
import assert from 'node:assert/strict';
import { sortTours } from './tourSorting.js';
import { splitTourPoints } from './tourPoints.js';

test('price sorting uses API discounted prices and keeps unknown prices last', () => {
  const tours = [{ title: 'Unknown' }, { title: 'B', price: [{ basicINR: 3000, discountedAmount: 2000 }] }, { title: 'A', price: [{ asPerTourPrice: 1000 }] }];
  assert.deepEqual(sortTours(tours, 'price-low').map((tour) => tour.title), ['A', 'B', 'Unknown']);
  assert.deepEqual(sortTours(tours, 'price-high').map((tour) => tour.title), ['B', 'A', 'Unknown']);
  assert.equal(tours[0].title, 'Unknown');
  assert.deepEqual(sortTours(tours, 'popularity'), tours);
});

test('sorts by duration or name while preserving the source list', () => {
  const tours = [{ title: 'Zurich', days: 8 }, { title: 'andaman', days: 3 }, { title: 'Bali' }];
  assert.deepEqual(sortTours(tours, 'duration').map((tour) => tour.title), ['andaman', 'Zurich', 'Bali']);
  assert.deepEqual(sortTours(tours, 'name').map((tour) => tour.title), ['andaman', 'Bali', 'Zurich']);
  assert.equal(tours[0].title, 'Zurich');
});

test('splits API HTML, pipe separators and encoded characters into individual points', () => {
  assert.deepEqual(splitTourPoints('<p>GST of 5% | Cost of Insurance</p><ul><li>Meals &amp; transfers</li><li>Hotel<br>Guide</li></ul>'), ['GST of 5%', 'Cost of Insurance', 'Meals & transfers', 'Hotel', 'Guide']);
});

test('handles saved arrays and removes script/style markup without executing HTML', () => {
  assert.deepEqual(splitTourPoints(['Flights | Hotels', '<script>alert(1)</script><p>Guide &#38; assistance</p>', '']), ['Flights', 'Hotels', 'Guide & assistance']);
  assert.deepEqual(splitTourPoints(null), []);
});
