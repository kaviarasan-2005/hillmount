const fs   = require('fs');
const path = require('path');
const MiceGallery = require('../models/MiceGallery');
const CustomizedHoliday = require('../models/CustomizedHoliday');
const mongoose = require('mongoose');
const PACKAGE_SUMMARY = 'title slug published packageType destination days nights price heroImage';

const getAll = async (req, res) => {
  try {
    const filter = req.query.all === '1' ? {} : { active: true };
    const images = await MiceGallery.find(filter).sort({ slot: 1, createdAt: -1 }).populate('tourPackage', PACKAGE_SUMMARY);
    res.json({ success: true, data: images });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getDetail = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success: false, message: 'MICE package not found' });
    const image = await MiceGallery.findOne({ _id: req.params.id, active: true }).populate('tourPackage');
    if (!image) return res.status(404).json({ success: false, message: 'MICE package not found' });
    if (image.tourPackage?.published && image.tourPackage.packageType === 'mice') return res.json({ success: true, data: image.tourPackage });
    const nights = image.nights ?? null;
    return res.json({ success: true, data: {
      _id: image._id, slug: `gallery-${image._id}`, packageType: 'mice',
      title: image.label || image.destination || image.alt || 'MICE Experience',
      heroImage: image.imageUrl, destination: image.destination || '',
      destRow: [image.destination].filter(Boolean), days: nights != null ? nights + 1 : null, nights, states: null, cities: null,
      price: image.startingFrom || 0, tourInfo: image.sublabel || '',
      highlights: [], itinerary: [], includes: [], inclusions: [], exclusions: [],
      hotelOptions: [], needToKnow: '', published: true,
    } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const create = async (req, res) => {
  try {
    const { alt, slot, label, sublabel, destination, nights, startingFrom } = req.body;
    if (!slot)     return res.status(400).json({ success: false, message: 'slot is required' });
    if (!req.file) return res.status(400).json({ success: false, message: 'Image file is required' });

    const imageUrl = `/uploads/mice/${req.file.filename}`;
    const image = await MiceGallery.create({
      imageUrl,
      alt:      alt      || '',
      slot,
      label:    label    || '',
      sublabel: sublabel || '',
      destination:  destination || '',
      nights:       nights       !== undefined && nights       !== '' ? Number(nights)       : null,
      startingFrom: startingFrom !== undefined && startingFrom !== '' ? Number(startingFrom) : null,
    });
    res.status(201).json({ success: true, data: image });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const updates = {};
    for (const field of ['alt', 'slot', 'label', 'sublabel', 'destination']) if (field in req.body) updates[field] = req.body[field];
    for (const field of ['nights', 'startingFrom']) if (field in req.body) updates[field] = req.body[field] === '' || req.body[field] == null ? null : Number(req.body[field]);
    if ('tourPackage' in req.body) {
      const id = req.body.tourPackage;
      if (id && (!mongoose.isValidObjectId(id) || !await CustomizedHoliday.exists({ _id: id, packageType: 'mice' }))) return res.status(400).json({ success: false, message: 'Choose a valid MICE package' });
      updates.tourPackage = id || null;
    }
    if (req.file) updates.imageUrl = `/uploads/mice/${req.file.filename}`;
    const image = await MiceGallery.findByIdAndUpdate(req.params.id, updates, { returnDocument: 'after', runValidators: true }).populate('tourPackage', PACKAGE_SUMMARY);
    if (!image) return res.status(404).json({ success: false, message: 'Image not found' });
    res.json({ success: true, data: image });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const image = await MiceGallery.findByIdAndDelete(req.params.id);
    if (!image) return res.status(404).json({ success: false, message: 'Image not found' });
    const abs = path.join(__dirname, '../../', image.imageUrl);
    if (!await CustomizedHoliday.exists({ heroImage: image.imageUrl })) fs.unlink(abs, () => {});
    res.json({ success: true, message: 'Image deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const toggleActive = async (req, res) => {
  try {
    const image = await MiceGallery.findById(req.params.id);
    if (!image) return res.status(404).json({ success: false, message: 'Image not found' });
    image.active = !image.active;
    await image.save();
    await image.populate('tourPackage', PACKAGE_SUMMARY);
    res.json({ success: true, data: image });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getDetail, getAll, create, update, remove, toggleActive };
