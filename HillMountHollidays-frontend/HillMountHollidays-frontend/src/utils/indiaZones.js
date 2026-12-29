import { containsDestination, matchesDestination } from './tourFilters.js';

export const INDIA_REGIONS = [
  { value: 'north', label: 'North India', terms: ['himachal', 'kashmir', 'ladakh', 'leh', 'delhi', 'punjab', 'uttarakhand', 'haryana', 'uttar pradesh', 'manali', 'shimla', 'amritsar', 'agra'] },
  { value: 'south', label: 'South India', terms: ['tamil nadu', 'kerala', 'karnataka', 'andhra pradesh', 'telangana', 'puducherry', 'pondicherry', 'andaman', 'lakshadweep', 'munnar', 'cochin', 'kochi', 'coorg', 'mysore', 'chennai'] },
  { value: 'east', label: 'East India', terms: ['odisha', 'orissa', 'west bengal', 'bihar', 'jharkhand', 'kolkata', 'puri'] },
  { value: 'north-east', label: 'North East India', terms: ['assam', 'meghalaya', 'arunachal', 'nagaland', 'manipur', 'mizoram', 'tripura', 'sikkim', 'gangtok', 'shillong', 'guwahati'] },
  { value: 'west', label: 'West India', terms: ['rajasthan', 'gujarat', 'maharashtra', 'goa', 'jaipur', 'udaipur', 'mumbai', 'pune', 'kutch', 'ahmedabad'] },
  { value: 'central', label: 'Central India', terms: ['madhya pradesh', 'chhattisgarh', 'indore', 'ujjain', 'khajuraho', 'pachmarhi'] },
];

const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Jammu and Kashmir', 'Ladakh', 'Andaman', 'Puducherry'];
export const INDIA_SEASONS = [
  { value: 'mar-jun', label: 'March to June', months: [3, 4, 5, 6], keywords: ['summer', 'spring', 'march to june', 'mar jun'] },
  { value: 'jul-oct', label: 'July to October', months: [7, 8, 9, 10], keywords: ['monsoon', 'autumn', 'july to october', 'jul oct'] },
  { value: 'nov-feb', label: 'November to February', months: [11, 12, 1, 2], keywords: ['winter', 'november to february', 'nov feb'] },
];

const visits = (pkg) => [...(pkg.visits || []), ...(pkg.citiesVisitedData || [])];
const textOf = (pkg) => [pkg.title, pkg.sectorName, pkg.destination, ...visits(pkg).flatMap((visit) => [visit.city, visit.cityName, visit.state, visit.stateName])].filter(Boolean).join(' ');

export function matchesIndiaZone(pkg, { region = '', city = '', state = '', season = '', today = new Date().toISOString().slice(0, 10) } = {}) {
  const text = textOf(pkg);
  const area = INDIA_REGIONS.find((item) => item.value === region);
  if (area && !area.terms.some((term) => containsDestination(text, term))) return false;
  if (city && !matchesDestination(text, city)) return false;
  if (state && !matchesDestination(text, state)) return false;
  const period = INDIA_SEASONS.find((item) => item.value === season);
  if (period) {
    const tags = [pkg.season, ...(pkg.seasons || []), ...(pkg.tags || []), ...(pkg.subCategories || []).map((tag) => typeof tag === 'string' ? tag : tag.subCategoryName)].filter(Boolean).join(' ');
    const departures = Array.isArray(pkg.departureDates) ? pkg.departureDates : [];
    const dates = [pkg.departureDate, pkg.nextDepartureDate, pkg.startDate, ...departures.map((item) => typeof item === 'string' ? item : item.departureDate)];
    const upcoming = (date) => /^\d{4}-\d{2}-\d{2}/.test(String(date || '')) && String(date).slice(0, 10) >= today;
    const monthMatch = dates.some((date) => upcoming(date) && period.months.includes(Number(String(date).slice(5, 7))));
    const windows = [...(Array.isArray(pkg.itineraryData) ? pkg.itineraryData : []), ...(pkg.validFrom && pkg.validTo ? [pkg] : [])];
    const windowMatch = windows.some((window) => {
      const from = String(window.validFrom || '').slice(0, 10);
      const to = String(window.validTo || '').slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || to < today || to < from) return false;
      const start = from > today ? from : today;
      const cursor = new Date(`${start.slice(0, 7)}-01T00:00:00Z`);
      for (let index = 0; index < 12 && cursor.toISOString().slice(0, 10) <= to; index += 1) {
        if (period.months.includes(cursor.getUTCMonth() + 1)) return true;
        cursor.setUTCMonth(cursor.getUTCMonth() + 1);
      }
      return false;
    });
    if (!monthMatch && !windowMatch && !period.keywords.some((keyword) => containsDestination(tags, keyword))) return false;
  }
  return true;
}

export function indiaZoneOptions(packages, tab) {
  let options;
  if (tab === 'Region') options = INDIA_REGIONS.map((region) => ({ ...region, parameter: 'region' }));
  else if (tab === 'Seasons') options = INDIA_SEASONS.map((season) => ({ ...season, parameter: 'season' }));
  else {
    const values = tab === 'City'
      ? packages.flatMap((pkg) => visits(pkg).map((visit) => visit.city || visit.cityName)).filter(Boolean)
      : [...packages.flatMap((pkg) => visits(pkg).map((visit) => visit.state || visit.stateName)).filter(Boolean), ...STATES.filter((state) => packages.some((pkg) => matchesDestination(textOf(pkg), state)))];
    const unique = [...new Map(values.filter((value) => typeof value === 'string' && value.trim()).map((value) => [value.toLowerCase(), value])).values()].sort((a, b) => a.localeCompare(b));
    options = unique.map((label) => ({ label, value: label, parameter: tab === 'City' ? 'city' : 'state' }));
  }
  return options.map((option) => {
    const matching = packages.filter((pkg) => matchesIndiaZone(pkg, { [option.parameter]: option.value }));
    return { ...option, count: matching.length, image: matching.find((pkg) => pkg.image || pkg.heroImage)?.image || matching.find((pkg) => pkg.heroImage)?.heroImage || '', href: `/india-tours?${new URLSearchParams({ [option.parameter]: option.value })}` };
  });
}
