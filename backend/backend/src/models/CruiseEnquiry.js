const mongoose = require('mongoose');

module.exports = mongoose.model('CruiseEnquiry', new mongoose.Schema({
  cruiseId: { type: mongoose.Schema.Types.ObjectId, ref: 'CustomizedHoliday', required: true },
  cruiseTitle: { type: String, required: true },
  company: String,
  departureMonth: String,
  name: { type: String, required: true, trim: true, maxlength: 120 },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  email: { type: String, trim: true, maxlength: 254, default: '' },
  travellers: { type: Number, min: 1, max: 100, required: true },
  preferredMonth: { type: String, default: 'Flexible' },
  cabin: { type: String, enum: ['Not sure', 'Interior', 'Oceanview', 'Balcony', 'Suite'] },
  notes: { type: String, maxlength: 2000, default: '' },
}, { timestamps: true }));
