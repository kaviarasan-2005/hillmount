// World sectors exactly as the Veena World partner API names them (product.sectorName),
// with the main countries/places each sector's tours visit. Headings open the sector tab
// on /world-tours; places open a search for that place.
export const WORLD_SECTORS = [
  { sector: "South East Asia", places: ["Thailand", "Vietnam", "Malaysia", "Bali", "Singapore", "Cambodia", "Laos", "Philippines", "Hong Kong"] },
  { sector: "Europe", places: ["Switzerland", "Italy", "France", "Spain", "Austria", "Iceland", "Germany", "England", "Turkey", "Egypt", "Georgia", "Norway"] },
  { sector: "Australia New Zealand", places: ["Australia", "New Zealand"] },
  { sector: "Japan China Korea Taiwan", places: ["Japan", "South Korea", "Taiwan"] },
  { sector: "America", places: ["United States", "Brazil", "Peru", "Chile", "Argentina"] },
  { sector: "Africa", places: ["South Africa", "Kenya"] },
  { sector: "Dubai Abu Dhabi Middle East", places: ["Dubai", "Abu Dhabi"] },
  { sector: "Sri Lanka", places: ["Colombo", "Kandy", "Nuwara Eliya", "Bentota", "Galle"] },
  { sector: "Bhutan", places: ["Thimphu", "Paro", "Punakha", "Phuentsholing", "Bumthang"] },
  { sector: "Nepal", places: ["Kathmandu", "Pokhara", "Chitwan"] },
  { sector: "Mauritius", places: ["Port Louis"] },
  { sector: "Antarctica", places: ["Ushuaia", "Buenos Aires", "Antarctica Cruise"] },
];

export const worldSectorHref = (sector) => `/world-tours?sector=${encodeURIComponent(sector)}`;
export const worldPlaceHref = (place) => `/world-tours?search=${encodeURIComponent(place)}`;
