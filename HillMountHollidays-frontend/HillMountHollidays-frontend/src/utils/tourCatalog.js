import { miceDetailPath } from "./miceNavigation.js";
export const TOUR_GROUPS = [
  { id: 'india', label: 'India Tours', href: '/india-tours' },
  { id: 'world', label: 'World Tours', href: '/world-tours' },
  { id: 'speciality', label: 'Speciality Tours', href: '/speciality-tours' },
  { id: 'customized', label: 'Personalised Holidays', href: '/personalised-holidays' },
  { id: 'short-stay', label: 'Short Stay & Weekend Getaways', href: '/short-stay' },
  { id: 'cruise', label: 'Cruise', href: '/cruise' },
  { id: 'day-outing', label: 'Day Outings', href: '/day-outing' },
  { id: 'mice', label: 'MICE & Corporate Tours', href: '/mice' },
];

export function normalizeCatalog(partnerProducts, localPackages, miceImages = []) {
  const seen = new Set();
  const tours = [];
  for (const product of partnerProducts) {
    const key = `${product.code || product.id}:${product.travelType || 'GIT'}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const tags = (product.subCategories || []).map((tag) => typeof tag === 'string' ? tag : tag.subCategoryName).filter(Boolean);
    const groups = [product.type === 'Indian' ? 'india' : 'world'];
    if (tags.some((tag) => /special|honeymoon|senior|women|adventure|wildlife/i.test(tag))) groups.push('speciality');
    tours.push({ id: key, title: product.title, image: product.image, destination: product.sectorName || product.visits?.map((visit) => visit.city).join(', ') || '', days: product.days, price: typeof product.price === 'number' ? product.price : product.price?.[0]?.discountedAmount || product.price?.[0]?.basicINR || 0, groups, href: `/tour-package/${encodeURIComponent(product.code || product.id)}?travelType=${encodeURIComponent(product.travelType || 'GIT')}` });
  }
  for (const item of localPackages) {
    const type = item.packageType || 'customized';
    if (type === 'tour-itinerary') continue; // itinerary text for a partner tour, not a package
    const group = TOUR_GROUPS.find((group) => group.id === type) || TOUR_GROUPS.find((group) => group.id === 'customized');
    const base = type === 'mice' ? '/mice-tour' : group.href;
    tours.push({ id: `local:${item._id}`, title: item.title, image: item.heroImage, destination: item.destination, days: item.days, price: item.price, groups: [group.id], href: `${base}/${encodeURIComponent(item.slug || item._id)}` });
  }
  const localIds = new Set(localPackages.map((item) => String(item._id)));
  for (const image of miceImages) {
    if (image.active === false) continue;
    if (image.tourPackage?.published && localIds.has(String(image.tourPackage._id))) continue;
    const linked = image.tourPackage?.published ? image.tourPackage : null;
    tours.push({ id: `mice-gallery:${image._id}`, title: linked?.title || image.label || image.destination || image.alt || 'MICE Experience', image: image.imageUrl || linked?.heroImage, destination: linked?.destination || image.destination || '', days: linked?.days || (image.nights != null ? image.nights + 1 : null), price: linked?.price ?? image.startingFrom ?? 0, groups: ['mice'], href: miceDetailPath(image) });
  }
  return tours;
}
