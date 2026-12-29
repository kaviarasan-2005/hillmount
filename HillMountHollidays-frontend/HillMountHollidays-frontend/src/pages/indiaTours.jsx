import TourSearchBar from "../components/TourSearchBar";
import TourCard from "../components/VeenaTourCard";
import TourListingHeader from "../components/TourListingHeader";
import { matchesIndiaZone, INDIA_REGIONS, INDIA_SEASONS } from "../utils/indiaZones";
import TourSelect from "../components/TourSelect";
import DestinationOverview from "../components/DestinationOverview";
import { sortTours, TOUR_SORT_OPTIONS } from "../utils/tourSorting";
import {
  INDIA_DESTINATION_OPTIONS,
  INDIA_DURATION_OPTIONS,
  INDIA_BUDGET_OPTIONS,
  DEFAULT_INDIA_FILTERS,
  parseIndiaTourUrlParams,
  buildIndiaTourSearchParams,
  clearIndiaTourFilterParams,
  matchesIndiaTour,
} from "../utils/indiaTourUrlParams";
import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ChevronDown, Star, Phone, Mail,
  Calendar, Users, Moon, MapPin, Headphones, BadgeCheck,
  Clock, CalendarDays, Wallet, Compass, Search, Globe, Loader2
} from "lucide-react";
import { fetchAllProducts } from "../services/veenaWorldApi";
import IndiaByZone from "../components/IndiaByZone";
import HorizontalScroller from "../components/HorizontalScroller";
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
        transform: visible ? "translateX(0)" : "translateX(40px)",
        transition: `opacity 0.55s ease ${delay}s, transform 0.55s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  );
};

const FILTER_FIELDS = [
  {
    key: "destination", label: "Destination", icon: MapPin,
    options: INDIA_DESTINATION_OPTIONS,
  },
  {
    key: "duration", label: "Duration", icon: Clock,
    options: INDIA_DURATION_OPTIONS,
  },
  {
    key: "budget", label: "Budget", icon: Wallet,
    options: INDIA_BUDGET_OPTIONS,
  },
];

const DEFAULT_FILTERS = DEFAULT_INDIA_FILTERS;

const WHY_CHOOSE = [
  { icon: Compass,    title: "Trusted Travel Expertise",           text: "Destination knowledge and practical experience with our destination specialist." },
  { icon: BadgeCheck, title: "Carefully Selected Experiences",     text: "Quality accommodation, convenient travel and meaningful experiences." },
  { icon: Headphones, title: "End-to-End 24/7 Travel Assistance",  text: "From your initial enquiry and booking to your return home." },
  { icon: Wallet,     title: "Zero Hidden Costs",                  text: "We clearly explain the applicable charges before you confirm your booking." },
  { icon: Globe,      title: "Domestic & International Holidays",  text: "Wide selection of holidays across the world for families, women, couples, seniors and solo travellers." },
  { icon: Users,      title: "Multiple Group Tour Options",        text: "Different destinations, multiple departure dates and durations." },
];

/* ─── search filter bar ─── */
const SearchFilterBar = (props) => <TourSearchBar fields={FILTER_FIELDS} {...props} />;
/* ─── tour card (live API format) ─── */
/* ─── main component ─── */
const IndiaTours = ({ destinationOverride = "", tourismTitle = "", intro = null } = {}) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialUrlState = parseIndiaTourUrlParams(searchParams);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMore, setShowMore] = useState(false);
  const [filters, setFilters] = useState(initialUrlState.filters);
  const [searchTerm, setSearchTerm] = useState(initialUrlState.searchTerm);
  const [sortOrder, setSortOrder] = useState(initialUrlState.sortOrder);
  const resultsRef = useRef(null);
  const lastWrittenQueryRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    Promise.allSettled([
      fetchAllProducts({ ProductType: "Indian", PageSize: 200 }),
      fetchAllProducts({ TravelType: "FIT", PageSize: 100 }),
    ]).then(([gitRes, fitRes]) => {
      let combined = [];
      if (gitRes.status === "fulfilled" && gitRes.value?.products?.length) {
        combined = [...gitRes.value.products];
      }
      if (fitRes.status === "fulfilled" && fitRes.value?.products?.length) {
        const indianFit = fitRes.value.products.filter(p => p.type === "Indian");
        const existingCodes = new Set(combined.map(p => p.code));
        indianFit.forEach(p => {
          if (!existingCodes.has(p.code)) combined.push(p);
        });
      }

      // Also merge static fallback Indian customized packages if missing
      const staticIndian = CUSTOMIZED_HOLIDAY_PACKAGES.filter(p => p.type === "Indian");
      const existingCodes = new Set(combined.map(p => p.code));
      staticIndian.forEach(p => {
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
  }, []);

  useEffect(() => {
    const currentQuery = searchParams.toString();
    if (lastWrittenQueryRef.current === currentQuery) {
      lastWrittenQueryRef.current = null;
      return;
    }
    const parsed = parseIndiaTourUrlParams(searchParams);
    setFilters(parsed.filters);
    setSearchTerm(parsed.searchTerm);
    setSortOrder(parsed.sortOrder);
  }, [searchParams]);

  const syncUrlParams = ({ nextFilters = filters, nextSearchTerm = searchTerm, nextSortOrder = sortOrder }) => {
    const nextParams = buildIndiaTourSearchParams(searchParams, {
      filters: nextFilters,
      searchTerm: nextSearchTerm,
      sortOrder: nextSortOrder,
    });
    const nextQuery = nextParams.toString();
    if (nextQuery !== searchParams.toString()) {
      lastWrittenQueryRef.current = nextQuery;
      setSearchParams(nextParams, { replace: true, state: { preserveScroll: true } });
    }
  };

  const handleFilterSelect = (key, value) => {
    const nextFilters = { ...filters, [key]: value };
    setFilters(nextFilters);
    syncUrlParams({ nextFilters });
  };

  const handleSearchTermChange = (value) => {
    setSearchTerm(value);
    syncUrlParams({ nextSearchTerm: value });
  };

  const handleSortChange = (value) => {
    setSortOrder(value);
    syncUrlParams({ nextSortOrder: value });
  };

  const clearAllFilters = () => {
    if (destinationOverride) {
      navigate("/india-tours");
      return;
    }
    const nextParams = clearIndiaTourFilterParams(searchParams);
    const nextQuery = nextParams.toString();
    lastWrittenQueryRef.current = nextQuery;
    setSearchTerm("");
    setFilters(DEFAULT_FILTERS);
    setSortOrder("popularity");
    setSearchParams(nextParams, { replace: true, state: { preserveScroll: true } });
  };

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const zoneFilter = { region: searchParams.get('region') || '', city: searchParams.get('city') || '', state: searchParams.get('state') || '', season: searchParams.get('season') || '' };
  const zoneLabel = INDIA_REGIONS.find((item) => item.value === zoneFilter.region)?.label || INDIA_SEASONS.find((item) => item.value === zoneFilter.season)?.label || zoneFilter.city || zoneFilter.state;
  const travelType = searchParams.get('travelType');
  const filteredPackages = sortTours(
    packages.filter(
      (p) =>
        (!travelType || (p.travelType || "GIT") === travelType) &&
        matchesIndiaTour(p, { searchTerm, filters, destinationOverride }) &&
        matchesIndiaZone(p, zoneFilter)
    ),
    sortOrder
  );
  const activeFilterText = searchTerm.trim() || (filters.destination !== "Any Destination" ? filters.destination : "");
  const hasActiveFilters = Boolean(
    searchTerm.trim() ||
    filters.destination !== DEFAULT_FILTERS.destination ||
    filters.duration !== DEFAULT_FILTERS.duration ||
    filters.budget !== DEFAULT_FILTERS.budget ||
    sortOrder !== "popularity" ||
    zoneLabel
  );

  return (
    <div className="w-full bg-white font-inter min-h-screen pb-16">
      {!intro && <TourListingHeader title={tourismTitle || "India Tour Packages"} tagline="Explore Indian Destinations" description={tourismTitle ? `Browse available tours and holiday packages for ${destinationOverride}.` : "Discover India with guided group tours, carefully planned itineraries and multiple departure dates."} />}
      <div className="max-w-7xl mx-auto px-4 pt-5">

        {intro}

        {/* Breadcrumb */}
        <p className="text-[11px] text-gray-400 mb-3">
          Home &gt; <span className="text-gray-600">{tourismTitle || "India Tour Packages"}</span>
        </p>

        {/* ── SEARCH FILTER BAR ── */}
        <SearchFilterBar
          filters={filters}
          onSelect={handleFilterSelect}
          onSearch={scrollToResults}
          searchTerm={searchTerm}
          setSearchTerm={handleSearchTermChange}
        />

        {/* ── RESULTS HEADER ── */}
        {zoneLabel && <div className="flex items-center gap-3 text-sm text-[#175384] mb-4"><span>Showing: <strong>{zoneLabel}</strong></span><button type="button" onClick={() => setSearchParams((previous) => { const next = new URLSearchParams(previous); ['region', 'city', 'state', 'season'].forEach((key) => next.delete(key)); return next; }, { replace: true, state: { preserveScroll: true } })} className="text-xs text-[#1E88E5] underline cursor-pointer">Clear zone filter</button></div>}
        <div ref={resultsRef} className="flex items-center justify-between mb-4 flex-wrap gap-2 scroll-mt-24">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-[13.5px] font-semibold text-gray-700">
              {loading
                ? null
                : activeFilterText
                ? `Showing ${filteredPackages.length} Live Tours for "${activeFilterText}"`
                : `Showing ${filteredPackages.length} Live Indian Tours`}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-[#1E88E5] hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-gray-500">Sort by:</span>
            <div className="w-48"><TourSelect label="Sort tours" value={sortOrder} onChange={handleSortChange} options={TOUR_SORT_OPTIONS} /></div>
          </div>
        </div>

        {/* ── TOUR GRID ── */}
        {loading ? (
          <div role="status" aria-label="Loading tours" className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 size={32} className="animate-spin text-[#1E88E5]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4">
            {filteredPackages.map((pkg, i) => (
              <TourCard key={pkg.code || pkg.id || i} pkg={pkg} delay={i * 0.04} />
            ))}
          </div>
        )}
        {!loading && filteredPackages.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-2xl my-4">
            <p className="text-[15px] font-bold text-gray-700 mb-1">
              No live packages matched "{activeFilterText || zoneLabel || "your selected filters"}".
            </p>
            <p className="text-[12.5px] text-gray-500 mb-4">
              Try clearing your search or explore all available Indian tour packages.
            </p>
            <button
              onClick={clearAllFilters}
              className="bg-[#1E88E5] hover:bg-[#084298] text-white text-[12px] font-bold px-5 py-2.5 rounded-xl transition cursor-pointer"
            >
              Show All India Tours
            </button>
          </div>
        )}

      {(destinationOverride || searchTerm.trim() || filters.destination !== 'Any Destination') ? (
        <DestinationOverview destination={destinationOverride || searchTerm.trim() || filters.destination} packages={filteredPackages} loading={loading} />
      ) : (
      /* Default article when no destination is selected. */
          <div className="flex-1 mt-10 overflow-hidden border-t border-gray-200 pt-8">
            <h1 className="text-[24px] font-extrabold text-gray-900 mb-3 leading-tight">
              India Tour Packages
            </h1>
            <p className="text-[12.5px] text-gray-600 leading-relaxed mb-2">
              The unique spirit of this land comes with ethnic evolutionary life, completely different from
              anywhere on the globe, is the land where your soul truly be revived.
            </p>


                <h2 className="text-[13.5px] font-bold text-gray-900 mb-2 mt-3">
                  What kind of diversity can you expect when visiting India?
                </h2>
                <p className="text-[12.5px] text-gray-600 leading-relaxed mb-3">
                  India is from head to foot, the diversity of India's regions that you can expect from nature. Gems and
                  cities will each hold its unique appeal, everything its really wanted has India offers from type of that
                  land to this. It is an exploration of the vast variety that India offers, from bustling cultural
                  destinations full of history and variety of culture and India's true nature. So if you are looking for
                  top-of-the-line Indian experiences we can also offer a wide variety of international experiences to help
                  you plan a trip in India like no other!
                </p>

                <h2 className="text-[13.5px] font-bold text-gray-900 mb-2">
                  How to enjoy a memorable trip in India?
                </h2>
                <p className="text-[12.5px] text-gray-600 leading-relaxed mb-3">
                  Among the countless attractions in these top cities there are also many sites you might've encountered
                  while visiting India's cultural heritage. Additionally, there are several recommended tours and beaches,
                  road activities, ancient ruins and temples, gaping deserts, the world of Himalaya and its tall glaciers.
                  Be thorough to see a wide variety of what India has to offer which includes all the grand local activities
                  and natural locations that the country contributes and cherishes to.
                </p>
 {showMore && (
              <>
                <h2 className="text-[13.5px] font-bold text-gray-900 mb-2">
                  Why Choose HillMount for Exciting India Tour packages?
                </h2>
                <p className="text-[12.5px] text-gray-600 leading-relaxed mb-2">
                  HillMount offers a wide range of India tour packages that are designed to turn your travel dreams into
                  reality. Whether you're planning a history trip, a romantic getaway or seeking adventure, there's a
                  HillMount package for everyone. Our holidays are designed with comfortable hotels, enjoyable activities,
                  handpicked local guides and great experts that ensure you're visiting historic sites right across the
                  country that contributes and cherishes its cultural heritage.
                </p>
              </>
            )}

            <button
              onClick={() => setShowMore(!showMore)}
              className="text-[12px] text-blue-600 font-semibold hover:underline cursor-pointer mt-1"
            >
              {showMore ? "Show Less ▲" : "Show More ▼"}
            </button>
          </div>
      )}
        {/* ── WHY CHOOSE HILLMOUNT HOLIDAYS ── */}
        <div className="mt-12 bg-gray-50 rounded-2xl px-6 py-10">
          <h2 className="text-center text-[19px] md:text-[22px] font-bold text-gray-900 mb-8">
            <span className="text-[#1E88E5]">⇝</span> Why Choose HillMount Holidays? <span className="text-[#1E88E5]">⇜</span>
          </h2>
          {(() => {
            const renderCard = ({ icon: Icon, title, text }, wrapCls) => (
              <div key={title} className={`flex flex-col items-center text-center ${wrapCls}`}>
                <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center mb-3">
                  <Icon size={20} className="text-[#1E88E5]" />
                </div>
                <h3 className="text-[12px] font-bold text-gray-900 mb-1 leading-snug">{title}</h3>
                <p className="text-[10.5px] text-gray-500 leading-relaxed">{text}</p>
              </div>
            );
            return (
              <>
                <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-6 gap-6">
                  {WHY_CHOOSE.map((c) => renderCard(c, ""))}
                </div>
                <HorizontalScroller>
                  {WHY_CHOOSE.map((c) => renderCard(c, "flex-shrink-0 w-[160px] snap-start"))}
                </HorizontalScroller>
              </>
            );
          })()}
        </div>

        {/* ── TESTIMONIALS / BLOG / NEWSLETTER ── */}
        <div className="mt-10">
          <TestimonialsBlogNewsletter region="India" destination={searchTerm || (filters.destination === "Any Destination" ? "" : filters.destination)} />
        </div>

      </div>

      {/* ── INDIA TOUR PACKAGE BY ZONE — full width ── */}
      <div className="mt-10">
        <IndiaByZone packages={packages} />
      </div>
    </div>
  );
};

export default IndiaTours;
