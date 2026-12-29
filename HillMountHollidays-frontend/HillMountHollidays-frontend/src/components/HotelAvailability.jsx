import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { API } from "./adminComponents/apiHelper";
import HotelPackageTables from "./HotelPackageTables";

const dateLabel = (value) => value ? new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' }) : '';

export default function HotelAvailability({ product, groups = [] }) {
  const [state, setState] = useState({ groups: [], loading: true, error: '' });
  const [retry, setRetry] = useState(0);
  const groupKey = JSON.stringify(groups);
  useEffect(() => {
    if (groups.length) { setState({ groups, loading: false, error: '' }); return; }
    const controller = new AbortController();
    setState({ groups: [], loading: true, error: '' });
    fetch(`${API}/api/hotel-packages`, { signal: controller.signal }).then(async (response) => {
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error('Hotel options could not be loaded.');
      const title = String(product?.productTitle || '').trim().toLowerCase();
      const code = String(product?.code || '').toUpperCase();
      const matching = (result.data || []).filter((hotel) => (title && String(hotel.package_name || '').trim().toLowerCase() === title) || (code && hotel.tour_code === code));
      const options = new Map();
      for (const hotel of matching) {
        const key = [hotel.star_rating, hotel.price_per_adult, hotel.occupancy_type, hotel.minimum_guests].join(':');
        if (!options.has(key)) options.set(key, { category: hotel.star_rating ? `Premium ${hotel.star_rating}*` : 'Hotel option', pricePerAdult: hotel.price_per_adult, occupancy: hotel.occupancy_type, minimumGuests: hotel.minimum_guests, rows: [], notes: 'Hotels are subject to availability. A similar-category hotel may be offered. Rooms and rates will be reconfirmed at reservation.' });
        options.get(key).rows.push({ stay: hotel.destination, dates: `${dateLabel(hotel.check_in)} - ${dateLabel(hotel.check_out)}`, hotel: hotel.hotel_name, alternativeHotel: hotel.alternative_hotel ? `or ${hotel.alternative_hotel}` : 'or Similar', rooms: `${hotel.room_count || ''} ${hotel.room_type || ''}`.trim(), meals: (hotel.meal_plan || []).map((meal) => meal.charAt(0).toUpperCase() + meal.slice(1)).join(' + ') });
      }
      if (!controller.signal.aborted) setState({ groups: [...options.values()], loading: false, error: '' });
    }).catch((error) => { if (error.name !== 'AbortError') setState({ groups: [], loading: false, error: error.message }); });
    return () => controller.abort();
  }, [product?.code, product?.productTitle, groupKey, retry]);
  if (state.loading && !groups.length) return <div role="status" aria-label="Loading hotel options" className="flex justify-center py-10"><Loader2 className="animate-spin text-[#1E88E5]" /></div>;
  if (state.error && !groups.length) return <div className="rounded-xl bg-white p-5 border border-gray-100 text-sm text-gray-500">{state.error} <button onClick={() => setRetry((value) => value + 1)} className="text-[#1E88E5] underline">Retry</button></div>;
  return <HotelPackageTables groups={groups.length ? groups : state.groups} />;
}
