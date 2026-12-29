import test from 'node:test';
import assert from 'node:assert/strict';
import { EXPLORE_CATEGORIES } from './exploreCategories.js';

test('Explore Destinations has exactly five category links with correct routes', () => {
  assert.deepEqual(EXPLORE_CATEGORIES.map((category) => category.id), ['india', 'world', 'speciality', 'customized', 'short-stay']);
  assert.deepEqual(EXPLORE_CATEGORIES.map((category) => category.href), ['/india-tours?travelType=GIT', '/world-tours?travelType=GIT', '/speciality-tours?travelType=GIT', '/personalised-holidays', '/short-stay']);
});
