const ServicePage = require('../models/ServicePage');
const SERVICE_SLUGS = ['passport', 'visa', 'ticket', 'hotel', 'insurance', 'currency', 'packages'];

const getService = async (req, res) => {
  if (!SERVICE_SLUGS.includes(req.params.slug)) return res.status(404).json({ success: false, message: 'Service not found' });
  try {
    const doc = await ServicePage.findOne({ slug: req.params.slug });
    res.json({ success: true, data: doc || { slug: req.params.slug, content: '' } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const saveService = async (req, res) => {
  if (!SERVICE_SLUGS.includes(req.params.slug)) return res.status(404).json({ success: false, message: 'Service not found' });
  const { content } = req.body || {};
  if (typeof content !== 'string' || !content.replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').trim()) {
    return res.status(400).json({ success: false, message: 'Please enter the service content.' });
  }
  try {
    const doc = await ServicePage.findOneAndUpdate(
      { slug: req.params.slug },
      { $set: { content } },
      { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true },
    );
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getService, saveService };
