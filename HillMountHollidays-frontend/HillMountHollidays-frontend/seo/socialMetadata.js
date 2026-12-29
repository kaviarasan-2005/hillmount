export const SITE_URL = 'https://www.hillmountholidays.com';
const BRAND = 'HillMount Holidays';

// These pages get real HTML files at build time, so previews do not depend on JavaScript.
export const SOCIAL_PAGES = {
  '/': ['India & International Holiday Packages', 'Explore India and world tour packages, personalised holidays, day outings and corporate travel with HillMount Holidays.'],
  '/speciality-tours': ['Speciality Tour Packages', "Discover honeymoon, senior, women's special and family tour packages with HillMount Holidays. Find a journey for your special moments.", 'speciality'],
  '/india-tours': ['India Tour Packages', 'Discover India with HillMount Holidays. Explore destinations, itineraries and tour packages for your next holiday.'],
  '/world-tours': ['World Tour Packages', 'Explore international destinations and world tour packages with HillMount Holidays. Plan your next journey with us.'],
  '/personalised-holidays': ['Personalised Holidays', 'Choose a tailor-made holiday, a weekend getaway or a day outing with HillMount Holidays.'],
  '/tailor-made-holidays': ['Tailor Made Holiday Packages', 'Create a holiday around your interests. Explore tailor-made itineraries and travel experiences with HillMount Holidays.'],
  '/explore-destinations': ['Explore Destinations & Tour Categories', 'Choose India group tours, world group tours, speciality group tours, tailor made holidays or weekend getaways with HillMount Holidays.'],
  '/day-outing': ['Day Outing Packages', 'Plan a day out with family, friends or colleagues. Explore day outing destinations and experiences with HillMount Holidays.'],
  '/short-stay': ['Short Stay Holiday Packages', 'Make time for a break. Explore short stays and quick holiday escapes with HillMount Holidays.'],
  '/cruise': ['Cruise Holiday Packages', 'Explore cruise holiday experiences and plan your next voyage with HillMount Holidays.'],
  '/mice': ['MICE & Corporate Travel', 'Plan meetings, incentives, conferences and corporate events with HillMount Holidays. Explore our corporate travel experiences.'],
  '/blog': ['Travel Blogs & Destination Guides', 'Discover travel stories, destination guides and holiday inspiration from HillMount Holidays.'],
  '/about-us': ['About Us', 'Meet HillMount Holidays and discover the people behind your travel experiences.'],
  '/contact': ['Contact Us', 'Get in touch with HillMount Holidays for holiday planning, tour packages and travel enquiries.'],
  '/faq': ['Frequently Asked Questions', 'Find answers to common questions about bookings, travel and holiday packages with HillMount Holidays.'],
  '/testimonials': ['Traveller Reviews', 'Read traveller reviews and holiday experiences with HillMount Holidays.'],
  '/privacy-policy': ['Privacy Policy', 'Read the HillMount Holidays privacy policy.'],
  '/terms-conditions': ['Terms & Conditions', 'Read the terms and conditions for travel with HillMount Holidays.'],
  '/careers': ['Careers', 'Explore career opportunities at HillMount Holidays.'],
  '/sitemap': ['Site Map', 'Find destinations, tours and travel services from HillMount Holidays.'],
};

export function getSocialMetadata(requestPath = '/') {
  const url = new URL(requestPath, SITE_URL);
  const pathname = url.pathname === '/index.html' ? '/' : (url.pathname.replace(/\/+$/, '') || '/');
  const [heading, description, image = 'holidays'] = SOCIAL_PAGES[pathname] || SOCIAL_PAGES['/'];
  return {
    title: `${heading} | ${BRAND}`,
    description,
    url: `${SITE_URL}${pathname === '/' ? '/' : pathname}`,
    image: `${SITE_URL}/social/${image}.jpg`,
    imageAlt: image === 'speciality' ? 'Speciality holidays with HillMount Holidays' : 'A mountain holiday with HillMount Holidays',
  };
}

const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function renderSocialMetadata(metadata) {
  const tags = [
    ['name', 'description', metadata.description],
    ['property', 'og:site_name', BRAND],
    ['property', 'og:type', 'website'],
    ['property', 'og:locale', 'en_IN'],
    ['property', 'og:title', metadata.title],
    ['property', 'og:description', metadata.description],
    ['property', 'og:url', metadata.url],
    ['property', 'og:image', metadata.image],
    ['property', 'og:image:secure_url', metadata.image],
    ['property', 'og:image:type', 'image/jpeg'],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', metadata.imageAlt],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', metadata.title],
    ['name', 'twitter:description', metadata.description],
    ['name', 'twitter:image', metadata.image],
    ['name', 'twitter:image:alt', metadata.imageAlt],
  ];
  return `<title>${escape(metadata.title)}</title>\n<link rel="canonical" href="${escape(metadata.url)}" />\n` + tags.map(([attr, name, content]) => `<meta ${attr}="${name}" content="${escape(content)}" />`).join('\n');
}

export function injectSocialMetadata(html, requestPath) {
  return html.replace(/<!-- social-preview:start -->[\s\S]*?<!-- social-preview:end -->/, `<!-- social-preview:start -->\n${renderSocialMetadata(getSocialMetadata(requestPath))}\n<!-- social-preview:end -->`);
}
