import test from 'node:test';
import assert from 'node:assert/strict';
import { FOOTER_SECTIONS, TOURISM_DESTINATIONS } from '../data/footerNavigation.js';
import { footerDestination, shouldShowFooterNewsletter } from './footerLinks.js';
import { matchesDestination, matchesWorldPackage } from './tourFilters.js';

const tabs = Object.fromEntries(FOOTER_SECTIONS.map((tab) => [tab.id, tab]));
const links = (tab) => tabs[tab].columns.flatMap((column) => column.links);
const href = (tab, label) => links(tab).find((link) => link.label === label)?.href;

test('every visible footer link points to a real application destination', () => {
  const allowed = ['/about-us', '/testimonials', '/contact', '/blog', '/careers', '/services', '/india-tours', '/world-tours', '/tourism', '/speciality-tours', '/personalised-holidays', '/tailor-made-holidays', '/cruise', '/short-stay', '/day-outing', '/mice', '/explore-destinations', '/faq', '/privacy-policy', '/terms-conditions', '/sitemap'];
  for (const tab of FOOTER_SECTIONS) for (const column of tab.columns) for (const link of column.links) {
    const path = new URL(link.href, 'https://example.test').pathname;
    assert.notEqual(link.href, '#', link.label);
    assert.ok(allowed.some((route) => path === route || path.startsWith(`${route}/`)), `${link.label}: ${path}`);
  }
});

test('India and World package links carry the correct destination filters', () => {
  assert.equal(href('india', 'Kashmir Tour Packages'), '/india-tours?search=Kashmir');
  assert.equal(href('india', 'Andaman & Nicobar Packages'), '/india-tours?search=Andaman');
  assert.equal(href('india', 'Odisha Tour Packages'), '/india-tours?search=Odisha');
  assert.equal(href('world', 'Paris Tour Packages'), '/world-tours?search=Paris');
  assert.equal(href('world', 'Australia & NZ Packages'), '/world-tours?search=Australia%20New%20Zealand');
});

test('every Tourism destination resolves to its own correctly scoped page', () => {
  const tourismLinks = links('tourism').filter((link) => link.href.startsWith('/tourism/'));
  assert.equal(tourismLinks.length, TOURISM_DESTINATIONS.length);
  for (const link of tourismLinks) assert.ok(TOURISM_DESTINATIONS.some((place) => link.href === `/tourism/${place.slug}` && place.query));
  assert.equal(TOURISM_DESTINATIONS.find((place) => place.slug === 'maharashtra').region, 'india');
  assert.equal(TOURISM_DESTINATIONS.find((place) => place.slug === 'paris').region, 'world');
  assert.equal(href('tourism', 'India Tourism'), '/india-tours');
  assert.equal(href('tourism', 'World Tourism'), '/world-tours');
});

test('speciality and curated holiday footer entries open their specific routes', () => {
  assert.equal(href('speciality', "Womens' Special Tour Packages"), '/speciality-tours?category=women');
  assert.equal(href('speciality', "Seniors' Special Tour Packages"), '/speciality-tours?category=senior');
  assert.equal(href('speciality', 'Day Out'), '/day-outing');
  assert.equal(href('speciality', 'Weekend Getaway'), '/short-stay');
  assert.equal(href('speciality', 'Tailor Made Holidays'), '/tailor-made-holidays');
});

test('destination spelling variants used in the footer match package data', () => {
  assert.equal(footerDestination('Madhya-Pradesh Tourism'), 'Madhya Pradesh');
  assert.equal(matchesDestination('Orissa heritage', 'Odisha'), true);
  assert.equal(matchesDestination('Mysuru palaces', 'Mysore'), true);
  assert.equal(matchesWorldPackage({ title: 'Vienna and Prague', visits: [] }, 'Central Europe'), true);
});

test('shared footer reviews/blogs/newsletter strip renders on inner pages without duplicating inline pages', () => {
  for (const path of ['/speciality-tours', '/personalised-holidays', '/tailor-made-holidays', '/short-stay', '/day-outing', '/day-outing/palm-grove', '/cruise', '/season/123', '/destinations/kerala-tour-packages', '/explore-destinations', '/mice', '/about-us', '/contact', '/faq', '/blog', '/blog/kerala']) {
    assert.equal(shouldShowFooterNewsletter(path), true, path);
  }
  for (const path of ['/', '/india-tours', '/world-tours', '/tourism/kerala', '/tour-package/EUGJ', '/personalised-holidays/swiss-escape', '/cruise/ocean-liner']) {
    assert.equal(shouldShowFooterNewsletter(path), false, path);
  }
});
