import TourSearchBar from "../components/TourSearchBar";
import TourSelect from "../components/TourSelect";
import { sortTours, TOUR_SORT_OPTIONS } from "../utils/tourSorting";
import TourCard from "../components/VeenaTourCard";
import TourListingHeader from "../components/TourListingHeader";
import { DURATION_OPTIONS, matchesDuration, matchesWorldPackage } from "../utils/tourFilters.js";
import DestinationOverview from "../components/DestinationOverview";
import { useState, useRef, useEffect, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ChevronDown, ChevronLeft, ChevronRight, Star, Moon, MapPin, Headphones, BadgeCheck,
  Clock, Wallet, Compass, Search, Globe, Loader2, Calendar
} from "lucide-react";
import { fetchAllProducts } from "../services/veenaWorldApi";
import TestimonialsBlogNewsletter from "../components/TestimonialsBlogNewsletter";
import { CUSTOMIZED_HOLIDAY_PACKAGES } from "../data/customizedPackagesData";

/* ─── scroll-reveal ─── */
const SlideIn = ({ children, delay = 0 }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className="h-full"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateX(0)" : "translateX(30px)",
        transition: `opacity 0.5s ease ${delay}s, transform 0.5s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  );
};

const FILTER_FIELDS = [
  {
    key: "sector", label: "Continent / Sector", icon: MapPin,
    options: ["All Sectors", "Europe", "America", "South East Asia", "Middle East", "Australia", "Africa"],
  },
  {
    key: "duration", label: "Duration", icon: Clock,
    options: ["Any Duration", ...DURATION_OPTIONS],
  },
  {
    key: "budget", label: "Budget Range", icon: Wallet,
    options: ["Any Budget", "Under ₹1,00,000", "₹1,00,000 - ₹3,00,000", "Above ₹3,00,000"],
  },
];

const DEFAULT_FILTERS = {
  sector: "All Sectors",
  duration: "Any Duration",
  budget: "Any Budget",
};


const matchesBudget = (price, f) =>
  f === "Any Budget" ? true
  : f === "Under ₹1,00,000" ? price < 100000
  : f === "₹1,00,000 - ₹3,00,000" ? price >= 100000 && price <= 300000
  : price > 300000;

/* ─── Search Filter Bar ─── */
const SearchFilterBar = (props) => <TourSearchBar fields={FILTER_FIELDS} {...props} />;
/* ─── Sector tabs: "All of World (n) | Europe (n) | ..." built from the live API sectors ─── */
const SectorTabs = ({ total, sectors, active, onSelect }) => {
  const scroller = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const measure = () => {
    const el = scroller.current;
    if (!el) return;
    setEdges({ left: el.scrollLeft > 2, right: el.scrollLeft < el.scrollWidth - el.clientWidth - 2 });
  };
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [sectors.length]);
  const scrollBy = (dir) => scroller.current?.scrollBy({ left: dir * 280, behavior: "smooth" });
  const tabs = [{ name: "All Sectors", label: "All of World", count: total }, ...sectors.map((sector) => ({ ...sector, label: sector.name }))];
  return (
    <div className="relative mb-6 flex items-center rounded-xl border border-gray-100 bg-white shadow-xs">
      <button type="button" aria-label="Scroll sectors left" onClick={() => scrollBy(-1)} disabled={!edges.left}
        className="shrink-0 px-2 py-3 text-gray-400 hover:text-[#1E88E5] disabled:opacity-30 cursor-pointer"><ChevronLeft size={18} /></button>
      <div ref={scroller} onScroll={measure} role="tablist" aria-label="World sectors"
        className="flex flex-1 gap-1 overflow-x-auto scroll-smooth" style={{ scrollbarWidth: "none" }}>
        {tabs.map((tab) => (
          <button key={tab.name} type="button" role="tab" aria-selected={active === tab.name} onClick={() => onSelect(tab.name)}
            className={`shrink-0 whitespace-nowrap border-b-[3px] px-4 py-3 text-[13.5px] transition cursor-pointer ${active === tab.name ? "border-[#1E88E5] font-semibold text-[#1E88E5]" : "border-transparent text-gray-700 hover:text-[#1E88E5]"}`}>
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>
      <button type="button" aria-label="Scroll sectors right" onClick={() => scrollBy(1)} disabled={!edges.right}
        className="shrink-0 px-2 py-3 text-gray-400 hover:text-[#1E88E5] disabled:opacity-30 cursor-pointer"><ChevronRight size={18} /></button>
    </div>
  );
};

/* ─── World Tour Card ─── */
/* ─── Main WorldTours Component ─── */
const WorldTours = ({ destinationOverride = "", tourismTitle = "", intro = null } = {}) => {
  const [searchParams] = useSearchParams();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState('popularity');
  const resultsRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    setLoadError("");
    Promise.allSettled([
      fetchAllProducts({ ProductType: "World", PageSize: 200 }),
      fetchAllProducts({ TravelType: "FIT", PageSize: 100 }),
    ]).then(([gitRes, fitRes]) => {
      if (gitRes.status === "rejected" || gitRes.value?.error) setLoadError("Live international packages could not be loaded. Please retry.");
      let combined = [];
      if (gitRes.status === "fulfilled" && gitRes.value?.products?.length) {
        combined = [...gitRes.value.products];
      }
      if (fitRes.status === "fulfilled" && fitRes.value?.products?.length) {
        const worldFit = fitRes.value.products.filter(p => p.type === "World");
        const existingCodes = new Set(combined.map(p => p.code));
        worldFit.forEach(p => {
          if (!existingCodes.has(p.code)) combined.push(p);
        });
      }

      // Merge static fallback World customized packages if missing
      const staticWorld = CUSTOMIZED_HOLIDAY_PACKAGES.filter(p => p.type === "World");
      const existingCodes = new Set(combined.map(p => p.code));
      staticWorld.forEach(p => {
        if (!existingCodes.has(p.code)) {
          combined.push({
            id: p.id,
            code: p.code,
            title: p.title,
            days: p.days,
            sectorName: p.sectorName,
            startingLocation: p.startingLocation,
            image: p.image,
            type: p.type,
            travelType: p.travelType,
            visits: p.visits,
            price: [{ discountedAmount: p.price }],
            subCategories: p.subCategories.map(s => ({ subCategoryName: s }))
          });
        }
      });

      setPackages(combined);
    }).finally(() => setLoading(false));
  }, [reloadKey]);

  useEffect(() => {
    const sectorParam = searchParams.get("sector");
    if (sectorParam && !destinationOverride) {
      setSearchTerm("");
      setFilters({ ...DEFAULT_FILTERS, sector: sectorParam });
      return;
    }
    const q = destinationOverride || searchParams.get("search") || searchParams.get("destination");
    if (q) {
      setSearchTerm(q);
      const matchOpt = FILTER_FIELDS[0].options.find((opt) => opt.toLowerCase() === q.toLowerCase());
      setFilters({ ...DEFAULT_FILTERS, sector: matchOpt || "All Sectors" });
    } else {
      setSearchTerm("");
      setFilters(DEFAULT_FILTERS);
    }
  }, [searchParams, destinationOverride]);

  const handleFilterSelect = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
  };

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const sectorNames = useMemo(() => new Set(packages.map((p) => p.sectorName).filter(Boolean)), [packages]);

  const matchesSearch = (pkg, query, sectorFilter) => {
    const pPrice = pkg.price?.[0]?.discountedAmount || pkg.price?.[0]?.asPerTourPrice || pkg.price?.[0]?.basicINR || 0;
    
    if (!matchesDuration(pkg.days, filters.duration)) return false;
    if (!matchesBudget(pPrice, filters.budget)) return false;

    const visitsText = (pkg.visits || [])
      .map(v => `${v.city || ""} ${v.state || ""} ${v.country || ""}`)
      .join(" ");

    const sectorMatch =
      !sectorFilter || sectorFilter === "All Sectors" ||
      (sectorNames.has(sectorFilter) ? pkg.sectorName === sectorFilter : false) ||
      (!sectorNames.has(sectorFilter) && (
      (pkg.sectorName || "").toLowerCase().includes(sectorFilter.toLowerCase()) ||
      (pkg.title || "").toLowerCase().includes(sectorFilter.toLowerCase()) ||
      visitsText.toLowerCase().includes(sectorFilter.toLowerCase())));

    if (!sectorMatch) return false;

    if (!query || !query.trim()) return true;

    return matchesWorldPackage(pkg, query);

  };

  const travelType = searchParams.get('travelType');
  const typedPackages = useMemo(() => packages.filter((p) => !travelType || (p.travelType || 'GIT') === travelType), [packages, travelType]);
  const filteredPackages = sortTours(typedPackages.filter((p) => matchesSearch(p, searchTerm, filters.sector)), sortOrder);

  // Every sector the API returns, with its package count (largest first).
  const sectorCounts = useMemo(() => {
    const counts = {};
    typedPackages.forEach((p) => { if (p.sectorName) counts[p.sectorName] = (counts[p.sectorName] || 0) + 1; });
    return Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [typedPackages]);
  const filterFields = useMemo(() => FILTER_FIELDS.map((field) => field.key === "sector"
    ? { ...field, options: ["All Sectors", ...sectorCounts.map((sector) => sector.name)] }
    : field), [sectorCounts]);
  const selectSector = (sector) => { setSearchTerm(""); setFilters((f) => ({ ...f, sector })); };

  return (
    <div className="w-full bg-slate-50/50 font-inter min-h-screen pb-16">
      {/* Hero Banner Header (replaced by the destination intro on footer destination pages) */}
      {intro ? <div className="max-w-7xl mx-auto px-4 pt-5">{intro}</div> : (
      <TourListingHeader title={tourismTitle || "World Tour Packages"} tagline="Explore International Destinations" description={tourismTitle ? `Browse available tours and holiday packages for ${destinationOverride}.` : "Discover international group tours with guided itineraries and multiple departure dates."} />
      )}

      <div className={`max-w-7xl mx-auto px-4 relative z-20 ${intro ? "" : "pt-6"}`}>
        {/* Search & Filter Bar */}
        <SearchFilterBar
          filters={filters}
          onSelect={handleFilterSelect}
          onSearch={scrollToResults}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          fields={filterFields}
        />

        {!destinationOverride && sectorCounts.length > 0 && (
          <SectorTabs total={typedPackages.length} sectors={sectorCounts} active={filters.sector} onSelect={selectSector} />
        )}

        {/* Results Header */}
        <div ref={resultsRef} className="flex items-center justify-between mb-5 flex-wrap gap-2 scroll-mt-24">
          <span className="text-[14px] font-bold text-gray-800">
            {loading ? "Loading World Packages..." : `Showing ${filteredPackages.length} International Packages`}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-gray-500">Sort by:</span>
            <div className="w-48"><TourSelect label="Sort tours" value={sortOrder} onChange={setSortOrder} options={TOUR_SORT_OPTIONS} /></div>
          </div>
        </div>

        {loadError && <div role="status" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{loadError} <button onClick={() => setReloadKey((key) => key + 1)} className="font-bold underline">Retry</button></div>}
        {/* Product Cards Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 bg-white rounded-2xl shadow-xs">
            <Loader2 size={36} className="animate-spin text-[#1E88E5]" />
            <p className="text-sm font-semibold text-gray-600">Fetching live international packages...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-5">
            {filteredPackages.map((pkg, i) => (
              <TourCard key={pkg.code || pkg.id || i} pkg={pkg} delay={i * 0.04} />
            ))}
          </div>
        )}

        {!loading && !loadError && filteredPackages.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center shadow-xs">
            <Globe size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-base font-bold text-gray-700">No international packages matched your search.</p>
            <p className="text-xs text-gray-500 mt-1">Try clearing your filters or searching for another country.</p>
          </div>
        )}

        <DestinationOverview destination={destinationOverride || searchTerm.trim() || (filters.sector === 'All Sectors' ? '' : filters.sector)} packages={filteredPackages} loading={loading} />

        {/* Testimonials / Newsletter section */}
        <div className="mt-14">
          <TestimonialsBlogNewsletter region="World" destination={searchTerm || (filters.sector === "All Sectors" ? "" : filters.sector)} />
        </div>
      </div>
    </div>
  );
};

export default WorldTours;
