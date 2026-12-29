export const SPECIALITY_OPTIONS = [
  { label: 'Honeymoon Special', value: 'honeymoon', terms: ['honeymoon', 'romantic'] },
  { label: 'Senior Special', value: 'senior', terms: ['senior', 'seniors', 'senior citizens'] },
  { label: "Women's Special", value: 'women', terms: ['women', 'womens', 'ladies'] },
  { label: 'Family Tours', value: 'family', terms: ['family', 'families'] },
  { label: 'Short Tour', value: 'short', terms: ['short', 'short break'] },
];

export function specialityLink(label) {
  if (label === 'Short Stay') return '/speciality-tours?category=short';
  const option = SPECIALITY_OPTIONS.find((option) => option.label === label);
  return option ? `/speciality-tours?category=${option.value}` : '/speciality-tours';
}

const FAMILY_EXCLUDED_CATEGORIES = ['honeymoon', 'women', 'senior'];

function packageSpecialityText(pkg) {
  const subCategories = (pkg.subCategories || []).map((item) =>
    typeof item === 'string' ? item : item?.subCategoryName
  );
  return [pkg.title, pkg.sectorName, ...(pkg.interests || []), ...(pkg.tags || []), ...subCategories]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ');
}

export function matchesSpeciality(pkg, category) {
  const option = SPECIALITY_OPTIONS.find((option) => option.value === category);
  if (!option) return true;
  if (category === 'short') return Number(pkg.days) > 0 && Number(pkg.days) <= 5;
  if (category === 'family') {
    return !FAMILY_EXCLUDED_CATEGORIES.some((excluded) => matchesSpeciality(pkg, excluded));
  }
  const text = packageSpecialityText(pkg);
  return option.terms.some((term) => (` ${text} `).includes(` ${term} `));
}
