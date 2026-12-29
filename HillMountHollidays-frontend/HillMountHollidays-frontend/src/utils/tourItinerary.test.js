import test from 'node:test';
import assert from 'node:assert/strict';
import { itineraryCityLabel, accordionItineraryItem, selectPartnerItinerary } from './tourItinerary.js';

test('itinerary destination labels support both partner city fields and never display undefined', () => {
  assert.equal(itineraryCityLabel({ cityName: 'Sydney' }), 'Sydney');
  assert.equal(itineraryCityLabel({ city: 'Kathmandu' }), 'Kathmandu');
  assert.equal(itineraryCityLabel({}, 'Australia'), 'Australia');
  assert.equal(itineraryCityLabel(null), 'your destination');
});

test('missing partner schedules never generate repeated destination days or paragraphs', () => {
  assert.deepEqual(selectPartnerItinerary({ days: 8, sectorName: 'Himachal Pradesh', citiesVisitedData: [{ citiesVisitedDetails: [{ cityName: 'Dharamshala' }] }] }, null), []);
});

test('uses real departure days and removes exact duplicate rows without removing distinct days', () => {
  const day = { dayNumber: 2, descriptionHeader: 'Dharamshala sightseeing', descriptionDetail: 'Visit Kangra Fort.', todaySightSeeing: ['Kangra Fort'] };
  const next = { dayNumber: 3, descriptionHeader: 'Dalhousie sightseeing', descriptionDetail: 'Visit Khajjiar.' };
  assert.deepEqual(selectPartnerItinerary({}, { tourItineraryDetails: [day, { ...day }, next] }), [day, next]);
});

test('selects the matching season rather than reusing a different departure schedule', () => {
  const seasons = [{ validFrom: '2026-01-01', validTo: '2026-03-31', dailyPrograms: [{ dayNumber: 1, descriptionHeader: 'Winter day' }] }, { validFrom: '2026-10-01', validTo: '2027-03-31', dailyPrograms: [{ dayNumber: 1, descriptionHeader: 'Autumn day' }] }];
  assert.equal(selectPartnerItinerary({ itineraryData: seasons }, null, '2026-11-28')[0].descriptionHeader, 'Autumn day');
});

test('saved itinerary details remain visible in the restored accordion layout', () => {
  const item = accordionItineraryItem({ title: 'Explore Sydney', date: '28 November 2026', sections: [{ type: 'text', text: '<p>Harbour walk</p>' }], activities: [{ attraction: 'Darling Harbour' }] }, 1);
  assert.equal(item.dayNumber, 2);
  assert.equal(item.descriptionHeader, 'Explore Sydney');
  assert.equal(item.descriptionDetail, '<p>Harbour walk</p>');
  assert.deepEqual(item.todaySightSeeing, ['Darling Harbour']);
});

test('city overview days remain available without departures and preserve supplied day numbers and nights', () => {
  const product = { days: 12, citiesVisitedData: [
    { cityName: 'Halong Bay Cruise ', country: 'Vietnam', day: 2, nights: 1 },
    { city: 'Hanoi', countryName: 'Vietnam', day: 1, nights: 2 },
    { city: 'Cu Chi', day: 7, nights: 0 },
    { city: 'Ho Chi Minh City', day: 7, nights: 2 },
    { city: 'Hanoi', countryName: 'Vietnam', day: 1, nights: 2 },
    { city: 'Unknown day' },
  ] };
  const result = selectPartnerItinerary(product, null);
  assert.deepEqual(result.map((day) => day.dayNumber), [1, 2, 7]);
  assert.equal(result[0].descriptionHeader, 'Hanoi');
  assert.equal(result[0].cityVisits.length, 1);
  assert.equal(result[0].cityVisits[0].nights, 2);
  assert.equal(result[1].descriptionHeader, 'Halong Bay Cruise');
  assert.equal(result[2].descriptionHeader, 'Cu Chi → Ho Chi Minh City');
  assert.equal(result[2].cityVisits[0].nights, 0);
  const detailed = [{ dayNumber: 1, descriptionHeader: 'Confirmed schedule' }];
  assert.deepEqual(selectPartnerItinerary(product, { tourItineraryDetails: detailed }), detailed);
  assert.deepEqual(selectPartnerItinerary({ ...product, defaultItineraryData: detailed }, null), detailed);
});

test('nested city visits accept numeric string days and skip invalid assignments', () => {
  const result = selectPartnerItinerary({ citiesVisitedData: [
    { day: '3', citiesVisitedDetails: [{ cityName: 'Sydney', nights: '2' }, { cityName: 'Manly', nights: '0' }] },
    { city: 'Invalid', day: -1 }, { city: 'Invalid', day: 1.5 }, { day: 4 },
  ] }, null);
  assert.equal(result.length, 1);
  assert.equal(result[0].dayNumber, 3);
  assert.deepEqual(result[0].cityVisits.map((city) => city.nights), [2, 0]);
});

test('day summary is built only from partner facts', async () => {
  const { daySummary } = await import('./tourItinerary.js');
  assert.equal(daySummary(['Bangkok', 'Pattaya'], [{ from: 'Bangkok', to: 'Pattaya', distance: '147 Kms', time: '2-3 Hrs' }], 'Pattaya'),
    'Travel from Bangkok to Pattaya (147 Kms, approx. 2-3 Hrs). Overnight stay in Pattaya.');
  assert.equal(daySummary(['Pattaya'], [], 'Pattaya'), 'Explore Pattaya. Overnight stay in Pattaya.');
  assert.equal(daySummary(['Jaipur'], [], ''), 'Final day of the tour in Jaipur.');
});
