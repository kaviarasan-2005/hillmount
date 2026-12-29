const test = require('node:test');
const assert = require('node:assert/strict');
const Holiday = require('../models/CustomizedHoliday');
const Enquiry = require('../models/CruiseEnquiry');
const { createEnquiry } = require('./cruiseEnquiryRoutes');
const { create, update } = require('../controllers/customizedHolidayController');
const body = { cruiseId: '507f1f77bcf86cd799439011', name: 'Ramaswamy', phone: '9994666522', email: '', travellers: 2, preferredMonth: '', cabin: 'Interior', notes: '' };
function response() { return { code: 200, status(code) { this.code = code; return this; }, json(data) { this.data = data; return this; } }; }
test('cruise details survive package creation and editing', async (t) => {
  const cruise = { company: 'Royal Caribbean', departureMonth: '2027-05', embarkation: 'Barcelona, Spain', route: ['Barcelona', 'Rome', 'Barcelona'] };
  t.mock.method(Holiday, 'findOne', async () => null);
  t.mock.method(Holiday, 'create', async (data) => { const doc = new Holiday(data); await doc.validate(); return doc; });
  t.mock.method(Holiday, 'findByIdAndUpdate', async (_id, data) => data);
  const created = response();
  await create({ body: { title: 'Mediterranean Discovery', packageType: 'cruise', cruise: JSON.stringify(cruise) } }, created);
  assert.equal(created.code, 201);
  assert.deepEqual(created.data.data.cruise.toObject(), cruise);
  const edited = response();
  await update({ params: { id: body.cruiseId }, body: { cruise: JSON.stringify({ ...cruise, company: 'MSC Cruises' }) } }, edited);
  assert.equal(edited.data.data.cruise.company, 'MSC Cruises');
});
test('enquiry stores a trusted cruise snapshot and accepts optional email', async (t) => {
  t.mock.method(Holiday, 'findOne', async (filter) => { assert.equal(filter.published, true); assert.equal(filter.packageType, 'cruise'); return { _id: body.cruiseId, title: 'Mediterranean Discovery', cruise: { company: 'Royal Caribbean', departureMonth: '2027-05' } }; });
  let saved;
  t.mock.method(Enquiry, 'create', async (data) => { saved = data; await new Enquiry(data).validate(); });
  const res = response(); await createEnquiry({ body: { ...body, cruiseTitle: 'spoofed' } }, res);
  assert.equal(res.code, 201); assert.equal(saved.cruiseTitle, 'Mediterranean Discovery'); assert.equal(saved.preferredMonth, 'Flexible');
});
test('invalid enquiries are rejected before database writes', async () => {
  for (const invalid of [{ name: ' ' }, { phone: 'abcdefg' }, { travellers: 0 }, { travellers: 1.5 }, { travellers: 101 }, { email: 'bad' }, { cabin: 'Penthouse' }, { preferredMonth: '2027-13' }, { notes: {} }, { cruiseId: 'invalid' }]) {
    const res = response(); await createEnquiry({ body: { ...body, ...invalid } }, res); assert.equal(res.code, 400);
  }
});
test('unpublished or missing cruises cannot receive enquiries', async (t) => {
  t.mock.method(Holiday, 'findOne', async () => null);
  const res = response(); await createEnquiry({ body }, res); assert.equal(res.code, 404);
});
