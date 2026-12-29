const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

const monthIndex = (word) => MONTHS.indexOf(String(word).trim().toLowerCase().slice(0, 3)) + 1;

// "March - June" → [3,4,5,6]; "November - February" wraps → [11,12,1,2]; "July" → [7].
export function seasonMonths(label = "") {
  const words = String(label).match(/[a-z]+/gi) || [];
  const found = words.map(monthIndex).filter(Boolean);
  if (!found.length) return [];
  const [start, end = found[0]] = [found[0], found[found.length - 1]];
  const months = [];
  for (let month = start; ; month = (month % 12) + 1) {
    months.push(month);
    if (month === end || months.length === 12) break;
  }
  return months;
}

// Upcoming departure dates (YYYY-MM-DD) of a partner product.
export function departureDates(product) {
  const dates = (product?.departureDates || []).map((entry) => entry?.departureDate).filter(Boolean);
  if (!dates.length && product?.departureDateAsString) dates.push(product.departureDateAsString);
  return [...new Set(dates.map((date) => String(date).slice(0, 10)))].sort();
}

// Departures of a product that fall inside the season's months (today or later).
export function seasonDepartures(product, months, today = new Date().toISOString().slice(0, 10)) {
  return departureDates(product).filter((date) => date >= today && months.includes(Number(date.slice(5, 7))));
}
