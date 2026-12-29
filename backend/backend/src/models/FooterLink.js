const mongoose = require('mongoose');

// One link in the footer's India / World / Tourism tabs, grouped into columns by `heading`.
// Each link opens its own page (/destinations/:slug) showing `image` + `description`,
// followed by the tour packages matching `searchTerm` in `region`.
const footerLinkSchema = new mongoose.Schema(
  {
    tab:          { type: String, enum: ['india', 'world', 'tourism'], required: true },
    heading:      { type: String, required: true, trim: true },   // column, e.g. "North India"
    headingOrder: { type: Number, default: 0 },
    label:        { type: String, required: true, trim: true },   // e.g. "Himachal Tour Packages"
    slug:         { type: String, required: true, unique: true, trim: true, lowercase: true },
    searchTerm:   { type: String, default: '', trim: true },      // e.g. "Himachal"
    region:       { type: String, enum: ['india', 'world'], default: 'india' },
    image:        { type: String, default: '' },
    description:  { type: String, default: '' },
    order:        { type: Number, default: 0 },
    active:       { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FooterLink', footerLinkSchema);
