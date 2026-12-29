const fs   = require('fs');
const path = require('path');
const FooterLink = require('../models/FooterLink');

const TABS = ['india', 'world', 'tourism'];
const SORT = { tab: 1, headingOrder: 1, heading: 1, order: 1, label: 1 };

const slugify = (text) => String(text || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const searchFromLabel = (label) => String(label || '')
  .replace(/\bTour Packages\b|\bPackages\b|\bTourism\b/gi, '').replace(/[-&]/g, ' ').replace(/\s+/g, ' ').trim();

const uniqueSlug = async (base, ignoreId) => {
  const root = slugify(base) || 'destination';
  for (let n = 1; ; n += 1) {
    const slug = n === 1 ? root : `${root}-${n}`;
    const clash = await FooterLink.findOne({ slug, ...(ignoreId ? { _id: { $ne: ignoreId } } : {}) }).lean();
    if (!clash) return slug;
  }
};

const removeFile = (image) => {
  if (image && image.startsWith('/uploads/footer-links/')) fs.unlink(path.join(__dirname, '../../', image), () => {});
};

const toBool = (value, fallback) => (value === undefined ? fallback : value === true || value === 'true');
const toNumber = (value, fallback = 0) => (value === undefined || value === '' ? fallback : Number(value) || 0);

// Fields an admin may set (multipart form or JSON).
const readFields = (body) => {
  const data = {};
  if (body.tab !== undefined) data.tab = String(body.tab);
  if (body.heading !== undefined) data.heading = String(body.heading).trim();
  if (body.label !== undefined) data.label = String(body.label).trim();
  if (body.searchTerm !== undefined) data.searchTerm = String(body.searchTerm).trim();
  if (body.region !== undefined) data.region = body.region === 'world' ? 'world' : 'india';
  if (body.description !== undefined) data.description = String(body.description);
  if (body.headingOrder !== undefined) data.headingOrder = toNumber(body.headingOrder);
  if (body.order !== undefined) data.order = toNumber(body.order);
  if (body.active !== undefined) data.active = toBool(body.active, true);
  return data;
};

const invalid = (data, partial) => {
  if (!partial || 'tab' in data) if (!TABS.includes(data.tab)) return 'Choose India, World or Tourism.';
  if (!partial || 'heading' in data) if (!data.heading) return 'Heading is required.';
  if (!partial || 'label' in data) if (!data.label) return 'Link name is required.';
  return '';
};

// Public: active links (footer + destination pages)
const list = async (_req, res) => {
  try {
    res.json({ success: true, data: await FooterLink.find({ active: true }).sort(SORT) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Admin: everything, including hidden links
const listAll = async (_req, res) => {
  try {
    res.json({ success: true, data: await FooterLink.find().sort(SORT) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getBySlug = async (req, res) => {
  try {
    const link = await FooterLink.findOne({ slug: String(req.params.slug).toLowerCase(), active: true });
    if (!link) return res.status(404).json({ success: false, message: 'Destination not found' });
    res.json({ success: true, data: link });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const data = readFields(req.body);
    const problem = invalid(data, false);
    if (problem) { removeFile(req.file && `/uploads/footer-links/${req.file.filename}`); return res.status(400).json({ success: false, message: problem }); }
    data.slug = await uniqueSlug(req.body.slug || data.label);
    if (!data.searchTerm) data.searchTerm = searchFromLabel(data.label);
    if (data.tab !== 'tourism') data.region = data.tab;
    if (req.file) data.image = `/uploads/footer-links/${req.file.filename}`;
    res.status(201).json({ success: true, data: await FooterLink.create(data) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const link = await FooterLink.findById(req.params.id);
    if (!link) return res.status(404).json({ success: false, message: 'Footer link not found' });
    const data = readFields(req.body);
    const problem = invalid(data, true);
    if (problem) { removeFile(req.file && `/uploads/footer-links/${req.file.filename}`); return res.status(400).json({ success: false, message: problem }); }
    if (req.body.slug !== undefined && slugify(req.body.slug) !== link.slug) data.slug = await uniqueSlug(req.body.slug, link._id);
    const tab = data.tab || link.tab;
    if (tab !== 'tourism') data.region = tab;
    if (req.file) { removeFile(link.image); data.image = `/uploads/footer-links/${req.file.filename}`; }
    else if (toBool(req.body.removeImage, false)) { removeFile(link.image); data.image = ''; }
    Object.assign(link, data);
    res.json({ success: true, data: await link.save() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const link = await FooterLink.findByIdAndDelete(req.params.id);
    if (!link) return res.status(404).json({ success: false, message: 'Footer link not found' });
    removeFile(link.image);
    res.json({ success: true, message: 'Footer link deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Admin: copy the website's current built-in footer links into the database (skips ones already there).
const importLinks = async (req, res) => {
  try {
    const items = Array.isArray(req.body?.links) ? req.body.links.slice(0, 500) : [];
    let created = 0;
    for (const item of items) {
      const data = readFields(item);
      if (invalid(data, false)) continue;
      const exists = await FooterLink.findOne({ tab: data.tab, heading: data.heading, label: data.label }).lean();
      if (exists) continue;
      data.slug = await uniqueSlug(item.slug || data.label);
      if (!data.searchTerm) data.searchTerm = searchFromLabel(data.label);
      if (data.tab !== 'tourism') data.region = data.tab;
      await FooterLink.create(data);
      created += 1;
    }
    res.json({ success: true, created, data: await FooterLink.find().sort(SORT) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { list, listAll, getBySlug, create, update, remove, importLinks, slugify, searchFromLabel };
