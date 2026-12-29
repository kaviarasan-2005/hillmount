import test from 'node:test';
import assert from 'node:assert/strict';
import { cruiseMessage, cruiseMonth, matchesCruise } from './cruises.js';
const cruise = { title: 'Mediterranean Discovery', destination: 'Mediterranean', nights: 7, cruise: { company: 'Royal Caribbean', departureMonth: '2027-05' } };
test('WhatsApp enquiry matches the requested message exactly', () => {
  assert.equal(cruiseMessage(cruise, { name: 'Ramaswamy', phone: '9994666522', email: 'ram@hillmountholidays.com', travellers: 2, preferredMonth: '', cabin: 'Interior', notes: '' }),
    'Hello HillMount Holidays, I would like to enquire about a cruise holiday.\nCruise: Mediterranean Discovery (Royal Caribbean, May 2027)\nName: Ramaswamy\nPhone: 9994666522\nEmail: ram@hillmountholidays.com\nTravellers: 2\nPreferred month: Flexible\nCabin: Interior\nNotes: None');
});
test('cruise filters combine destination, month, company and duration', () => {
  assert.equal(matchesCruise(cruise, { destination: 'Mediterranean', company: 'Royal Caribbean', month: '2027-05', duration: 'week' }), true);
  for (const filter of [{ destination: 'Asia' }, { company: 'MSC Cruises' }, { month: '2027-06' }, { duration: 'short' }, { duration: 'long' }]) assert.equal(matchesCruise(cruise, filter), false);
  assert.equal(matchesCruise(cruise, {}), true);
  assert.equal(matchesCruise({ nights: 5 }, { duration: 'short' }), true);
  assert.equal(matchesCruise({ nights: 10 }, { duration: 'long' }), true);
  assert.equal(cruiseMonth('2027-13'), 'To be confirmed');
});
