import VeenaTourCard from "../components/VeenaTourCard";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Calendar, Clock, Loader2, MapPin } from "lucide-react";
import { API } from "../components/adminComponents/apiHelper";
import { fetchAllProducts } from "../services/veenaWorldApi";
import { mediaUrl } from "../utils/media";
import { seasonMonths, seasonDepartures } from "../utils/seasons";
import { formatItineraryDate } from "../utils/tourItinerary";

const REGIONS = [
  { value: "", label: "All tours" },
  { value: "Indian", label: "India" },
  { value: "World", label: "World" },
];

const price = (product) => product.price?.[0]?.discountedAmount || product.price?.[0]?.asPerTourPrice || 0;

/* Season page: group tours with an upcoming departure inside the season's months (/season/:id). */
export default function SeasonTours() {
  const { id } = useParams();
  const [season, setSeason] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [region, setRegion] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      fetch(`${API}/api/seasons`).then((response) => response.json()),
      fetchAllProducts({ TravelType: "GIT", PageSize: 200 }),
    ]).then(([seasonResult, productResult]) => {
      if (!active) return;
      const found = (seasonResult.data || []).find((item) => item._id === id);
      if (!found) setError("This season could not be found.");
      setSeason(found || null);
      setProducts(productResult.products || []);
      if (productResult.error) setError(productResult.error);
    }).catch(() => active && setError("Season tours could not be loaded. Please try again."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  const months = useMemo(() => seasonMonths(season?.period || season?.label), [season]);
  const tours = useMemo(() => products
    .map((product) => ({ product, dates: seasonDepartures(product, months) }))
    .filter(({ product, dates }) => dates.length && (!region || product.type === region))
    .sort((a, b) => a.dates[0].localeCompare(b.dates[0])), [products, months, region]);

  return (
    <div className="bg-slate-50 min-h-screen pb-20 text-[#142b49]">
      <div className="relative isolate overflow-hidden bg-[#123555]">
        {season?.image && <img src={mediaUrl(season.image)} alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-30" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102d4b]/95 to-[#102d4b]/40" />
        <div className="max-w-7xl mx-auto px-5 py-20 md:py-24">
          <p className="text-blue-200 text-xs font-bold uppercase tracking-[0.25em] mb-4">Curated Journeys for Every Season</p>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight">{season?.label || "Season Tours"}</h1>
          {season?.subtitle && <p className="text-blue-100 mt-4 text-lg">{season.subtitle}</p>}
          {season?.description && <p className="text-blue-100/80 mt-3 max-w-xl leading-relaxed">{season.description}</p>}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-500">{loading ? "Finding tours for this season…" : `${tours.length} group tours departing in ${season?.label || "this season"}`}</p>
          <div className="flex gap-2">
            {REGIONS.map((option) => (
              <button key={option.value} type="button" onClick={() => setRegion(option.value)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${region === option.value ? "border-[#1E88E5] bg-[#1E88E5] text-white" : "border-slate-200 bg-white text-slate-600 hover:border-[#1E88E5]"}`}>
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {error && <p role="status" className="mb-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">{error}</p>}
        {loading ? (
          <div role="status" aria-label="Loading season tours" className="flex justify-center py-20"><Loader2 className="animate-spin text-[#1E88E5]" /></div>
        ) : !tours.length && !error ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <h2 className="text-lg font-bold">No departures listed for this season yet</h2>
            <p className="mt-2 text-sm text-slate-500">Contact our team and we'll plan the right {season?.label} journey for you.</p>
            <Link to="/contact" className="mt-5 inline-block rounded-full bg-[#1E88E5] px-5 py-2 text-sm font-bold text-white">Contact us</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {tours.map(({ product, dates }) => (
              <VeenaTourCard key={product.code} pkg={{ ...product, travelType: 'GIT' }} departure={dates.slice(0, 3).map(formatItineraryDate).join(' · ')} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
