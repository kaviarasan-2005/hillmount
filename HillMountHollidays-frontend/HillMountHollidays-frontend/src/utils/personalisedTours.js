export function startingLocations(product, response) {
  const candidates = [product?.startingLocationsData?.exLocations, product?.startingLocationsData?.exLocation,
    response?.exLocations, response?.exLocation, response, product?.exLocations];
  return candidates.find((value) => Array.isArray(value) && value.some((item) => item.exLocationName))
    ?.filter((item) => item.exLocationName) || [];
}

export function travelWindows(product) {
  return (product?.itineraryData || []).map((item) => ({
    from: item.validFrom?.slice(0, 10), to: item.validTo?.slice(0, 10),
  })).filter((item) => item.from && item.to);
}
