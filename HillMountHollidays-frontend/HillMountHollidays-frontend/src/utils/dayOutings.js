export const money = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;
export const guestCount = (value, minimum = 0) => Math.max(minimum, Math.min(999, Math.floor(Number(value) || 0)));
export const groupTotal = (outing, adults, children = 0, infants = 0) =>
  (Number(outing.price) || 0) * guestCount(adults, 1) +
  (Number(outing.dayOuting?.childPrice) || 0) * guestCount(children) +
  (Number(outing.dayOuting?.infantPrice) || 0) * guestCount(infants);

export const OUTING_EXPERIENCES = ["Family", "Corporate", "Adventure", "Friends", "School"];

// "750" = up to ₹750 per adult; "above-2500" = more than ₹2,500 per adult.
export const BUDGET_OPTIONS = [
  ...[750, 1000, 1500, 2000].map((value) => ({ value: String(value), label: `Upto ${money(value)}` })),
  { value: "above-2500", label: `Above ${money(2500)}` },
];

const matchesBudget = (price, budget) => {
  if (!budget) return true;
  if (!(price > 0)) return false;
  if (budget.startsWith("above-")) return price > Number(budget.slice(6));
  return price <= Number(budget);
};

export function filterOutings(outings, filters) {
  const query = (filters.search || "").trim().toLowerCase();
  return outings.filter((outing) => {
    const details = outing.dayOuting || {};
    return (!query || `${outing.title} ${outing.destination} ${(outing.highlights || []).join(" ")}`.toLowerCase().includes(query)) &&
      (!filters.destination || outing.destination === filters.destination) &&
      (!filters.experience || details.experience === filters.experience) &&
      matchesBudget(Number(outing.price), filters.budget) &&
      (!filters.pool || (details.pool != null && details.pool === (filters.pool === "yes")));
  });
}
