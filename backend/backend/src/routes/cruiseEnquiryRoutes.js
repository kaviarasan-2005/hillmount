const router = require('express').Router();
const mongoose = require('mongoose');
const Holiday = require('../models/CustomizedHoliday');
const Enquiry = require('../models/CruiseEnquiry');

async function createEnquiry(req, res) {
  const b = req.body || {};
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  const phone = typeof b.phone === 'string' ? b.phone.trim() : '';
  const email = typeof b.email === 'string' ? b.email.trim() : '';
  const travellers = Number(b.travellers);
  if (!mongoose.isValidObjectId(b.cruiseId) || !name || name.length > 120 ||
      !/^[+\d\s()-]{7,30}$/.test(phone) || phone.replace(/\D/g, '').length < 7 ||
      (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)) ||
      !Number.isInteger(travellers) || travellers < 1 || travellers > 100 ||
      !['Not sure', 'Interior', 'Oceanview', 'Balcony', 'Suite'].includes(b.cabin) ||
      (b.preferredMonth && !/^\d{4}-(0[1-9]|1[0-2])$/.test(b.preferredMonth)) ||
      (b.notes != null && (typeof b.notes !== 'string' || b.notes.length > 2000))) {
    return res.status(400).json({ success: false, message: 'Please check your enquiry details.' });
  }
  try {
    const cruise = await Holiday.findOne({ _id: b.cruiseId, packageType: 'cruise', published: true });
    if (!cruise) return res.status(404).json({ success: false, message: 'This cruise is no longer available.' });
    await Enquiry.create({ cruiseId: cruise._id, cruiseTitle: cruise.title,
      company: cruise.cruise?.company, departureMonth: cruise.cruise?.departureMonth,
      name, phone, email, travellers, cabin: b.cabin,
      preferredMonth: b.preferredMonth || 'Flexible', notes: (b.notes || '').trim() });
    return res.status(201).json({ success: true });
  } catch (error) {
    console.error('[Cruise enquiry]', error.message);
    return res.status(500).json({ success: false, message: 'Unable to save your enquiry. Please try again.' });
  }
}
router.post('/', createEnquiry);
module.exports = router;
module.exports.createEnquiry = createEnquiry;
