export const CRUISE_COMPANIES = ['MSC Cruises', 'Royal Caribbean', 'Norwegian Cruise Line', 'Cordelia Cruises'];
export const CABINS = ['Not sure', 'Interior', 'Oceanview', 'Balcony', 'Suite'];
export function cruiseMonth(value) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value || '')) return 'To be confirmed';
  return new Date(`${value}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}
export function matchesCruise(item, filters) {
  const cruise = item.cruise || {};
  return (!filters.destination || item.destination === filters.destination) &&
    (!filters.company || cruise.company === filters.company) &&
    (!filters.month || cruise.departureMonth === filters.month) &&
    (!filters.duration || (filters.duration === 'short' ? item.nights <= 5 : filters.duration === 'week' ? item.nights >= 6 && item.nights <= 9 : item.nights >= 10));
}
export function cruiseMessage(item, form) {
  return [
    'Hello HillMount Holidays, I would like to enquire about a cruise holiday.',
    `Cruise: ${item.title} (${item.cruise?.company || 'To be confirmed'}, ${cruiseMonth(item.cruise?.departureMonth)})`,
    `Name: ${form.name.trim()}`, `Phone: ${form.phone.trim()}`, `Email: ${form.email.trim() || 'Not provided'}`,
    `Travellers: ${form.travellers}`, `Preferred month: ${form.preferredMonth ? cruiseMonth(form.preferredMonth) : 'Flexible'}`,
    `Cabin: ${form.cabin}`, `Notes: ${form.notes.trim() || 'None'}`,
  ].join('\n');
}
