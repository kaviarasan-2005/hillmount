export function upcomingDepartures(data, now = new Date()) {
  // Compare calendar dates in India, independent of the visitor's timezone.
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
  const dates = [];
  for (const months of Object.values(data?.upcomingDeparturesByYear || {})) {
    for (const month of Array.isArray(months) ? months : []) {
      for (const departure of month.departuresOfMonth || []) {
        const day = String(departure.departureDate || "").match(/^\d{4}-\d{2}-\d{2}/)?.[0];
        if (day && day >= today) dates.push(departure);
      }
    }
  }
  return dates.sort((a, b) => a.departureDate.localeCompare(b.departureDate));
}

export function departureLabel(departure) {
  let label = departure.departureDate;
  if (departure.vacancyStatus) label += ` (${departure.vacancyStatus})`;
  if (departure.availableSeats != null) label += ` - Seats Available: ${departure.availableSeats}`;
  return label;
}
