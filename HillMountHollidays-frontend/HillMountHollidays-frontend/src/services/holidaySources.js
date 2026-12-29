export const isBackendHoliday = (packageType) => ['customized', 'short-stay', 'cruise', 'day-outing', 'mice'].includes(packageType);

export function loadHolidaySources(packageType, { loadLocal, loadPartner, travelType = '' }) {
  return Promise.allSettled([
    loadLocal(),
    isBackendHoliday(packageType) || travelType === 'GIT' ? Promise.resolve({ products: [] }) : loadPartner({ TravelType: 'FIT', PageSize: 100 }),
    packageType === 'speciality' ? loadPartner({ TravelType: 'GIT', PageSize: 100 }) : Promise.resolve({ products: [] }),
  ]);
}
