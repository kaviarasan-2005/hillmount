const mongoose = require('mongoose');

const adBannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    placement: { type: String, enum: ['promotion', 'home-hero', 'cruise-hero'], default: 'promotion', index: true },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    order: { type: Number, default: 0 },
    mobileImage: { type: String, required: true },
    desktopImage: { type: String, required: true },
    linkUrl: { type: String, default: '' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AdBanner', adBannerSchema);
