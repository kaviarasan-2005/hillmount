import { packageStartingPrice, formatPackagePrice } from "../utils/packagePricing";
import TourPoints from "../components/TourPoints";
import MediaImage from "../components/MediaImage";
import ItineraryDayTable from "../components/ItineraryDayTable";
import ItineraryTimelineDay from "../components/ItineraryTimeline";
import HotelPackageTables from "../components/HotelPackageTables";
import { mediaUrl } from "../utils/media";
import { cruiseMonth } from "../utils/cruises";
import CruiseEnquiry from "../components/CruiseEnquiry";
import CruiseFallbackImg from "../assets/Curisebg.png";
import { useState, useRef, useEffect } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import {
  ChevronRight, ChevronDown, MapPin, X,
  BedDouble, Utensils, Plane, Camera, Bus,
  Info, Loader2, Download, Sparkles, ArrowRight, Check, Calendar, Ship,
} from "lucide-react";
import TravelBlogNewsletter from "../components/TravelBlogNewsletter";
import { API } from "../components/adminComponents/apiHelper";

/* ── icon name → component map ── */
const ICON_MAP = {
  Hotel:       BedDouble,
  Meals:       Utensils,
  Flight:      Plane,
  Sightseeing: Camera,
  Transport:   Bus,
  Guide:       MapPin,
  Insurance:   Info,
  Cruise:      Ship,
};
// Shown when a cruise has no "includes" saved — same icons as the cruise listing cards.
const CRUISE_INCLUDES = [
  { icon: "Hotel", label: "Cabin" },
  { icon: "Meals", label: "Meals" },
  { icon: "Sightseeing", label: "Sightseeing" },
  { icon: "Cruise", label: "Cruise" },
];
const resolveIcon = (name) => ICON_MAP[name] || BedDouble;

const MAIN_TABS   = ["Itinerary", "Tour Information", "Need to Know"];
const INFO_TABS   = ["Tour Inclusions", "Tour Exclusions"];

/* ── highlights modal ── */
const HighlightsModal = ({ highlights, onClose }) => {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-[320px] max-h-[80vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <h3 className="text-[13.5px] font-bold text-gray-900 flex items-center gap-1.5">
            <Sparkles size={14} className="text-[#1E88E5]" /> Tour Highlights
          </h3>
          <button onClick={onClose} className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center text-gray-400 hover:text-gray-700 hover:border-gray-400 transition cursor-pointer">
            <X size={12} />
          </button>
        </div>
        <div className="overflow-y-auto px-4 py-3 space-y-2.5">
          {highlights.map((h, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="text-blue-400 text-[9px] shrink-0 mt-1">◆</span>
              <span className="text-[12.5px] text-gray-700 leading-snug">{h}</span>
            </div>
          ))}
        </div>
        <div className="px-4 py-3 border-t border-gray-100">
          <p className="text-[10.5px] text-gray-400 leading-relaxed italic">
            <strong className="not-italic text-gray-500">Note:</strong> Highlights may change based on selected dates.
          </p>
        </div>
      </div>
    </div>
  );
};

/* ── main component ── */
const CustomizedHolidaySingle = () => {
  const { slug } = useParams();
  const location = useLocation();
  const category = {
    'mice-tour': { label: 'MICE', path: '/mice' },
    'short-stay': { label: 'Short Stay', path: '/short-stay' },
    'cruise': { label: 'Cruise', path: '/cruise' },
    'speciality-tours': { label: 'Speciality Tours', path: '/speciality-tours' },
  }[location.pathname.split('/')[1]] || { label: 'Tailor Made Holidays', path: '/tailor-made-holidays' };
  const [pkg,           setPkg]           = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [notFound,      setNotFound]      = useState(false);
  const [activeTab,     setActiveTab]     = useState("Itinerary");
  const [activeInfoTab, setActiveInfoTab] = useState("Tour Inclusions");
  const [showModal,     setShowModal]     = useState(false);
  const [openDays,      setOpenDays]      = useState(() => new Set()); // all days start closed
  const [showTooltip,   setShowTooltip]   = useState(false);
  const [travelDate,    setTravelDate]    = useState("");
  const [cruiseEnquiry, setCruiseEnquiry] = useState(false);
  const [callback,      setCallback]      = useState({ name: "", phone: "", status: "idle", error: "" });

  const submitCallback = async (e) => {
    e.preventDefault();
    const name = callback.name.trim();
    if (!name) return setCallback((c) => ({ ...c, error: "Please enter your name." }));
    if (!/^[6-9]\d{9}$/.test(callback.phone)) return setCallback((c) => ({ ...c, error: "Please enter a valid 10-digit mobile number." }));
    setCallback((c) => ({ ...c, status: "sending", error: "" }));
    try {
      const res = await fetch(`${API}/api/enquiry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, phone: callback.phone, countryDial: "+91",
          desc: `Call back requested for "${pkg?.title || ""}"${pkg?.tourCode ? ` (${pkg.tourCode})` : ""} — ${window.location.href}`,
          destination: pkg?.destination || "",
          month: travelDate || "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || "Could not send your request.");
      setCallback({ name: "", phone: "", status: "sent", error: "" });
    } catch (err) {
      setCallback((c) => ({ ...c, status: "idle", error: `${err.message} Please try again or call us directly.` }));
    }
  };

  const itineraryRef  = useRef(null);
  const infoRef       = useRef(null);
  const needToKnowRef = useRef(null);

  const sectionRefs = {
    "Itinerary":        itineraryRef,
    "Tour Information": infoRef,
    "Need to Know":     needToKnowRef,
  };

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setPkg(null);
    const galleryId = location.pathname.startsWith('/mice-tour/') && slug.startsWith('gallery-') ? slug.slice(8) : '';
    fetch(galleryId ? `${API}/api/mice-gallery/${encodeURIComponent(galleryId)}` : `${API}/api/customized-holidays/slug/${encodeURIComponent(slug)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data) setPkg(d.data);
        else setNotFound(true);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug, location.pathname]);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    const ref = sectionRefs[tab];
    if (ref?.current) setTimeout(() => ref.current.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const scrollToItinerary = () => {
    setActiveTab("Itinerary");
    itineraryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleDay = (i) => setOpenDays((prev) => { const next = new Set(prev); if (next.has(i)) next.delete(i); else next.add(i); return next; });
  const dayCount = pkg?.itinerary?.length || 0;
  const allDaysOpen = dayCount > 0 && openDays.size === dayCount;
  const toggleAllDays = () => setOpenDays(allDaysOpen ? new Set() : new Set(Array.from({ length: dayCount }, (_, i) => i)));

  if (loading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-white">
        <Loader2 size={32} className="animate-spin text-[#1E88E5]" />
      </div>
    );
  }

  if (notFound || !pkg) {
    return (
      <div className="w-full min-h-screen flex flex-col items-center justify-center bg-white gap-4">
        <p className="text-gray-500 text-sm">Package not found.</p>
        <Link to={category.path} className="text-[#1E88E5] font-semibold text-sm hover:underline">
          ← Back to {category.label}
        </Link>
      </div>
    );
  }

  // Cruise packages reuse this page; these extra facts come from the admin "cruise" fields.
  const isCruise = pkg.packageType === "cruise";
  const heroSrc = pkg.heroImage ? mediaUrl(pkg.heroImage) : (isCruise ? CruiseFallbackImg : null);
  const includes = pkg.includes?.length ? pkg.includes : (isCruise ? CRUISE_INCLUDES : []);
  const cruiseRoute = (pkg.cruise?.route || []).filter(Boolean);
  const cruiseFacts = isCruise ? [
    ["Cruise Line", pkg.cruise?.company],
    ["Departure", pkg.cruise?.departureMonth ? cruiseMonth(pkg.cruise.departureMonth) : ""],
    ["Embarkation", pkg.cruise?.embarkation],
  ].filter(([, value]) => value) : [];

  return (
    <div className="w-full bg-gray-50 font-inter min-h-screen pb-16">
      {showModal && <HighlightsModal highlights={pkg.highlights || []} onClose={() => setShowModal(false)} />}
      {cruiseEnquiry && <CruiseEnquiry cruise={pkg} onClose={() => setCruiseEnquiry(false)} />}

      <div className="max-w-7xl mx-auto px-4 pt-4">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 text-[11.5px] text-gray-400 mb-4 flex-wrap">
          {["Home", category.label].map((c) => (
            <span key={c} className="flex items-center gap-1">
              <Link to={c === "Home" ? "/" : category.path} className="hover:text-gray-600 transition">{c}</Link>
              <ChevronRight size={10} className="text-gray-300" />
            </span>
          ))}
          <span className="text-gray-700 font-medium truncate">{pkg.title}</span>
        </nav>

        {/* ── HERO ── */}
        <div className="relative">
          <div className="w-full h-[240px] md:h-[360px] rounded-2xl overflow-hidden bg-slate-200">
            {heroSrc
              ? <MediaImage src={heroSrc} alt={pkg.title} className="w-full h-full object-cover" />
              : <div className="w-full h-full bg-amber-100 flex items-center justify-center text-amber-400 text-sm">No image</div>
            }
          </div>

          {/* Floating info card overlapping the hero */}
          <div className="relative -mt-12 md:-mt-16 mx-2 md:mx-6 bg-white rounded-2xl shadow-xl border border-gray-100 p-5 md:p-6">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div className="min-w-0 flex-1">
                {/* Badges — tour code → interests → tags */}
                <div className="flex items-center gap-2 flex-wrap mb-3">
                  {pkg.tourCode && (
                    <span className="text-[9.5px] font-extrabold text-white bg-[#1e3a5f] px-2.5 py-1 rounded-sm uppercase tracking-widest">
                      {pkg.tourCode}
                    </span>
                  )}
                  {(pkg.interests || []).map((ex) => (
                    <span key={ex} className="text-[11px] text-gray-500 border border-gray-200 px-2 py-0.5 rounded-sm">
                      {ex}
                    </span>
                  ))}
                  {isCruise && pkg.sample && (
                    <span className="text-[9.5px] font-bold text-slate-500 border border-slate-200 bg-slate-50 px-2 py-0.5 rounded-sm uppercase tracking-wide">Sample</span>
                  )}
                  {(pkg.tags || []).map((b) => (
                    <span key={b} className="text-[9.5px] font-bold text-orange-700 border border-orange-300 bg-orange-50 px-2 py-0.5 rounded-sm uppercase tracking-wide">
                      {b}
                    </span>
                  ))}
                </div>

                {/* Title */}
                <h1 className="text-[21px] md:text-[26px] font-extrabold text-gray-900 leading-tight mb-2.5">
                  {pkg.title}
                </h1>

                {/* Subtitle / tour info */}
                {pkg.tourInfo && (() => {
                  const isHtml = /<[a-z][\s\S]*>/i.test(pkg.tourInfo);
                  return isHtml
                    ? <div className="prose-content text-[12.5px] text-gray-500 leading-relaxed mb-3" dangerouslySetInnerHTML={{ __html: pkg.tourInfo }} />
                    : <p className="text-[12.5px] text-gray-500 leading-relaxed mb-3">{pkg.tourInfo}</p>;
                })()}

                {/* Cruise facts + sailing route */}
                {isCruise && (cruiseFacts.length > 0 || cruiseRoute.length > 0) && (
                  <div className="mb-3 space-y-2 text-[12.5px] text-gray-600">
                    {cruiseFacts.length > 0 && <p>{cruiseFacts.map(([label, value]) => <span key={label} className="mr-4 inline-block"><span className="text-gray-400">{label}:</span> <span className="font-semibold text-gray-700">{value}</span></span>)}</p>}
                    {cruiseRoute.length > 0 && <div><p className="text-[10px] font-bold uppercase tracking-wide text-[#175384]">Sailing route</p><p className="mt-0.5">{cruiseRoute.join(" → ")}</p></div>}
                  </div>
                )}

                {/* Stats */}
                <div className="flex items-center gap-2 text-[12.5px] text-gray-600 font-medium mb-3 flex-wrap">
                  <span className="bg-gray-100 rounded-full px-2.5 py-1">{pkg.days ? `${pkg.days} Days` : "Duration on request"}</span>
                  {isCruise && pkg.nights > 0 && <span className="bg-gray-100 rounded-full px-2.5 py-1">{pkg.nights} Nights</span>}
                  {pkg.states > 0 && <span className="bg-gray-100 rounded-full px-2.5 py-1">{pkg.states} States</span>}
                  {!isCruise && <span className="relative bg-gray-100 rounded-full px-2.5 py-1 flex items-center gap-1">
                    {pkg.cities ? `${pkg.cities} Cities` : "Destinations on request"}
                    <span
                      className="relative cursor-pointer flex items-center"
                      onMouseEnter={() => setShowTooltip(true)}
                      onMouseLeave={() => setShowTooltip(false)}
                    >
                      <Info size={13} className="text-gray-400 hover:text-gray-600 transition" />
                      {showTooltip && (
                        <div className="absolute left-0 top-6 w-60 bg-blue-50 border border-blue-100 rounded-lg shadow-lg px-3 py-2.5 z-20">
                          <p className="text-[11.5px] text-gray-600 leading-relaxed">
                            Cities and night stays may change based on the selected departure date.
                          </p>
                        </div>
                      )}
                    </span>
                  </span>}
                </div>

                {/* Destinations */}
                {(pkg.destRow?.length > 0 || pkg.destination) && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-gray-500">
                    <div className="flex items-center gap-1 shrink-0">
                      <MapPin size={11} className="text-amber-500" />
                      <span className="font-semibold text-gray-600">{pkg.destination || pkg.destRow?.[0]}</span>
                    </div>
                    {(pkg.destRow || []).map((d, i) => (
                      <span key={i} className="flex items-center gap-1.5">
                        <ChevronRight size={11} className="text-gray-300" />
                        {d}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick action on top, starting price at the bottom-right of the card */}
              <div className="shrink-0 flex flex-col gap-3 md:w-[200px] md:self-stretch md:justify-between">
                <button
                  onClick={scrollToItinerary}
                  className="flex items-center justify-center gap-1.5 bg-[#1E88E5] hover:bg-[#084298] text-white hover:text-white text-[12.5px] font-bold px-4 py-2.5 rounded-lg transition cursor-pointer"
                >
                  View Itinerary <ArrowRight size={13} />
                </button>
                {isCruise && (
                  <button
                    onClick={() => setCruiseEnquiry(true)}
                    className="flex items-center justify-center gap-1.5 border border-[#1E88E5] text-[#1E88E5] hover:bg-[#1E88E5] hover:text-white text-[12.5px] font-bold px-4 py-2.5 rounded-lg transition cursor-pointer"
                  >
                    Enquire Now
                  </button>
                )}
                {packageStartingPrice(pkg) > 0 && (
                  <div className="rounded-xl bg-blue-50 p-4 text-left">
                    <p className="text-xs text-slate-500">Starting from / adult</p>
                    <p className="mt-1 text-2xl font-extrabold text-[#1E88E5]">{formatPackagePrice(packageStartingPrice(pkg))}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── BODY: main + sidebar ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 mt-6 items-start">

          {/* ── MAIN CONTENT ── */}
          <div className="min-w-0">

            {/* ── HIGHLIGHTS ── */}
            {pkg.highlights?.length > 0 && (
              <div className="bg-white border border-gray-100 rounded-2xl p-5 mb-5 shadow-sm">
                <h3 className="text-[14px] font-bold text-gray-900 mb-4 flex items-center gap-1.5">
                  <Sparkles size={15} className="text-[#1E88E5]" /> Tour Highlights
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 mb-4">
                  {pkg.highlights.slice(0, 6).map((h, i) => (
                    <div key={i} className="flex items-center gap-2 bg-blue-50 border border-[#1E88E5] rounded-lg px-3 py-2 min-w-0">
                      <span className="text-[#1E88E5] shrink-0 text-[10px]">◆</span>
                      <span className="text-[12px] text-gray-700 leading-snug break-words">{h}</span>
                    </div>
                  ))}
                </div>
                {pkg.highlights.length > 6 && (
                  <button
                    onClick={() => setShowModal(true)}
                    className="text-[12px] font-bold text-[#1E88E5] hover:underline cursor-pointer flex items-center gap-1"
                  >
                    View all {pkg.highlights.length} highlights <ChevronRight size={12} />
                  </button>
                )}
              </div>
            )}

            {/* ── MAIN TABS ── */}
            <div className="flex gap-1 mb-6 overflow-x-auto bg-white border border-gray-100 rounded-full p-1.5 shadow-sm" style={{ scrollbarWidth: "none" }}>
              {MAIN_TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => handleTabClick(tab)}
                  className={`px-4 py-2 text-[12.5px] font-semibold whitespace-nowrap rounded-full transition cursor-pointer ${
                    activeTab === tab
                      ? "bg-[#1E88E5] text-white"
                      : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* ── ITINERARY ── */}
            <div className="mb-6 scroll-mt-24 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm" ref={itineraryRef}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div className="flex items-center gap-2">
                  <h2 className="text-[16px] font-extrabold text-gray-900">Itinerary</h2>
                  <span className="text-gray-400 text-[12.5px] font-medium">(Day Wise)</span>
                </div>
                {dayCount > 0 && <div className="flex flex-wrap items-center justify-end gap-2">
                  <label className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1.5 text-xs font-semibold text-[#175384]">
                    <Calendar size={14} className="text-[#1E88E5]" aria-hidden="true" />
                    <span className="whitespace-nowrap">Travel date</span>
                    <input type="date" value={travelDate} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setTravelDate(e.target.value)}
                      className="bg-transparent text-xs text-slate-700 outline-none cursor-pointer" aria-label="Select travel start date" />
                  </label>
                  <button type="button" onClick={toggleAllDays}
                  className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/60 px-3.5 py-2 text-xs font-semibold text-[#1E88E5] transition-colors hover:bg-blue-100 cursor-pointer">
                  {allDaysOpen ? "Collapse all" : "Expand all days"}
                  <ChevronDown size={14} className={`transition-transform ${allDaysOpen ? "rotate-180" : ""}`} />
                </button></div>}
              </div>

              {/* Accordion days */}
              <div>
                {!pkg.itinerary?.length && <p className="text-sm text-gray-500">The detailed itinerary will be confirmed by our team.</p>}
                {(pkg.itinerary || []).map((item, i) => (
                  pkg.packageType === 'customized'
                    ? <ItineraryDayTable key={i} item={item} index={i} startDate={travelDate} isOpen={openDays.has(i)} onToggle={() => toggleDay(i)} />
                    : <ItineraryTimelineDay key={i} item={item} index={i} startDate={travelDate} isFirst={i === 0} isLast={i === pkg.itinerary.length - 1} isOpen={openDays.has(i)} onToggle={() => toggleDay(i)} />
                ))}
              </div>
            </div>

            {/* ── TOUR INFORMATION ── */}
            {pkg.hotelOptions?.length > 0 && <div className="mb-6"><HotelPackageTables groups={pkg.hotelOptions} /></div>}
            {(pkg.inclusions?.length > 0 || pkg.exclusions?.length > 0) && (
              <div className="mb-6 scroll-mt-24 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm" ref={infoRef}>
                <h2 className="text-[16px] font-extrabold text-gray-900 mb-4">Tour Information</h2>

                <div className="flex gap-2 mb-5 flex-wrap">
                  {INFO_TABS.map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveInfoTab(tab)}
                      className={`px-4 py-2 rounded-full text-[12px] font-semibold transition cursor-pointer ${
                        activeInfoTab === tab
                          ? "bg-[#1E88E5] text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {activeInfoTab === "Tour Inclusions" && <TourPoints value={pkg.inclusions} />}
                {activeInfoTab === "Tour Exclusions" && <TourPoints excluded value={pkg.exclusions} />}
              </div>
            )}

            {/* ── NEED TO KNOW ── */}
            {pkg.needToKnow && (
              <div className="mb-6 scroll-mt-24 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm" ref={needToKnowRef}>
                <h2 className="text-[16px] font-extrabold text-gray-900 mb-1">Need to Know</h2>
                <p className="text-[11.5px] text-gray-400 mb-5">Things to consider before the trip</p>
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                  {/<[a-z][\s\S]*>/i.test(pkg.needToKnow)
                    ? <div className="prose-content text-[12.5px] text-gray-600 leading-relaxed" dangerouslySetInnerHTML={{ __html: pkg.needToKnow }} />
                    : <p className="text-[12.5px] text-gray-600 leading-relaxed whitespace-pre-line">{pkg.needToKnow}</p>
                  }
                </div>
              </div>
            )}

          </div>

          {/* ── SIDEBAR ── */}
          <aside className="flex flex-col gap-5 lg:sticky lg:top-6">
            {/* Tour Includes */}
            {includes.length > 0 && (
              <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
                <h3 className="text-[13px] font-bold text-gray-900 mb-4">Tour Includes</h3>
                <div className="grid grid-cols-3 gap-3">
                  {includes.map(({ icon, label }) => {
                    const Icon = resolveIcon(icon);
                    return (
                      <div key={label} className="flex flex-col items-center gap-1.5 text-center">
                        <div className="w-10 h-10 rounded-full bg-[#1E88E5]/10 flex items-center justify-center">
                          <Icon size={16} className="text-[#1E88E5]" />
                        </div>
                        <span className="text-[10px] text-gray-600 font-medium">{label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Price + callback form — below Quick Facts on mobile, above on desktop */}
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm order-last lg:order-none">
              {packageStartingPrice(pkg) > 0 && (
                <div className="mb-4 pb-3 border-b border-gray-100">
                  <p className="text-[10px] text-gray-400 mb-0.5">Starts From</p>
                  <p className="text-[22px] font-extrabold text-gray-900 leading-none">
                    ₹{packageStartingPrice(pkg).toLocaleString("en-IN")}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Per Person</p>
                </div>
              )}

              <h3 className="text-[13px] font-bold text-gray-900 mb-4 leading-tight">Want us to call you?</h3>

              {callback.status === "sent" ? (
                <div className="flex items-start gap-2 rounded-lg bg-green-50 border border-green-100 p-3 text-[12px] text-green-700">
                  <Check size={16} className="mt-0.5 shrink-0" />
                  <span>Thank you! Our travel expert will call you shortly.</span>
                </div>
              ) : (
              <form onSubmit={submitCallback} noValidate>
              <div className="space-y-3 mb-4">
                <div>
                  <label htmlFor="cb-name" className="text-[10.5px] text-gray-500 font-semibold mb-1 block">Full Name</label>
                  <input id="cb-name" type="text" required autoComplete="name" value={callback.name} onChange={(e) => setCallback((c) => ({ ...c, name: e.target.value, error: "" }))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-[#1E88E5] transition" placeholder="Your name" />
                </div>
                <div>
                  <label htmlFor="cb-phone" className="text-[10.5px] text-gray-500 font-semibold mb-1 block">Phone</label>
                  <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden focus-within:border-[#1E88E5] transition">
                    <div className="bg-gray-50 border-r border-gray-200 px-2 py-2 flex items-center gap-1 shrink-0">
                      <span className="text-[14px]">🇮🇳</span>
                      <span className="text-[11px] text-gray-600 font-semibold">+91</span>
                    </div>
                    <input id="cb-phone" type="tel" inputMode="numeric" required autoComplete="tel-national" maxLength={10} value={callback.phone} onChange={(e) => setCallback((c) => ({ ...c, phone: e.target.value.replace(/\D/g, ""), error: "" }))} className="flex-1 px-2 py-2 text-[12px] outline-none bg-white min-w-0" placeholder="Mobile number" />
                  </div>
                </div>
              </div>

              {callback.error && <p role="alert" className="mb-3 text-[11.5px] text-red-600">{callback.error}</p>}
              <button type="submit" disabled={callback.status === "sending"} className="w-full flex items-center justify-center gap-2 bg-[#1E88E5] hover:bg-[#084298] disabled:opacity-70 text-white hover:text-white font-bold text-[12.5px] py-2.5 rounded-lg transition cursor-pointer">
                {callback.status === "sending" && <Loader2 size={14} className="animate-spin" />}
                {callback.status === "sending" ? "Sending…" : "Request Call Back"}
              </button>
              </form>
              )}
            </div>

            {/* Quick facts */}
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
              <h3 className="text-[13px] font-bold text-gray-900 mb-3">Quick Facts</h3>
              <ul className="space-y-2.5 text-[12px] text-gray-600">
                <li className="flex items-center justify-between">
                  <span>Duration</span>
                  <span className="font-semibold text-gray-800">{pkg.days ? `${pkg.days} Days` : "Duration on request"}</span>
                </li>
                {isCruise ? cruiseFacts.map(([label, value]) => (
                  <li key={label} className="flex items-center justify-between gap-3">
                    <span>{label}</span>
                    <span className="font-semibold text-gray-800 text-right">{value}</span>
                  </li>
                )) : <>
                <li className="flex items-center justify-between">
                  <span>States Covered</span>
                  <span className="font-semibold text-gray-800">{pkg.states ?? "To be confirmed"}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Cities Covered</span>
                  <span className="font-semibold text-gray-800">{pkg.cities ?? "To be confirmed"}</span>
                </li>
                </>}
                {pkg.tourCode && (
                  <li className="flex items-center justify-between">
                    <span>Tour Code</span>
                    <span className="font-semibold text-gray-800">{pkg.tourCode}</span>
                  </li>
                )}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      {/* ── TESTIMONIALS / BLOG / NEWSLETTER ── */}
      <div className="max-w-7xl mx-auto px-4 mt-10">
        <TravelBlogNewsletter destination={[pkg.destination, ...(pkg.destRow || [])].filter(Boolean)} />
      </div>
    </div>
  );
};

export default CustomizedHolidaySingle;
