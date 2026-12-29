import { containsDestination, matchesDestination, DESTINATION_GROUPS } from "./tourFilters.js";

const destinations = (value) => (Array.isArray(value) ? value : [value]).flatMap((item) => String(item || '').split(/[,/&|]+/)).map((item) => item.trim()).filter(Boolean);
const newest = (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);

function matchesRegion(text, region) {
  if (region === 'India') return matchesDestination(text, 'india');
  if (region === 'World') {
    if (matchesDestination(text, 'india')) return false;
    const worldTerms = [...Object.entries(DESTINATION_GROUPS).filter(([key]) => key !== 'india').flatMap(([, terms]) => terms), 'world', 'international', 'maldives', 'sri lanka', 'nepal', 'bhutan', 'china', 'korea', 'taiwan', 'mauritius', 'seychelles'];
    return worldTerms.some((term) => containsDestination(text, term));
  }
  return false;
}

export function selectBlogs(blogs, { region = '', destination = '' } = {}, limit = 3) {
  const queries = destinations(destination);
  const available = blogs.filter((blog) => blog.published !== false && (blog.slug || blog._id));
  const related = available.filter((blog) => {
    if (blog.published === false || !(blog.slug || blog._id)) return false;
    const geography = [blog.destination, blog.city].filter(Boolean).join(' ');
    const text = [geography, blog.title, ...(!geography ? [blog.tag] : [])].filter(Boolean).join(' ');
    if (queries.length) return queries.some((query) => matchesDestination(text, query));
    return region ? matchesRegion(geography || text, region) : true;
  }).sort(newest).slice(0, limit);
  if (related.length) return related;
  // No destination match: prefer a blog from the same region (a World page should not fall back to an India blog).
  const regional = region ? available.filter((blog) => matchesRegion([blog.destination, blog.city, blog.title].filter(Boolean).join(' '), region)) : [];
  return [...(regional.length ? regional : available)].sort(newest).slice(0, 1);
}

export function selectReviews(reviews, { region = '', destination = '' } = {}) {
  const published = reviews.filter((review) => review.active !== false && review.text?.trim());
  const queries = destinations(destination);
  const exact = queries.length ? published.filter((review) => queries.some((query) => matchesDestination(review.destination || '', query))) : [];
  if (exact.length) return exact;
  const regional = region ? published.filter((review) => matchesRegion(review.destination || '', region)) : [];
  return regional.length ? regional : published;
}
