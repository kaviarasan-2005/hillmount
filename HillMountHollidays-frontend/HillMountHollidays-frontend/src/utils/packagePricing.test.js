import test from 'node:test';
import assert from 'node:assert/strict';
import { packageStartingPrice, formatPackagePrice } from './packagePricing.js';

test('cards and details use the base price or the lowest priced hotel category', () => {
  assert.equal(packageStartingPrice({ price: 35000, hotelOptions: [{ starRating: 4, pricePerAdult: 45000 }] }), 35000);
  assert.equal(packageStartingPrice({ hotelOptions: [{ starRating: 4, pricePerAdult: 47000 }, { starRating: 3, pricePerAdult: 35000 }, { pricePerAdult: null }] }), 35000);
  assert.equal(packageStartingPrice({ hotelOptions: [{ pricePerAdult: null }, { pricePerAdult: 0 }] }), 0);
  assert.equal(formatPackagePrice(35000), '₹35,000');
  assert.equal(formatPackagePrice(0), 'Price to be confirmed');
});
