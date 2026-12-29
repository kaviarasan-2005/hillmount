export function packageStartingPrice(pkg = {}) {
  if (Number(pkg.price) > 0) return Number(pkg.price);
  const prices = (pkg.hotelOptions || []).map((group) => Number(group.pricePerAdult)).filter((price) => price > 0);
  return prices.length ? Math.min(...prices) : 0;
}

export function formatPackagePrice(price) {
  return Number(price) > 0 ? `₹${Number(price).toLocaleString('en-IN')}` : 'Price to be confirmed';
}
