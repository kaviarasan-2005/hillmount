import MediaImage from "../components/MediaImage";
import { mediaUrl } from "../utils/media";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Search, Sun, Utensils, Waves, Loader2, SlidersHorizontal, Minus, Plus, X } from "lucide-react";
import TourSelect from "../components/TourSelect";
import { API } from "../components/adminComponents/apiHelper";
import { useDayOutings } from "../services/dayOutings";
import { filterOutings, groupTotal, guestCount, money, OUTING_EXPERIENCES, BUDGET_OPTIONS } from "../utils/dayOutings";
import { SITE_ICONS } from "../data/siteIcons";

const EMPTY_FILTERS = { destination: "", experience: "", budget: "", pool: "", search: "" };
const choices = (values) => values.map((value) => ({ value, label: value }));
export const outingImage = (outing) => mediaUrl(outing.heroImage);

export default function DayOuting() {
  const { outings, loading, error } = useDayOutings();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [adults, setAdults] = useState(10);
  const [compared, setCompared] = useState([]);
  const results = useRef(null);
  const comparisonRef = useRef(null);
  const scrollToComparison = useRef(false);
  useEffect(() => {
    if (scrollToComparison.current && comparisonRef.current) {
      comparisonRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      scrollToComparison.current = false;
    }
  }, [compared]);
  const set = (key, value) => setFilters((previous) => ({ ...previous, [key]: value }));
  const filtered = filterOutings(outings, filters);
  const comparison = outings.filter((outing) => compared.includes(outing._id));
  const toggleCompare = (id) => {
    scrollToComparison.current = !compared.includes(id) && compared.length < 3;
    setCompared((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : previous.length < 3 ? [...previous, id] : previous);
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-20 text-[#142b49]">
      <div className="relative isolate overflow-hidden bg-[#123555]">
        <img src={SITE_ICONS.dayOuting} alt="" aria-hidden="true" className="absolute right-6 md:right-20 top-1/2 -translate-y-1/2 h-36 md:h-52 w-auto object-contain opacity-25 -z-20 hidden sm:block" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#102d4b]/95 to-[#102d4b]/35 -z-10" />
        <div className="max-w-7xl mx-auto px-5 py-20 md:py-28">
          <p className="text-blue-200 text-xs font-bold uppercase tracking-[0.25em] mb-4">A little escape. A whole day of memories.</p>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight">Your perfect day out</h1>
          <p className="text-blue-100 mt-5 max-w-xl leading-relaxed">Unwind by the pool, reconnect with family, or bring your team together. Explore resort experiences for a refreshing break.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <form onSubmit={(event) => { event.preventDefault(); results.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className="relative -mt-7 rounded-2xl border border-blue-100 bg-white shadow-lg shadow-blue-900/5 p-5 grid sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div><p className="text-xs font-bold mb-2">Destination</p><TourSelect label="Destination" value={filters.destination} onChange={(value) => set("destination", value)} options={[{ value: "", label: "All locations" }, ...choices([...new Set(outings.map((outing) => outing.destination).filter(Boolean))])]} /></div>
          <div><p className="text-xs font-bold mb-2">Experience</p><TourSelect label="Experience" value={filters.experience} onChange={(value) => set("experience", value)} options={[{ value: "", label: "All experiences" }, ...choices(OUTING_EXPERIENCES)]} /></div>
          <div><p className="text-xs font-bold mb-2">Budget / adult</p><TourSelect label="Budget per adult" value={filters.budget} onChange={(value) => set("budget", value)} options={[{ value: "", label: "Any budget" }, ...BUDGET_OPTIONS]} /></div>
          <div><p className="text-xs font-bold mb-2">Swimming pool</p><TourSelect label="Swimming pool" value={filters.pool} onChange={(value) => set("pool", value)} options={[{ value: "", label: "Any" }, { value: "yes", label: "Pool included" }, { value: "no", label: "Without pool" }]} /></div>
          <button className="min-h-12 rounded-xl bg-[#1E88E5] hover:bg-[#175384] text-white font-bold text-sm px-4 flex items-center justify-center gap-2">Search <ArrowRight size={17} /></button>
        </form>

        <div ref={results} className="pt-12 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div><p className="text-[#1E88E5] text-xs font-bold uppercase tracking-widest mb-2">Make time for a break</p><h2 className="text-2xl md:text-3xl font-extrabold">Explore Day Outings</h2><p className="text-sm text-slate-500 mt-2">{loading ? "" : `${filtered.length} experiences to explore`}</p></div>
            <button onClick={() => setFilters(EMPTY_FILTERS)} className="text-sm text-[#1E88E5] font-semibold hover:underline">Clear all filters</button>
          </div>
          {error && <p role="status" className="mb-4 text-sm text-amber-800 bg-amber-50 rounded-xl p-4">{error}</p>}
          {outings.some((outing) => outing.sample) && <p className="mb-6 text-xs leading-relaxed text-slate-500">Sample experiences · Names, locations, rates and facilities are illustrative. Confirm resort details and availability before booking.</p>}

          <div className="grid lg:grid-cols-[250px_1fr] gap-6">
            <aside className="rounded-2xl bg-white border border-slate-200 p-5 h-fit lg:sticky lg:top-24">
              <h3 className="flex items-center gap-2 font-bold mb-5"><SlidersHorizontal size={17} className="text-[#1E88E5]" /> Refine your day out</h3>
              <div className="relative mb-6"><input aria-label="Search day outings" placeholder="Search resorts or locations" value={filters.search} onChange={(event) => set("search", event.target.value)} className="w-full rounded-xl border border-slate-200 py-3 pl-3 pr-9 text-xs focus:outline-none focus:border-[#1E88E5]" /><Search size={15} className="absolute right-3 top-3.5 text-slate-400" /></div>
              <fieldset><legend className="text-xs font-bold mb-3">Outing type</legend><div className="grid grid-cols-2 lg:grid-cols-1 gap-3">{["", ...OUTING_EXPERIENCES].map((value) => <label key={value} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer"><input type="radio" name="outing-type" checked={filters.experience === value} onChange={() => set("experience", value)} className="accent-[#1E88E5]" />{value || "All outings"}</label>)}</div></fieldset>
              <label htmlFor="outing-adults" className="block text-xs font-bold mt-6 mb-3">Number of adults</label>
              <div className="flex items-center rounded-xl border border-slate-200 overflow-hidden"><button aria-label="Remove one adult" disabled={adults <= 1} onClick={() => setAdults((value) => Math.max(1, value - 1))} className="p-3 hover:bg-blue-50 disabled:opacity-30"><Minus size={15} /></button><input id="outing-adults" type="number" min="1" max="999" value={adults} onChange={(event) => setAdults(guestCount(event.target.value, 1))} className="min-w-0 w-full text-center text-sm outline-none" /><button aria-label="Add one adult" disabled={adults >= 999} onClick={() => setAdults((value) => guestCount(value + 1, 1))} className="p-3 hover:bg-blue-50 disabled:opacity-30"><Plus size={15} /></button></div>
              <p className="text-xs text-slate-400 mt-3">Group estimates update as you change the number of adults.</p>
            </aside>

            <div className="space-y-5 min-w-0">
              {loading && <div role="status" aria-label="Loading day outings" className="py-20 flex justify-center"><Loader2 className="animate-spin text-[#1E88E5]" /></div>}
              {!loading && !filtered.length && <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center"><h3 className="font-bold text-lg">No outings match these filters</h3><button onClick={() => setFilters(EMPTY_FILTERS)} className="text-[#1E88E5] text-sm mt-4 underline">Show all outings</button></div>}
              {filtered.map((outing) => <article key={outing._id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden grid sm:grid-cols-[210px_1fr] hover:shadow-md transition-shadow">
                <Link to={`/day-outing/${outing.slug}`} className="relative block min-h-48 bg-blue-50"><MediaImage src={outingImage(outing)} alt={outing.title} className={`h-48 sm:h-full w-full sm:absolute sm:inset-0 ${outing.sample ? "object-contain p-10" : "object-cover"}`} />{outing.sample && <span className="absolute top-3 left-3 text-[10px] bg-white/95 rounded-full px-2.5 py-1 font-bold">Sample experience</span>}</Link>
                <div className="p-5 md:p-6">
                  <div className="flex justify-between gap-3"><div><p className="text-xs text-[#1E88E5] font-bold mb-1">{outing.dayOuting?.experience || "Day outing"}</p><Link to={`/day-outing/${outing.slug}`} className="text-lg font-extrabold hover:text-[#1E88E5]">{outing.title}</Link><p className="flex items-center gap-1 text-xs text-slate-500 mt-2"><MapPin size={13} />{outing.destination || "Location to be confirmed"} · {outing.highlights?.length || 0} activities</p></div><div className="text-right shrink-0"><p className="text-xl font-extrabold text-[#175384]">{outing.price > 0 ? money(outing.price) : "On request"}</p><p className="text-[11px] text-slate-400">per adult</p></div></div>
                  <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 my-5"><span className="flex gap-1 items-center"><Waves size={14} className="text-[#1E88E5]" />{outing.dayOuting?.pool == null ? "Pool: confirm" : outing.dayOuting.pool ? "Pool included" : "No pool"}</span><span className="flex gap-1 items-center"><Utensils size={14} className="text-[#1E88E5]" />{outing.dayOuting?.meals == null ? "Meals: confirm" : outing.dayOuting.meals ? "Meals included" : "Meals extra"}</span><span className="flex gap-1 items-center"><Sun size={14} className="text-[#1E88E5]" />Day outing</span></div>
                  <div className="flex flex-wrap gap-3 justify-between items-end border-t border-slate-100 pt-4"><div><p className="text-[11px] text-slate-400">Estimated group cost · {adults} adults</p><p className="font-bold mt-1">{outing.price > 0 ? money(groupTotal(outing, adults)) : "On request"}</p></div><div className="flex gap-2"><button aria-pressed={compared.includes(outing._id)} disabled={compared.length >= 3 && !compared.includes(outing._id)} onClick={() => toggleCompare(outing._id)} className={`text-xs px-3 py-2 rounded-full border disabled:opacity-40 ${compared.includes(outing._id) ? "bg-blue-50 text-[#1E88E5] border-blue-200" : "border-slate-200 hover:bg-slate-50"}`}>{compared.includes(outing._id) ? "Selected" : "Compare"}</button><Link to={`/day-outing/${outing.slug}`} className="text-xs font-bold px-4 py-2 rounded-full bg-[#1E88E5] hover:bg-[#175384] text-white">View details →</Link></div></div>
                </div>
              </article>)}
            </div>
          </div>

          {comparison.length > 0 && <section ref={comparisonRef} aria-label="Compare day outings" className="scroll-mt-40 mt-8 rounded-2xl border border-blue-100 bg-white p-5 md:p-7"><div className="flex justify-between gap-4 mb-5"><h2 className="font-extrabold text-xl">Compare your day out <span className="text-sm font-normal text-slate-400">({comparison.length}/3)</span></h2><button onClick={() => setCompared([])} className="text-sm text-[#1E88E5]">Clear comparison</button></div><div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead><tr><th className="p-3">Experience</th>{comparison.map((outing) => <th key={outing._id} className="p-3 min-w-44"><div className="flex gap-2 items-center justify-between">{outing.title}<button aria-label={`Remove ${outing.title} from comparison`} onClick={() => toggleCompare(outing._id)}><X size={14} /></button></div></th>)}</tr></thead><tbody>{[
            ["Location", (outing) => outing.destination || "To be confirmed"],
            ["Per adult", (outing) => outing.price > 0 ? money(outing.price) : "On request"],
            ["Group estimate", (outing) => outing.price > 0 ? money(groupTotal(outing, adults)) : "On request"],
            ["Pool", (outing) => outing.dayOuting?.pool == null ? "To be confirmed" : outing.dayOuting.pool ? "Included" : "Not included"],
            ["Activities", (outing) => (outing.highlights || []).join(", ") || "To be confirmed"],
          ].map(([label, render]) => <tr key={label} className="border-t border-slate-100"><th className="p-3 font-medium text-slate-500">{label}</th>{comparison.map((outing) => <td key={outing._id} className="p-3">{render(outing)}</td>)}</tr>)}</tbody></table></div></section>}
        </div>
      </div>
    </div>
  );
}
