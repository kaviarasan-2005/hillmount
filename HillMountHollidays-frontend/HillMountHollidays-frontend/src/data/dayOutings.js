import hero from "../assets/dayOuting.png";

const inclusions = [
  "Day-use resort access during the stated hours",
  "Welcome refreshment on arrival",
  "Buffet lunch (menu subject to confirmation)",
  "Evening tea and light snacks",
  "Access to listed common facilities and selected activities",
  "Basic on-site assistance during the outing",
];

// Illustrative inventory until published Day Outing packages are added in admin.
export const SAMPLE_OUTINGS = [
  ["Palm Grove Retreat", "Coimbatore", "Family", 1499, 899, true, ["Indoor games", "Lawn games", "Swimming", "Nature walk"]],
  ["Green Valley Escape", "Pollachi", "Corporate", 1899, 999, true, ["Team games", "Swimming", "Cricket", "Volleyball", "Indoor games", "Nature walk", "Team challenges"]],
  ["Nature Trails Resort", "Anaikatti", "Adventure", 1199, 699, false, ["Nature walk", "Trail exploration", "Birdwatching", "Outdoor games", "Team games", "Photography"]],
].map(([title, destination, experience, price, childPrice, pool, activities]) => ({
  _id: title.toLowerCase().replaceAll(" ", "-"),
  slug: title.toLowerCase().replaceAll(" ", "-"),
  title, destination, price, heroImage: hero, sample: true, packageType: "day-outing",
  highlights: activities,
  inclusions,
  dayOuting: { experience, childPrice, infantPrice: 0, pool, meals: true, checkIn: "09:00 AM", checkOut: "05:00 PM", lunch: "01:00 PM – 02:00 PM", hiTea: "04:00 PM – 04:30 PM" },
}));
