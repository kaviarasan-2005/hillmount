const test = require('node:test');
const assert = require('node:assert/strict');
const CustomizedHoliday = require('../models/CustomizedHoliday');
const { create, update, getByTourCode, getBySlug } = require('./customizedHolidayController');

function response() {
  return { statusCode: 200, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } };
}

test('day outing creation preserves zero nights, complimentary infants, facilities and schedule', async (t) => {
  t.mock.method(CustomizedHoliday, 'findOne', async () => null);
  t.mock.method(CustomizedHoliday, 'create', async (data) => {
    const document = new CustomizedHoliday(data);
    await document.validate();
    return document;
  });
  const res = response();
  const details = { experience: 'Corporate', pool: false, meals: true, childPrice: 899, infantPrice: 0, checkIn: '09:00 AM', hiTea: '04:00 PM', agePolicy: 'Children: 5–12 years', pricingNote: 'Taxes confirmed with enquiry' };
  await create({ body: { title: 'A team outing', packageType: 'day-outing', days: '1', nights: '0', price: '1499', dayOuting: JSON.stringify(details) } }, res);
  assert.equal(res.statusCode, 201);
  const saved = res.body.data.toObject();
  assert.equal(saved.nights, 0);
  assert.equal(saved.dayOuting.infantPrice, 0);
  assert.equal(saved.dayOuting.pool, false);
  assert.equal(saved.dayOuting.checkIn, '09:00 AM');
  assert.equal(saved.dayOuting.agePolicy, details.agePolicy);
  assert.equal(saved.dayOuting.pricingNote, details.pricingNote);
});

test('day outing edits retain unconfirmed prices as null instead of complimentary', async (t) => {
  let saved;
  t.mock.method(CustomizedHoliday, 'findByIdAndUpdate', async (_id, data) => { saved = data; return data; });
  const res = response();
  await update({ params: { id: 'outing' }, body: { dayOuting: JSON.stringify({ childPrice: null, infantPrice: null, pool: null }) } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(saved.dayOuting.childPrice, null);
  assert.equal(saved.dayOuting.pool, null);
});

test('package creation persists ordered activity rows, notes and hotel cost groups', async (t) => {
  t.mock.method(CustomizedHoliday, 'findOne', async () => null);
  t.mock.method(CustomizedHoliday, 'create', async (data) => {
    const document = new CustomizedHoliday(data);
    await document.validate();
    return document;
  });
  const itinerary = [{ dayLabel: 'Day 04', date: 'Tuesday, 02 March 2027', title: 'Tsomgo Lake and New Baba Mandir', summary: 'Approx. 120 km round trip', activities: [{ attraction: 'Tsomgo Lake', experience: 'Glacial lake', duration: '45-60 min' }, { attraction: 'New Baba Mandir', experience: 'Memorial shrine', duration: '30-45 min' }], optionalNote: 'Nathula permit subject to confirmation', travelNote: 'Vehicle restrictions apply' }];
  const hotelOptions = [{ category: 'Premium 4*', pricePerAdult: 44505, occupancy: 'double', minimumGuests: 10, notes: 'Subject to availability', rows: [{ stay: 'Darjeeling', dates: '27 Feb - 01 Mar', hotel: 'Crescent Resort', alternativeHotel: 'or Similar', rooms: '5 Deluxe Rooms', meals: 'Breakfast + Dinner' }, { stay: 'Gangtok', dates: '01 Mar - 04 Mar', hotel: 'Lemon Tree Gangtok', rooms: '5 Superior Double Rooms', meals: 'Breakfast + Dinner' }] }];
  const res = response();
  await create({ body: { title: 'Mountain itinerary', tourCode: ' shnp2 ', itinerary: JSON.stringify(itinerary), hotelOptions: JSON.stringify(hotelOptions) } }, res);
  assert.equal(res.statusCode, 201);
  const data = res.body.data.toObject();
  assert.equal(data.tourCode, 'SHNP2');
  assert.deepEqual(data.itinerary[0].activities.map((row) => row.attraction), ['Tsomgo Lake', 'New Baba Mandir']);
  assert.equal(data.itinerary[0].travelNote, itinerary[0].travelNote);
  assert.equal(data.itinerary[0].optionalNote, itinerary[0].optionalNote);
  assert.equal(data.hotelOptions[0].pricePerAdult, 44505);
  assert.equal(data.hotelOptions[0].minimumGuests, 10);
  assert.deepEqual(data.hotelOptions[0].rows.map((row) => row.stay), ['Darjeeling', 'Gangtok']);
});

test('edited activity tables and both day notes survive saving and public detail retrieval', async (t) => {
  let saved;
  t.mock.method(CustomizedHoliday, 'findByIdAndUpdate', async (_id, data, options) => {
    assert.equal(options.runValidators, true);
    saved = new CustomizedHoliday({ title: 'Personalised mountain trip', slug: 'mountain-trip', packageType: 'customized', published: true, ...data });
    await saved.validate();
    return saved;
  });
  t.mock.method(CustomizedHoliday, 'findOne', async (query) => {
    assert.deepEqual(query, { slug: 'mountain-trip', published: true });
    return saved;
  });
  const itinerary = [{ dayLabel: 'Day 2', title: 'Mountain sightseeing', activities: [
    { attraction: 'Lake', experience: 'Scenic lake visit', duration: '45 minutes' },
    { attraction: 'Temple', experience: 'Cultural visit', duration: '30 minutes' },
  ], optionalNote: 'Optional pass excursion: subject to permits.', travelNote: 'Carry warm clothing.' }];
  const edit = response();
  await update({ params: { id: 'holiday' }, body: { itinerary: JSON.stringify(itinerary) } }, edit);
  assert.equal(edit.statusCode, 200);
  const publicPage = response();
  await getBySlug({ params: { slug: 'mountain-trip' } }, publicPage);
  assert.equal(publicPage.body.success, true);
  const day = publicPage.body.data.toObject().itinerary[0];
  assert.deepEqual(day.activities.map(({ attraction, experience, duration }) => ({ attraction, experience, duration })), itinerary[0].activities);
  assert.equal(day.optionalNote, itinerary[0].optionalNote);
  assert.equal(day.travelNote, itinerary[0].travelNote);
});

test('tour code detail lookups use only published records for the exact normalized code', async (t) => {
  let lookup;
  t.mock.method(CustomizedHoliday, 'findOne', (query) => { lookup = query; return { sort: async () => ({ tourCode: 'SHNP2', hotelOptions: [{ category: 'Premium' }] }) }; });
  const res = response();
  await getByTourCode({ params: { code: 'shnp2' } }, res);
  assert.deepEqual(lookup, { tourCode: 'SHNP2', published: true });
  assert.equal(res.body.data.hotelOptions[0].category, 'Premium');
});

test('partner tours without published custom content return a successful empty overlay', async (t) => {
  t.mock.method(CustomizedHoliday, 'findOne', (query) => {
    assert.deepEqual(query, { tourCode: 'ASJD', published: true });
    return { sort: async () => null };
  });
  const res = response();
  await getByTourCode({ params: { code: 'ASJD' } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { success: true, data: null });
});

test('optional tour overlays still report invalid codes and database failures', async (t) => {
  t.mock.method(CustomizedHoliday, 'findOne', () => {
    throw new Error('Database unavailable');
  });
  const invalid = response();
  await getByTourCode({ params: { code: 'invalid code!' } }, invalid);
  assert.equal(invalid.statusCode, 400);
  const failed = response();
  await getByTourCode({ params: { code: 'ASJD' } }, failed);
  assert.equal(failed.statusCode, 500);
  assert.equal(failed.body.success, false);
});
