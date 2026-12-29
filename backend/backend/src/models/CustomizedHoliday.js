const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
  type:  { type: String, enum: ['heading', 'text', 'list'], default: 'text' },
  text:  { type: String, default: '' },
  items: [{ type: String }],
}, { _id: false });

const amenitySchema = new mongoose.Schema({
  label: { type: String, default: '' },
  icon:  { type: String, default: '' },
}, { _id: false });

const itineraryDaySchema = new mongoose.Schema({
  dayLabel: { type: String, default: '' },
  date:     { type: String, default: '' },
  title:    { type: String, default: '' },
  nights:   { type: Number, default: 0 },
  sections: [sectionSchema],
  amenities:[amenitySchema],
  summary: { type: String, default: '' },
  activities: [{ attraction: String, experience: String, duration: String }],
  optionalNote: { type: String, default: '' },
  travelNote: { type: String, default: '' },
  dressCode: { type: String, default: '' },
}, { _id: false });

const includeItemSchema = new mongoose.Schema({
  icon:  { type: String, default: 'Hotel' },
  label: { type: String, default: '' },
}, { _id: false });

const customizedHolidaySchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  slug:        { type: String, trim: true, index: true, sparse: true },
  tourCode:    { type: String, default: '', trim: true },
  days:        { type: Number, default: 4 },
  nights:      { type: Number, default: 3 },
  states:      { type: Number, default: 1 },
  cities:      { type: Number, default: 1 },
  tags:        { type: [String], default: [] },
  interests:   { type: [String], default: [] },
  destination: { type: String, default: '', trim: true },
  destRow:     { type: [String], default: [] },
  heroImage:   { type: String, default: '' },
  price:       { type: Number, default: 0 },
  highlights:  { type: [String], default: [] },
  itinerary:   [itineraryDaySchema],
  includes:    [includeItemSchema],
  inclusions:  { type: [String], default: [] },
  exclusions:  { type: [String], default: [] },
  tourInfo:    { type: String, default: '' },
  needToKnow:  { type: String, default: '' },
  packageType: { type: String, enum: ['customized', 'speciality', 'short-stay', 'mice', 'cruise', 'day-outing', 'tour-itinerary'], default: 'customized' },
  dayOuting: {
    experience: { type: String, enum: ['Family', 'Corporate', 'Adventure', 'Friends', 'School'], default: 'Family' },
    pool: { type: Boolean, default: null },
    meals: { type: Boolean, default: null },
    childPrice: { type: Number, min: 0, default: null },
    infantPrice: { type: Number, min: 0, default: null },
    checkIn: { type: String, default: '' },
    checkOut: { type: String, default: '' },
    lunch: { type: String, default: '' },
    hiTea: { type: String, default: '' },
    agePolicy: { type: String, default: '' },
    pricingNote: { type: String, default: '' },
  },
  sample: { type: Boolean, default: false },
  cruise: {
    company: { type: String, trim: true, default: '' },
    departureMonth: { type: String, match: /^\d{4}-(0[1-9]|1[0-2])$/, default: undefined },
    embarkation: { type: String, trim: true, default: '' },
    route: { type: [String], default: [] },
  },
  hotelOptions: [{
    starRating: { type: Number, enum: [3, 4, 5], default: undefined },
    category: { type: String, default: '' },
    pricePerAdult: { type: Number, min: 0, default: null },
    occupancy: { type: String, default: 'double' },
    minimumGuests: { type: Number, min: 1, default: null },
    notes: { type: String, default: '' },
    rows: [{ stay: String, dates: String, hotel: String, alternativeHotel: String, rooms: String, meals: String }],
  }],
  published:   { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('CustomizedHoliday', customizedHolidaySchema);
