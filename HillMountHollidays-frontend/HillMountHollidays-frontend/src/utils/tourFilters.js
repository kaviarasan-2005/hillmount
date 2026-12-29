export const DURATION_OPTIONS = ["2-5 Days", "4-7 Days", "7-11 Days", "above 11 Days"];

export function matchesDuration(days, selection) {
  const value = Number(days);
  switch (selection) {
    case "2-5 Days": return value >= 2 && value <= 5;
    case "4-7 Days": return value >= 4 && value <= 7;
    case "7-11 Days": return value >= 7 && value <= 11;
    case "above 11 Days": return value > 11;
    default: return true;
  }
}

export const NIGHT_OPTIONS = ["1 Night", "2 Nights", "3 Nights"];

export const packageNights = (pkg) => {
  const nights = Number(pkg?.nights);
  if (Number.isFinite(nights) && nights > 0) return nights;
  const days = Number(pkg?.days);
  return Number.isFinite(days) && days > 1 ? days - 1 : 1;
};

export const matchesNights = (pkg, selection) => !selection || packageNights(pkg) === parseInt(selection, 10);

// Experience labels map to the words admins use in a package's interests / tags / title.
const EXPERIENCE_TERMS = {
  Family: ["family", "families"],
  Corporate: ["corporate", "team", "office", "company"],
  Adventure: ["adventure", "trek", "trekking", "camping"],
  Friends: ["friends", "friend", "gang"],
  School: ["school", "student", "students"],
  "School & College": ["school", "college", "student", "students"],
};
export const WEEKEND_EXPERIENCES = ["Family", "Corporate", "Adventure", "Friends", "School & College"];

export function matchesExperience(pkg, experience) {
  if (!experience) return true;
  const terms = EXPERIENCE_TERMS[experience] || [experience.toLowerCase()];
  const text = ` ${[pkg?.title, ...(pkg?.interests || []), ...(pkg?.tags || [])].join(" ").toLowerCase().replace(/[^a-z0-9]+/g, " ")} `;
  return terms.some((term) => text.includes(` ${term} `));
}

export const normalizeDestination = (value = "") => String(value).toLowerCase()
  .replace(/[^a-z0-9]+/g, " ").trim();

export const DESTINATION_GROUPS = {
  nepal: ['nepal', 'kathmandu', 'pokhara', 'chitwan', 'nagarkot', 'bhaktapur', 'lumbini'],
  bhutan: ['bhutan', 'thimphu', 'paro', 'punakha'],
  india: ["india", "indian", "kashmir", "himachal", "manali", "shimla", "ladakh", "leh", "rajasthan", "jaipur", "kerala", "munnar", "goa", "sikkim", "darjeeling", "uttarakhand", "uttar pradesh", "maharashtra", "mumbai", "delhi", "agra", "gujarat", "punjab", "tamil nadu", "chennai", "karnataka", "andaman", "lakshadweep", "madhya pradesh", "assam", "meghalaya", "odisha", "west bengal", "telangana", "andhra pradesh", "bihar", "jharkhand", "chhattisgarh", "arunachal", "nagaland", "manipur", "mizoram", "tripura", "puducherry", "pondicherry", "amritsar", "varanasi", "ayodhya", "cochin", "kochi", "rishikesh", "haridwar", "srinagar", "pahalgam", "gulmarg"],
  europe: ["europe", "paris", "france", "rome", "venice", "italy", "swiss", "switzerland", "interlaken", "lucerne", "bern", "barcelona", "spain", "london", "england", "united kingdom", "vienna", "austria", "germany", "netherlands", "amsterdam", "belgium", "brussels", "greece", "athens", "iceland", "norway", "finland", "sweden", "denmark", "portugal", "prague", "czech", "hungary", "budapest", "scotland", "ireland", "croatia", "poland"],
  "bali indonesia": ["bali", "indonesia", "ubud", "kuta", "seminyak", "lombok", "nusa dua"],
  "vietnam cambodia": ["vietnam", "cambodia", "hanoi", "ho chi minh city", "da nang", "halong", "ha long bay", "siem reap"],
  japan: ["japan", "tokyo", "kyoto", "osaka", "hiroshima", "hokkaido"],
  "south east asia": ["south east asia", "thailand", "bangkok", "pattaya", "phuket", "krabi", "malaysia", "kuala lumpur", "singapore", "vietnam", "cambodia", "hanoi", "siem reap", "bali", "indonesia"],
  americas: ["america", "americas", "usa", "united states", "new york", "las vegas", "los angeles", "canada", "vancouver", "hawaii", "mexico", "brazil", "peru"],
  africa: ["africa", "kenya", "tanzania", "uganda", "rwanda", "morocco", "egypt", "south africa"],
  "australia new zealand": ["australia", "new zealand", "sydney", "melbourne", "auckland", "queenstown", "milford sound", "christchurch"],
  "middle east": ["middle east", "dubai", "abu dhabi", "uae", "jordan", "oman", "qatar", "turkey", "azerbaijan"],
};

export function containsDestination(text, term) {
  return (` ${normalizeDestination(text)} `).includes(` ${normalizeDestination(term)} `);
}

// Only expand region headings. A Japan search must never match unrelated Asian tours.
export function destinationTerms(query) {
  const key = normalizeDestination(query);
  const aliases = {
    odisha: ['odisha', 'orissa'],
    orissa: ['odisha', 'orissa'],
    pondicherry: ['pondicherry', 'puducherry'],
    mysore: ['mysore', 'mysuru'],
    cochin: ['cochin', 'kochi'],
    alleppey: ['alleppey', 'alappuzha'],
    guwahati: ['guwahati', 'gauhati'],
    kutch: ['kutch', 'kachchh'],
    chittorgarh: ['chittorgarh', 'chittaurgarh'],
    'tamil nadu': ['tamil nadu', 'tamilnadu'],
    'central europe': ['central europe', 'eastern europe', 'prague', 'vienna', 'budapest', 'poland', 'hungary', 'czech'],
    england: ['england', 'london', 'windsor', 'oxford', 'bath'],
  };
  if (aliases[key]) return aliases[key];
  if (key === "bali" || key === "indonesia") return DESTINATION_GROUPS["bali indonesia"];
  if (key === "australia") return ["australia", "sydney", "melbourne"];
  if (key === "america") return DESTINATION_GROUPS.americas;
  return DESTINATION_GROUPS[key] || [key];
}

export function matchesDestination(text, query) {
  return destinationTerms(query).some((term) => containsDestination(text, term));
}

export function matchesWorldPackage(pkg, query) {
  if (!query?.trim()) return true;
  const visits = (pkg.visits || []).map((v) => `${v.city || ""} ${v.state || ""} ${v.country || ""}`).join(" ");
  const tags = (pkg.subCategories || []).map((tag) => typeof tag === "string" ? tag : tag.subCategoryName).join(" ");
  const details = `${pkg.title || ""} ${visits} ${tags} ${pkg.code || ""}`;
  // This shared sector also contains Korea-only and Taiwan-only packages.
  const sector = normalizeDestination(pkg.sectorName) === "japan china korea taiwan" ? "" : pkg.sectorName || "";
  return matchesDestination(`${details} ${sector}`, query);
}
