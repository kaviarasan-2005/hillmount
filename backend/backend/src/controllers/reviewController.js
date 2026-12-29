const fs   = require('fs');
const path = require('path');
const Review = require('../models/Review');
const peopleDirectory = require('../utils/people');

const reviewerFields = (review, people = []) => {
  const data = review.toObject();
  const member = data.reviewerMember;
  const person = member?.name ? member : people.find((person) => peopleDirectory.nameKey(person.name) === peopleDirectory.nameKey(data.reviewer));
  if (person) {
    if (member?.name) data.reviewer = member.name;
    data.reviewerImage = person.image || '';
  }
  return data;
};

const resolveReviewer = async (body) => {
  if (!body.reviewerMember && !body.reviewerAuthor) return null;
  const person = await peopleDirectory.resolvePerson({ memberId: body.reviewerMember, name: body.reviewerAuthor });
  if (!person) { const error = new Error('Select a valid team member or blog author'); error.status = 400; throw error; }
  return person;
};

const getAll = async (req, res) => {
  try {
    const filter = req.query.all === '1' ? {} : { active: true };
    const reviews = await Review.find(filter).sort({ createdAt: -1 }).populate('reviewerMember', 'name image');
    const people = await peopleDirectory.listPeople();
    res.json({ success: true, data: reviews.map((review) => reviewerFields(review, people)) });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id).populate('reviewerMember', 'name image');
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, data: reviewerFields(review, await peopleDirectory.listPeople()) });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { rating, category, destination, text, reviewer, date, active } = req.body;
    if (!rating || !category || !destination || !text || !reviewer || !date)
      return res.status(400).json({ success: false, message: 'rating, category, destination, text, reviewer and date are required' });

    const person = await resolveReviewer(req.body);
    const image = req.file ? `/uploads/reviews/${req.file.filename}` : '';

    const review = await Review.create({
      rating: Number(rating),
      category, destination, text, reviewer: person?.name || reviewer, date,
      reviewerMember: person?.memberId || null,
      image,
      active: active === 'false' || active === false ? false : true,
    });
    res.status(201).json({ success: true, data: reviewerFields(review, await peopleDirectory.listPeople()) });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const { reviewerMember, reviewerAuthor, rating, category, destination, text, reviewer, date, active } = req.body;
    const updates = { rating, category, destination, text, reviewer, date, active };
    Object.keys(updates).forEach((key) => { if (updates[key] === undefined) delete updates[key]; });
    const person = await resolveReviewer(req.body);
    if ('reviewerMember' in req.body || 'reviewerAuthor' in req.body) updates.reviewerMember = person?.memberId || null;
    if (person) updates.reviewer = person.name;
    if ('rating' in updates) updates.rating = Number(updates.rating);
    if ('active' in updates) updates.active = updates.active === 'true' || updates.active === true;

    const review = await Review.findByIdAndUpdate(req.params.id, updates, { returnDocument: 'after', runValidators: true }).populate('reviewerMember', 'name image');
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, data: reviewerFields(review, await peopleDirectory.listPeople()) });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    if (review.image) {
      const abs = path.join(__dirname, '../../', review.image);
      fs.unlink(abs, () => {});
    }
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const toggleActive = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    review.active = !review.active;
    await review.save();
    res.json({ success: true, data: reviewerFields(review, await peopleDirectory.listPeople()) });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// ── Public testimonial submission (/customer-testimonial) ────────────────────
// Published immediately; admins can hide or delete it from the Testimonials manager.
const PUBLIC_LIMITS = { reviewer: 80, destination: 80, category: 60, text: 2000, date: 30 };
const clean = (value) => String(value ?? '').replace(/<[^>]*>/g, '').trim();

const validatePublic = (req, res, next) => {
  const body = req.body || {};
  if (clean(body.website)) return res.status(201).json({ success: true }); // honeypot: bots fill hidden field
  const data = {
    reviewer: clean(body.reviewer), destination: clean(body.destination), category: clean(body.category),
    text: clean(body.text), date: clean(body.date), rating: Number(body.rating),
  };
  if (!data.reviewer || !data.destination || !data.category || !data.text || !data.date)
    return res.status(400).json({ success: false, message: 'Please fill in your name, destination, tour type, travel month and testimonial.' });
  if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5)
    return res.status(400).json({ success: false, message: 'Please choose a rating from 1 to 5.' });
  for (const [key, max] of Object.entries(PUBLIC_LIMITS))
    if (data[key].length > max) return res.status(400).json({ success: false, message: `${key} is too long (max ${max} characters).` });
  if (data.text.length < 20) return res.status(400).json({ success: false, message: 'Please write at least 20 characters about your trip.' });
  req.publicReview = data;
  next();
};

const createPublic = async (req, res) => {
  try {
    const image = req.file ? `/uploads/reviews/${req.file.filename}` : '';
    await Review.create({ ...req.publicReview, image, active: true });
    res.status(201).json({ success: true, message: 'Thank you! Your testimonial is now live on our Testimonials page.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not save your testimonial. Please try again.' });
  }
};

module.exports = { getAll, getOne, create, update, remove, toggleActive, validatePublic, createPublic };
