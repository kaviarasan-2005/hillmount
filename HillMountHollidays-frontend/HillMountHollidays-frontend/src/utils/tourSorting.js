export const TOUR_SORT_OPTIONS = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'price-low', label: 'Price: Low to high' },
  { value: 'price-high', label: 'Price: High to low' },
  { value: 'duration', label: 'Duration: Shortest first' },
  { value: 'name', label: 'Name: A–Z' },
];

const price = (tour) => {
  const raw = typeof tour.price === 'number' ? tour.price : tour.price?.[0]?.discountedAmount || tour.price?.[0]?.asPerTourPrice || tour.price?.[0]?.basicINR;
  return Number(raw) > 0 ? Number(raw) : null;
};

export function sortTours(tours, order) {
  const result = [...tours];
  if (order === 'name') return result.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'en', { sensitivity: 'base' }));
  if (order === 'duration') return result.sort((a, b) => (Number(a.days) || Infinity) - (Number(b.days) || Infinity));
  if (order === 'price-low' || order === 'price-high') return result.sort((a, b) => {
    const first = price(a), second = price(b);
    if (first === null) return second === null ? 0 : 1;
    if (second === null) return -1;
    return order === 'price-low' ? first - second : second - first;
  });
  // Preserve the API's default ranking when no explicit sort is selected.
  return result;
}
