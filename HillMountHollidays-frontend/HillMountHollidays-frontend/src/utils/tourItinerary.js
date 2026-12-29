const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "2026-12-15" → "15 Dec, 26" (Veena World style). Free-text dates are returned unchanged.
export function formatItineraryDate(value) {
  if (!value) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value));
  if (!match) return String(value);
  return `${match[3]} ${MONTHS[Number(match[2]) - 1]}, ${match[1].slice(2)}`;
}

// Date of a given tour day, counted from the selected departure date.
export function itineraryDayDate(startDate, dayNumber) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(startDate || ''));
  if (!match || !(Number(dayNumber) >= 1)) return '';
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + Number(dayNumber) - 1));
  return formatItineraryDate(date.toISOString());
}

// City for "Night Stay" — partner field first, then an admin amenity like "Night Stay at Srinagar".
export function nightStayLabel(item) {
  if (item?.nightStayCityName) return String(item.nightStayCityName).trim();
  const amenity = (item?.amenities || []).find((entry) => /night\s*stay/i.test(entry?.label || ''));
  return amenity ? amenity.label.replace(/^\s*night\s*stay\s*(at|in)?\s*[:-]?\s*/i, '').trim() : '';
}

export function itineraryCityLabel(city, fallback = 'your destination') {
  return [city?.city, city?.cityName, city?.name, fallback].find((value) => typeof value === 'string' && value.trim())?.trim() || 'your destination';
}

// City data supplies day assignments, but does not supply a detailed activity schedule.
export function cityVisitItinerary(product) {
  const days = new Map();
  for (const entry of product?.citiesVisitedData || []) {
    const visits = Array.isArray(entry.citiesVisitedDetails) ? entry.citiesVisitedDetails : [entry];
    for (const visit of visits) {
      const dayNumber = Number(visit.day ?? entry.day);
      const city = [visit.city, visit.cityName, visit.name].find((value) => typeof value === 'string' && value.trim())?.trim();
      if (!Number.isInteger(dayNumber) || dayNumber < 1 || !city) continue;
      const country = [visit.countryName, visit.country].find((value) => typeof value === 'string' && value.trim())?.trim() || '';
      const nights = visit.nights == null || visit.nights === '' ? null : Number(visit.nights);
      const cityVisit = { city, country, nights: Number.isInteger(nights) && nights >= 0 ? nights : null };
      const group = days.get(dayNumber) || [];
      if (!group.some((item) => item.city === city && item.country === country && item.nights === cityVisit.nights)) group.push(cityVisit);
      days.set(dayNumber, group);
    }
  }
  return [...days.entries()].sort(([a], [b]) => a - b).map(([dayNumber, cityVisits]) => ({
    dayNumber,
    descriptionHeader: [...new Set(cityVisits.map((visit) => visit.city))].join(' → '),
    cityVisits,
  }));
}

// Day-wise cities for a departure, enriched with what the partner API provides per day:
// night-stay city (tourDetails.citiesVisitedData) and road transfers (tourDetails.roadDistanceData).
// The partner API does not supply day narratives, meals or dress codes.
// One factual line built only from partner data (cities, transfers, night stay).
export function daySummary(cities, travel, nightStay) {
  const parts = [];
  for (const leg of travel) {
    const extra = [leg.distance, leg.time && `approx. ${leg.time}`].filter(Boolean).join(', ');
    parts.push(`Travel from ${leg.from} to ${leg.to}${extra ? ` (${extra})` : ''}.`);
  }
  if (!travel.length && cities.length === 1) parts.push(nightStay ? `Explore ${cities[0]}.` : `Final day of the tour in ${cities[0]}.`);
  if (!travel.length && cities.length > 1) parts.push(`Visit ${cities.join(', ')}.`);
  if (nightStay) parts.push(`Overnight stay in ${nightStay}.`);
  return parts.join(' ');
}

export function partnerCityDays(product, tourDetails) {
  const destinations = [...(tourDetails?.destinations || [])]
    .sort((a, b) => Number(a.day) - Number(b.day) || Number(a.sequence) - Number(b.sequence));
  const days = cityVisitItinerary(destinations.length ? { citiesVisitedData: destinations } : product);
  const stays = tourDetails?.citiesVisitedData || [];
  const roads = [...(tourDetails?.roadDistanceData || [])].sort((a, b) => Number(a.displaySequence) - Number(b.displaySequence));
  const stayName = (stay) => stay.cityName || stay.city || '';
  // Tour-wide sightseeing names, each placed on the first day that visits the city it names.
  const decode = (text) => String(text).replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').trim();
  const highlights = [...new Set((product?.sightSeeingData || []).flatMap((entry) => entry.sightseeingHighlights || []).map(decode).filter(Boolean))];
  const placed = new Set();
  let carried = { city: '', nightsLeft: 0 };
  return days.map((day) => {
    const names = day.cityVisits.map((visit) => visit.city);
    const dayStays = stays.filter((stay) => Number(stay.day) === day.dayNumber);
    const cityVisits = day.cityVisits.map((visit) => {
      const stay = dayStays.find((entry) => stayName(entry) === visit.city);
      return stay && visit.nights == null ? { ...visit, nights: Number(stay.nights) || 0 } : visit;
    });
    // A city booked for N nights on its arrival day is also the night stay for the following N-1 days.
    const arrival = dayStays.filter((stay) => Number(stay.nights) > 0).pop();
    if (arrival) carried = { city: stayName(arrival), nightsLeft: Number(arrival.nights) };
    const nightStay = carried.nightsLeft > 0 ? carried.city : '';
    carried = { ...carried, nightsLeft: carried.nightsLeft - 1 };
    const seen = new Set();
    const travel = roads.filter((road) => {
      const from = names.indexOf(road.fromCity);
      const to = names.lastIndexOf(road.toCity);
      const key = `${road.fromCity}|${road.toCity}`;
      if (from < 0 || to <= from || seen.has(key)) return false;
      seen.add(key);
      return true;
    }).map((road) => ({
      from: road.fromCity, to: road.toCity,
      distance: road.distance ? `${road.distance} ${road.UOM || 'Kms'}` : '',
      time: road.travelTime || '',
    }));
    const todaySightSeeing = highlights.filter((place) => {
      if (placed.has(place) || !names.some((name) => place.toLowerCase().includes(name.toLowerCase()))) return false;
      placed.add(place);
      return true;
    });
    return { ...day, cityVisits, nightStayCityName: nightStay, travel, todaySightSeeing, summary: daySummary(names, travel, nightStay) };
  });
}

export function selectPartnerItinerary(product, tourDetails, selectedDate = '') {
  const target = selectedDate || new Date().toISOString().slice(0, 10);
  const season = product?.itineraryData?.find((item) => target >= item.validFrom?.slice(0, 10) && target <= item.validTo?.slice(0, 10));
  const defaults = product?.defaultItineraryData || [];
  const defaultMatches = !selectedDate || !defaults[0]?.validFrom || (target >= defaults[0].validFrom.slice(0, 10) && target <= defaults[0].validTo?.slice(0, 10));
  const source = tourDetails?.tourItineraryDetails?.length ? tourDetails.tourItineraryDetails
    : season?.dailyPrograms?.length ? season.dailyPrograms : defaultMatches ? defaults : [];
  const seen = new Set();
  const itinerary = source.filter((day) => {
    const key = JSON.stringify([day.dayNumber, day.descriptionHeader, day.descriptionDetail, day.todaySightSeeing, day.nightStayCityName]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return itinerary.length ? itinerary : partnerCityDays(product, tourDetails);
}

export function accordionItineraryItem(item, index) {
  return {
    ...item,
    dayNumber: item.dayNumber || index + 1,
    dayDate: item.dayDate || item.date || '',
    descriptionHeader: item.descriptionHeader || item.title || `Day ${index + 1}`,
    descriptionDetail: item.descriptionDetail || (item.sections || []).filter((section) => section.type === 'text').map((section) => section.text).join('\n'),
    todaySightSeeing: item.todaySightSeeing || (item.activities || []).map((activity) => activity.attraction).filter(Boolean),
  };
}
