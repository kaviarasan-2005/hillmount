import test from 'node:test';
import assert from 'node:assert/strict';
import { selectBlogs, selectReviews } from './blogSelection.js';
import { matchesSpeciality, specialityLink } from './specialityTours.js';

test('Nepal pages exclude unrelated World blogs and accept a matching city story', () => {
  const blogs = [
    { slug: 'australia', destination: 'Australia', title: 'Queensland', published: true },
    { slug: 'nepal', destination: 'Kathmandu', title: 'A Nepal guide', published: true },
    { slug: 'draft', destination: 'Nepal', published: false },
  ];
  assert.deepEqual(selectBlogs(blogs, { region: 'World', destination: 'Nepal' }).map((blog) => blog.slug), ['nepal']);
  assert.deepEqual(selectBlogs(blogs, { region: 'World', destination: 'Japan' }).map((blog) => blog.slug), ['australia']);
});

test('reviews use destination matches first, then available published reviews if none match', () => {
  const reviews = [
    { destination: 'Switzerland', text: 'A lovely trip', active: true },
    { destination: 'Nepal', text: 'A great outing', active: true },
    { destination: 'Nepal', text: 'Hidden', active: false },
  ];
  assert.deepEqual(selectReviews(reviews, { destination: 'Nepal' }), [reviews[1]]);
  assert.deepEqual(selectReviews(reviews, { destination: 'Japan' }), reviews.slice(0, 2));
});

test('each speciality menu choice has a distinct filter destination and matches relevant tours', () => {
  assert.equal(specialityLink('Honeymoon Special'), '/speciality-tours?category=honeymoon');
  assert.equal(specialityLink('Senior Special'), '/speciality-tours?category=senior');
  assert.equal(specialityLink('Short Stay'), '/speciality-tours?category=short');
  assert.equal(specialityLink('Short Tour'), '/speciality-tours?category=short');
  assert.equal(specialityLink("Women's Special"), '/speciality-tours?category=women');
  assert.equal(specialityLink('Family Tours'), '/speciality-tours?category=family');
  assert.equal(matchesSpeciality({ days: 5, title: 'Kerala' }, 'short'), true);
  assert.equal(matchesSpeciality({ days: 6, title: 'Kerala' }, 'short'), false);
  assert.equal(matchesSpeciality({ title: 'Short getaway' }, 'short'), false);
  assert.equal(matchesSpeciality({ title: 'Bali Break', interests: ['Honeymoon'] }, 'honeymoon'), true);
  assert.equal(matchesSpeciality({ title: 'Women’s Special' }, 'women'), true);
  assert.equal(matchesSpeciality({ title: 'Family holiday' }, 'honeymoon'), false);
  assert.equal(matchesSpeciality({ title: 'Best of Europe', days: 8 }, 'family'), true);
  assert.equal(matchesSpeciality({ title: 'Kerala Short Break', days: 4 }, 'family'), true);
  assert.equal(matchesSpeciality({ title: 'Bali Break', interests: ['Honeymoon'] }, 'family'), false);
  assert.equal(matchesSpeciality({ title: 'Women’s Special Europe' }, 'family'), false);
  assert.equal(matchesSpeciality({ title: 'Dubai Escape', subCategories: [{ subCategoryName: "Women's Special" }] }, 'family'), false);
  assert.equal(matchesSpeciality({ title: "Seniors' Special Kerala" }, 'family'), false);
});
