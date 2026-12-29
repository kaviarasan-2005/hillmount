import { DURATION_OPTIONS, matchesDestination, matchesDuration } from "./tourFilters.js";
import { TOUR_SORT_OPTIONS } from "./tourSorting.js";

export const INDIA_DESTINATION_OPTIONS = [
  "Any Destination",
  "Rajasthan",
  "Himachal Pradesh",
  "Jammu & Kashmir",
  "Kerala",
  "Uttarakhand",
  "Gujarat",
  "Leh-Ladakh",
];

export const INDIA_DURATION_OPTIONS = ["Any Duration", ...DURATION_OPTIONS];

export const INDIA_BUDGET_OPTIONS = [
  "Any Budget",
  "Under ₹25,000",
  "₹25,000 - ₹50,000",
  "Above ₹50,000",
];

export const DEFAULT_INDIA_FILTERS = {
  destination: "Any Destination",
  duration: "Any Duration",
  budget: "Any Budget",
};

const VALID_SORT_VALUES = new Set(TOUR_SORT_OPTIONS.map((option) => option.value));

const matchOption = (options, raw, fallback) => {
  if (!raw) return fallback;
  const target = String(raw).trim().toLowerCase();
  return options.find((opt) => opt.toLowerCase() === target) || fallback;
};

export function parseIndiaTourUrlParams(searchParams) {
  const params = searchParams instanceof URLSearchParams
    ? searchParams
    : new URLSearchParams(searchParams || "");

  const rawDestination = params.get("destination") || "";
  const rawSector = params.get("sector") || "";
  const matchedDestination = matchOption(INDIA_DESTINATION_OPTIONS, rawDestination, "");
  const matchedSectorDest = !matchedDestination
    ? matchOption(INDIA_DESTINATION_OPTIONS, rawSector, "")
    : "";

  const destination = matchedDestination || matchedSectorDest || DEFAULT_INDIA_FILTERS.destination;
  const duration = matchOption(INDIA_DURATION_OPTIONS, params.get("duration"), DEFAULT_INDIA_FILTERS.duration);
  const budget = matchOption(INDIA_BUDGET_OPTIONS, params.get("budget"), DEFAULT_INDIA_FILTERS.budget);
  const rawSort = (params.get("sort") || "").trim();
  const sortOrder = VALID_SORT_VALUES.has(rawSort) ? rawSort : "popularity";
  const searchTerm = params.get("search") || (!matchedSectorDest ? rawSector : "") || "";

  return {
    filters: { destination, duration, budget },
    searchTerm,
    sortOrder,
  };
}

export function buildIndiaTourSearchParams(currentParams, { filters = DEFAULT_INDIA_FILTERS, searchTerm = "", sortOrder = "popularity" } = {}) {
  const next = new URLSearchParams(currentParams || "");
  next.delete("sector");

  if (filters.destination && filters.destination !== DEFAULT_INDIA_FILTERS.destination) {
    next.set("destination", filters.destination);
  } else {
    next.delete("destination");
  }

  if (filters.duration && filters.duration !== DEFAULT_INDIA_FILTERS.duration) {
    next.set("duration", filters.duration);
  } else {
    next.delete("duration");
  }

  if (filters.budget && filters.budget !== DEFAULT_INDIA_FILTERS.budget) {
    next.set("budget", filters.budget);
  } else {
    next.delete("budget");
  }

  if (searchTerm && searchTerm.trim()) {
    next.set("search", searchTerm);
  } else {
    next.delete("search");
  }

  if (sortOrder && sortOrder !== "popularity" && VALID_SORT_VALUES.has(sortOrder)) {
    next.set("sort", sortOrder);
  } else {
    next.delete("sort");
  }

  return next;
}

export function clearIndiaTourFilterParams(currentParams) {
  const next = new URLSearchParams(currentParams || "");
  ["search", "destination", "duration", "budget", "sort", "sector", "region", "city", "state", "season"].forEach((key) =>
    next.delete(key)
  );
  return next;
}

export function matchesIndiaBudget(price, budgetFilter) {
  if (!budgetFilter || budgetFilter === "Any Budget") return true;
  const amount = Number(price);
  if (!(amount > 0)) return false;
  if (budgetFilter === "Under ₹25,000") return amount < 25000;
  if (budgetFilter === "₹25,000 - ₹50,000") return amount >= 25000 && amount <= 50000;
  if (budgetFilter === "Above ₹50,000") return amount > 50000;
  return true;
}

const normalize = (str) =>
  String(str || "")
    .toLowerCase()
    .replace(/[-_&,/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Comprehensive State & Region Aliases for India
const REGION_ALIASES = [
  {
    keys: ["agra", "ayodhya", "fatehpur", "jhansi", "lucknow", "mathura", "prayagraj", "sarnath", "varanasi", "vrindavan", "uttar pradesh", "braj"],
    matches: ["uttar pradesh", "braj", "agra", "varanasi", "lucknow", "mathura", "vrindavan", "golden triangle", "fatehpur"],
  },
  {
    keys: ["dharamshala", "dalhousie", "manali", "shimla", "spiti", "kaza", "chandrataal", "kasol", "kullu", "himachal"],
    matches: ["himachal", "manali", "shimla", "dalhousie", "dharamshala", "spiti", "kullu", "solang"],
  },
  {
    keys: ["gulmarg", "pahalgam", "sonmarg", "srinagar", "kashmir", "jammu"],
    matches: ["kashmir", "jammu", "gulmarg", "srinagar", "pahalgam", "sonmarg"],
  },
  {
    keys: ["leh", "ladakh", "kargil", "nubra", "pangong", "turtuk"],
    matches: ["ladakh", "leh", "kargil", "nubra", "pangong", "turtuk"],
  },
  {
    keys: ["haridwar", "rishikesh", "nainital", "mussoorie", "dehradun", "uttarakhand", "uttaranchal", "kedarnath", "badrinath", "yatra", "char dham"],
    matches: ["uttarakhand", "uttaranchal", "char dham", "haridwar", "rishikesh", "nainital", "mussoorie", "kedarnath", "badrinath"],
  },
  {
    keys: ["jaipur", "udaipur", "jodhpur", "jaisalmer", "pushkar", "bikaner", "rajasthan"],
    matches: ["rajasthan", "jaipur", "udaipur", "jodhpur", "jaisalmer", "pushkar", "bikaner"],
  },
  {
    keys: ["kochi", "cochin", "munnar", "alleppey", "thekkady", "trivandrum", "wayanad", "kerala"],
    matches: ["kerala", "munnar", "kochi", "cochin", "alleppey", "thekkady", "trivandrum", "wayanad"],
  },
  {
    keys: ["chennai", "pondicherry", "puducherry", "trichy", "madurai", "tirupati", "tamil nadu"],
    matches: ["tamil nadu", "chennai", "madurai", "pondicherry", "tirupati", "rameshwaram"],
  },
  {
    keys: ["solapur", "tuljapur", "nashik", "shirdi", "aurangabad", "kolhapur", "maharashtra", "mumbai", "pune"],
    matches: ["maharashtra", "solapur", "nashik", "shirdi", "kolhapur", "mumbai", "pune"],
  },
  {
    keys: ["indore", "ujjain", "mahakal", "omkareshwar", "madhya pradesh", "pachmarhi"],
    matches: ["madhya pradesh", "indore", "mahakal", "omkareshwar", "ujjain", "pachmarhi"],
  },
  {
    keys: ["ahmedabad", "dwarka", "somnath", "junagadh", "gir", "rann of kutch", "gujarat"],
    matches: ["gujarat", "dwarka", "somnath", "ahmedabad", "gir", "kutch"],
  },
  {
    keys: ["gangtok", "darjeeling", "pelling", "kalimpong", "sikkim"],
    matches: ["sikkim", "darjeeling", "gangtok", "pelling", "kalimpong"],
  },
  {
    keys: ["amritsar", "chandigarh", "punjab", "haryana"],
    matches: ["punjab", "haryana", "amritsar", "chandigarh"],
  },
];

function matchesQuery(pkg, query, { includeStartingLocation = false } = {}) {
  const q = normalize(query);
  if (!q) return true;

  const visitsText = [...(pkg.visits || []), ...(pkg.citiesVisitedData || [])]
    .map((v) => `${v.city || v.cityName || ""} ${v.state || v.stateName || ""} ${v.country || v.countryName || ""}`)
    .join(" ");

  const subCategoriesText = (pkg.subCategories || [])
    .map((sc) => (typeof sc === "string" ? sc : sc?.subCategoryName || ""))
    .join(" ");

  const parts = [
    pkg.title,
    pkg.sectorName,
    includeStartingLocation ? pkg.startingLocation : "",
    visitsText,
    subCategoriesText,
  ];
  const fullText = normalize(parts.filter(Boolean).join(" "));

  if (fullText.includes(q) || matchesDestination(fullText, q)) return true;

  const words = q.split(" ").filter((w) => w.length > 1);
  if (words.length > 0 && words.every((w) => fullText.includes(w))) return true;

  for (const group of REGION_ALIASES) {
    if (group.keys.some((k) => q.includes(k))) {
      if (group.matches.some((m) => fullText.includes(m))) return true;
    }
  }

  return false;
}

export function packagePriceINR(pkg) {
  return typeof pkg?.price === "number"
    ? pkg.price
    : (pkg?.price?.[0]?.discountedAmount || pkg?.price?.[0]?.asPerTourPrice || pkg?.price?.[0]?.basicINR || 0);
}

export function matchesIndiaTour(pkg, { searchTerm = "", filters = DEFAULT_INDIA_FILTERS, destinationOverride = "" } = {}) {
  if (!matchesDuration(pkg.days, filters.duration)) return false;
  if (!matchesIndiaBudget(packagePriceINR(pkg), filters.budget)) return false;

  if (filters.destination && filters.destination !== DEFAULT_INDIA_FILTERS.destination) {
    if (!matchesQuery(pkg, filters.destination, { includeStartingLocation: false })) return false;
  }

  if (destinationOverride && destinationOverride.trim()) {
    if (!matchesQuery(pkg, destinationOverride, { includeStartingLocation: true })) return false;
  }

  if (searchTerm && searchTerm.trim()) {
    if (!matchesQuery(pkg, searchTerm, { includeStartingLocation: true })) return false;
  }

  return true;
}
