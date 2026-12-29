const canonicalQueries = {
  'andaman nicobar': 'Andaman',
  'leh ladakh': 'Ladakh',
  'sikkim darjeeling': 'Sikkim',
  orrisa: 'Odisha',
  orissa: 'Odisha',
  'rann of kutch': 'Kutch',
  'central eastern europe': 'Central Europe',
  'australia nz': 'Australia New Zealand',
};

export function footerDestination(label) {
  const destination = label.replace(/\bTour Packages\b|\bPackages\b|\bTourism\b/gi, '').replace(/[-&]/g, ' ').replace(/\s+/g, ' ').trim();
  const key = destination.toLowerCase();
  return canonicalQueries[key] || destination;
}

export const tourismSlug = (destination) => destination.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function footerHref(tab, heading, link) {
  if (link.href && link.href !== '#') return link.href;
  const label = link.label;
  if (tab === 'speciality') {
    if (/women/i.test(label)) return '/speciality-tours?category=women';
    if (/senior/i.test(label)) return '/speciality-tours?category=senior';
    if (/honeymoon/i.test(label)) return '/speciality-tours?category=honeymoon';
    if (/family/i.test(label)) return '/speciality-tours?category=family';
    return { 'Tailor Made Holidays': '/tailor-made-holidays', Cruise: '/cruise', 'Weekend Getaway': '/short-stay', 'Day Out': '/day-outing' }[label] || '/speciality-tours';
  }
  if (tab === 'tourism') {
    if (label === 'India Tourism') return '/india-tours';
    if (label === 'World Tourism') return '/world-tours';
    return `/tourism/${tourismSlug(footerDestination(label))}`;
  }
  const path = tab === 'india' ? '/india-tours' : '/world-tours';
  return `${path}?search=${encodeURIComponent(footerDestination(label))}`;
}

const INLINE_NEWSLETTER_ROUTES = [
  /^\/$/,
  /^\/india-tours\/?$/i,
  /^\/world-tours\/?$/i,
  /^\/tourism\/[^/]+\/?$/i,
  /^\/tour-package(\/[^/]+)?\/?$/i,
  /^\/(?:personalised-holidays|tailor-made-holidays|speciality-tours|short-stay|cruise|mice-tour)\/[^/]+\/?$/i,
];

/**
 * Show the shared 3-column reviews / blogs / newsletter strip above the footer on
 * inner pages that do not already render their own page-level strip (or Home).
 */
export function shouldShowFooterNewsletter(pathname = '/') {
  const normalized = pathname || '/';
  return !INLINE_NEWSLETTER_ROUTES.some((pattern) => pattern.test(normalized));
}
