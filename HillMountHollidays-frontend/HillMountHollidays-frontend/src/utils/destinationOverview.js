import { splitTourPoints } from './tourPoints.js';
import { matchesDestination, normalizeDestination } from './tourFilters.js';

const text = (value) => splitTourPoints(value).join(' ').replace(/\s+/g, ' ').trim();
const unique = (values) => [...new Set(values.filter(Boolean))];

export function destinationSources(packages, destination) {
  const query = normalizeDestination(destination);
  const score = (tour) => normalizeDestination(tour.title).includes(query) ? 3
    : (tour.visits || []).some((visit) => matchesDestination(visit.city || '', destination)) ? 2 : 1;
  return packages.filter((tour) => tour.code).slice().sort((a, b) => score(b) - score(a) || String(a.code).localeCompare(String(b.code))).slice(0, 2);
}

export function destinationOverview(detail, today = new Date().toISOString().slice(0, 10), destination = '') {
  if (!detail) return { paragraphs: [], highlights: [] };
  const current = detail.itineraryData?.find((season) => season.validFrom?.slice(0, 10) <= today && season.validTo?.slice(0, 10) >= today);
  const days = detail.defaultItineraryData?.length ? detail.defaultItineraryData : current?.dailyPrograms || [];
  const descriptive = days.filter((day) => !/airport|arrival|departure|fly back|transfer/i.test(day.descriptionHeader || ''));
  const wholeTourMatches = !destination || matchesDestination(`${detail.productTitle || ''} ${detail.sectorName || ''}`, destination);
  const relevantDays = (descriptive.length ? descriptive : days).filter((day) => wholeTourMatches || matchesDestination(`${day.descriptionHeader || ''} ${text(day.descriptionDetail)}`, destination));
  const paragraphs = unique(relevantDays.map((day) => text(day.descriptionDetail))).filter((value) => value.length > 30);
  const start = days[0]?.validFrom?.slice(0, 10);
  const end = days[0]?.validTo?.slice(0, 10);
  const highlights = unique((detail.sightSeeingData || []).filter((item) => {
    const from = typeof item.validFrom === 'string' ? item.validFrom.slice(0, 10) : null;
    const to = typeof item.validTo === 'string' ? item.validTo.slice(0, 10) : null;
    return (!from || from <= (end || today)) && (!to || to >= (start || today));
  }).flatMap((item) => (item.sightseeingHighlights || []).map(text))).filter((value) => wholeTourMatches || matchesDestination(value, destination));
  return { paragraphs, highlights };
}

export function destinationCities(packages) {
  return unique(packages.flatMap((tour) => (tour.visits || []).map((visit) => visit.city))).slice(0, 8);
}
