import test from 'node:test';
import assert from 'node:assert/strict';
import { destinationSources, destinationOverview, destinationCities } from './destinationOverview.js';

test('prefers an exact destination tour over broadly related regional results', () => {
  const tours = [{ code: 'A', title: 'Vaishnodevi Getaway' }, { code: 'B', title: 'Kashmir Escape' }, { code: 'C', title: 'Best of Kashmir' }];
  assert.deepEqual(destinationSources(tours, 'Kashmir').map((tour) => tour.code), ['B', 'C']);
  assert.equal(tours[0].code, 'A');
});

test('extracts actual default itinerary descriptions and relevant seasonal highlights', () => {
  const result = destinationOverview({
    productTitle: 'Kashmir Escape',
    defaultItineraryData: [
      { descriptionHeader: 'Airport arrival', descriptionDetail: 'Meet our team at the airport and transfer to your hotel.' },
      { validFrom: '2026-10-01', validTo: '2027-02-28', descriptionHeader: 'Srinagar sightseeing', descriptionDetail: '<p>Visit Dal Lake &amp; the gardens of Srinagar.</p>' },
    ],
    sightSeeingData: [
      { validFrom: '2026-10-01', validTo: '2027-02-28', sightseeingHighlights: ['Shikara ride in Dal Lake'] },
      { validFrom: '2020-01-01', validTo: '2020-12-31', sightseeingHighlights: ['Outdated activity'] },
    ],
  }, '2026-11-05', 'Kashmir');
  assert.deepEqual(result.paragraphs, ['Visit Dal Lake & the gardens of Srinagar.']);
  assert.deepEqual(result.highlights, ['Shikara ride in Dal Lake']);
});

test('uses the current itinerary season, and keeps city descriptions relevant to that city', () => {
  const result = destinationOverview({ productTitle: 'Kashmir Escape', itineraryData: [
    { validFrom: '2020-01-01', validTo: '2020-12-31', dailyPrograms: [{ descriptionDetail: 'Old text that must never appear in the current overview.' }] },
    { validFrom: '2026-10-01', validTo: '2027-02-28', dailyPrograms: [
      { descriptionHeader: 'Srinagar', descriptionDetail: 'Enjoy a visit to the beautiful gardens of Srinagar.' },
      { descriptionHeader: 'Gulmarg', descriptionDetail: 'Enjoy the mountain scenery during your visit to Gulmarg.' },
    ] },
  ] }, '2026-11-05', 'Srinagar');
  assert.deepEqual(result.paragraphs, ['Enjoy a visit to the beautiful gardens of Srinagar.']);
});

test('missing API descriptions remain empty and route cities are deduplicated', () => {
  assert.deepEqual(destinationOverview(null), { paragraphs: [], highlights: [] });
  assert.deepEqual(destinationCities([{ visits: [{ city: 'Srinagar' }, { city: 'Gulmarg' }] }, { visits: [{ city: 'Srinagar' }] }]), ['Srinagar', 'Gulmarg']);
});
