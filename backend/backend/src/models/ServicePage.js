const mongoose = require('mongoose');

const servicePageSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, enum: ['passport', 'visa', 'ticket', 'hotel', 'insurance', 'currency', 'packages'] },
  content: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('ServicePage', servicePageSchema);
