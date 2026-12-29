const API_BASE = import.meta.env.VITE_API_BASE || import.meta.env.VITE_API_BASE_URL || "";
const BASE_URL = API_BASE ? `${API_BASE.replace(/\/$/, "")}/veena-api` : "/veena-api";

// Partner credentials are supplied by the backend/Vite proxy, never by the browser.
const HEADERS = { Accept: "application/json" };

// Product codes starting with "SH" are not sold on this site and must never be listed.
export const isHiddenProductCode = (code) => /^SH/i.test(String(code || "").trim());
export const visibleProducts = (products = []) => products.filter((product) => !isHiddenProductCode(product?.code));

/**
 * Fetch product list with filters
 */
export async function fetchProductList(params = {}) {
  const data = await fetchProductPage(params);
  return { ...data, products: visibleProducts(data.products) };
}

async function fetchProductPage(params = {}) {
  const query = new URLSearchParams();
  
  if (params.PageNo) query.append("PageNo", params.PageNo);
  if (params.PageSize) query.append("PageSize", params.PageSize || 30);
  if (params.TravelType) query.append("TravelType", params.TravelType);
  if (params.ProductType) query.append("ProductType", params.ProductType);
  if (params.SectorName) query.append("SectorName", params.SectorName);
  if (params.CountryName) query.append("CountryName", params.CountryName);
  if (params.StateName) query.append("StateName", params.StateName);
  if (params.CityName) query.append("CityName", params.CityName);
  if (params.ProductCategoryCode) query.append("ProductCategoryCode", params.ProductCategoryCode);
  if (params.TourPriceFrom) query.append("TourPriceFrom", params.TourPriceFrom);
  if (params.TourPriceTo) query.append("TourPriceTo", params.TourPriceTo);
  if (params.DaysFrom) query.append("DaysFrom", params.DaysFrom);
  if (params.DaysTo) query.append("DaysTo", params.DaysTo);
  if (params.SortBy) query.append("SortBy", params.SortBy);
  if (params.SortDirection) query.append("SortDirection", params.SortDirection);
  if (params.patternText) query.append("patternText", params.patternText);

  const url = `${BASE_URL}/product-list?${query.toString()}`;
  try {
    const res = await fetch(url, { headers: HEADERS });
    if (!res.ok) {
      throw new Error(`API status ${res.status}`);
    }
    const data = await res.json();
    console.log(`[VeenaWorldAPI] fetchProductList success (${params.ProductType || 'All'}):`, data.total, "products");
    return data;
  } catch (err) {
    console.error("[VeenaWorldAPI] fetchProductList failed:", err);
    return { total: 0, products: [], aggregations: {}, error: "Live tours could not be loaded. Please try again." };
  }
}

// The partner API can cap PageSize; load every page so destinations are not lost.
export async function fetchAllProducts(params = {}) {
  const products = new Map();
  let page = 1;
  let result;
  do {
    result = await fetchProductPage({ ...params, PageNo: page, PageSize: params.PageSize || 100 });
    const batch = result.products || [];
    const previousSize = products.size;
    batch.forEach((product) => products.set(product.code || product.id, product));
    if (!batch.length || products.size === previousSize || products.size >= Number(result.total || batch.length)) break;
    page += 1;
  } while (page <= 100);
  const visible = visibleProducts([...products.values()]);
  return { ...result, total: visible.length, products: visible };
}

/**
 * Fetch single product static info
 */
export async function fetchProductDetail(productCode, travelType = "GIT") {
  if (!productCode) return null;
  const url = `${BASE_URL}/product/${productCode}?travelType=${travelType}`;
  try {
    const res = await fetch(url, { headers: HEADERS });
    if (!res.ok) throw new Error(`API status ${res.status}`);
    const data = await res.json();

    return data;
  } catch (err) {
    console.error(`[VeenaWorldAPI] fetchProductDetail failed for ${productCode}:`, err);
    return null;
  }
}

/**
 * Fetch departure cities for a product
 */
export async function fetchStartingLocations(productCode, travelType = "GIT") {
  if (!productCode) return [];
  const url = `${BASE_URL}/product/${productCode}/startingLocations?travelType=${travelType}`;
  try {
    const res = await fetch(url, { headers: HEADERS });
    if (!res.ok) throw new Error(`API status ${res.status}`);
    const data = await res.json();
    return data.exLocations || data.exLocation || [];
  } catch (err) {
    console.error(`[VeenaWorldAPI] fetchStartingLocations failed for ${productCode}:`, err);
    return [];
  }
}

/**
 * Fetch departure dates and pricing for GIT
 */
export async function fetchDepartureDates(productCode, options = {}) {
  if (!productCode) return null;
  const query = new URLSearchParams();
  if (options.startingLocation) query.append("startingLocation", options.startingLocation);
  if (options.isJL !== undefined) query.append("isJL", options.isJL);
  if (options.isNRI !== undefined) query.append("isNRI", options.isNRI);
  if (options.productType) query.append("productType", options.productType);

  const url = `${BASE_URL}/product/${productCode}/dates?${query.toString()}`;
  try {
    const res = await fetch(url, { headers: HEADERS, cache: "no-store" });
    if (!res.ok) throw new Error(`API status ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(`[VeenaWorldAPI] fetchDepartureDates failed for ${productCode}:`, err);
    return null;
  }
}

/**
 * Fetch complete departure details
 */
export async function fetchTourDetails(productCode, options = {}) {
  if (!productCode) return null;
  const query = new URLSearchParams();
  if (options.actualDepartureDate) query.append("actualDepartureDate", options.actualDepartureDate);
  if (options.startingLocation) query.append("startingLocation", options.startingLocation);
  if (options.startingLocationId) query.append("startingLocationId", options.startingLocationId);
  if (options.isJL !== undefined) query.append("isJL", options.isJL);
  if (options.isNRI !== undefined) query.append("isNRI", options.isNRI);
  if (options.productTypeCode) query.append("productTypeCode", options.productTypeCode);

  const url = `${BASE_URL}/product/${productCode}/tourDetails?${query.toString()}`;
  try {
    const res = await fetch(url, { headers: HEADERS });
    if (!res.ok) throw new Error(`API status ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(`[VeenaWorldAPI] fetchTourDetails failed for ${productCode}:`, err);
    return null;
  }
}
