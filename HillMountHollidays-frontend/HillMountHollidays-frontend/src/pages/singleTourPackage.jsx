import TourPoints from "../components/TourPoints";
import { accordionItineraryItem, selectPartnerItinerary } from "../utils/tourItinerary";
import ItineraryDayTable from "../components/ItineraryDayTable";
import ItineraryTimelineDay from "../components/ItineraryTimeline";
import { API } from "../components/adminComponents/apiHelper";
import { startingLocations, travelWindows } from "../utils/personalisedTours.js";
import { upcomingDepartures, departureLabel } from "../utils/departures.js";
import { useState, useRef, useEffect, useMemo } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import {
  ChevronRight,
  ChevronDown,
  MapPin,
  X,
  Building2,
  Utensils,
  Plane,
  Camera,
  Bus,
  Check,
  Info,
  Phone,
  Sparkles,
  ArrowRight,
  Calendar,
  Loader2,
  UserCheck,
  Clock,
  Map,
} from "lucide-react";
import {
  fetchProductDetail,
  fetchStartingLocations,
  fetchDepartureDates,
  fetchTourDetails,
} from "../services/veenaWorldApi";
import FaqComponent from "../components/faqComponent";
import HotelAvailability from "../components/HotelAvailability";
import TourSelect from "../components/TourSelect";
import TestimonialsBlogNewsletter from "../components/TestimonialsBlogNewsletter";
import { CUSTOMIZED_HOLIDAY_PACKAGES } from "../data/customizedPackagesData";

const MAIN_TABS = ["Itinerary", "Room Pricing", "Tour Information"];

/* ── Main SingleTourPackage Component ── */
const SingleTourPackage = () => {
  const { code: urlCode } = useParams();
  const [searchParams] = useSearchParams();
  const productCode = (urlCode || "EUGJ").toUpperCase();

  const urlTravelType = searchParams.get("travelType");
  const travelType =
    urlTravelType || (productCode.startsWith("SH") ? "FIT" : "GIT");

  const [editorDetails, setEditorDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [locations, setLocations] = useState([]);
  const [selectedCityObj, setSelectedCityObj] = useState(null);
  const [flatDates, setFlatDates] = useState([]);
  const [loadingDates, setLoadingDates] = useState(false);
  const [datesError, setDatesError] = useState("");
  const [selectedPriceBand, setSelectedPriceBand] = useState("");
  const [selectedRoomCategory, setSelectedRoomCategory] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [tourDetails, setTourDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [activeTab, setActiveTab] = useState("Itinerary");
  const [activeInfoTab, setActiveInfoTab] = useState("Tour Inclusions");
  //   const [expandedDay, setExpandedDay] = useState(0);

  const [expandedDays, setExpandedDays] = useState(() => new Set());

  const toggleDay = (index) => {
    setExpandedDays((prev) => {
      const next = new Set(prev);

      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }

      return next;
    });
  };

  const toggleAllDays = () => {
    setExpandedDays((prev) => {
      if (prev.size === formattedItinerary.length) {
        return new Set();
      }

      return new Set(formattedItinerary.map((_, index) => index));
    });
  };

  useEffect(() => {
    const controller = new AbortController();
    setEditorDetails(null);
    fetch(`${API}/api/customized-holidays/tour-code/${encodeURIComponent(productCode)}`, { signal: controller.signal }).then((response) => response.json()).then((result) => {
      if (result.success && !controller.signal.aborted) setEditorDetails(result.data);
    }).catch(() => {});
    return () => controller.abort();
  }, [productCode]);

  const itineraryRef = useRef(null);
  const pricingRef = useRef(null);
  const infoRef = useRef(null);

  // 1. Load Product details & Departure cities
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setProduct(null);
    setSelectedCityObj(null);
    setFlatDates([]);
    setSelectedDate("");
    setTourDetails(null);

    Promise.all([
      fetchProductDetail(productCode, travelType),
      fetchStartingLocations(productCode, travelType),
    ])
      .then(([prod, locs]) => {
        if (!isMounted) return;

        let targetProd = prod;
        if (!targetProd && productCode.startsWith("SH")) {
          const staticItem = CUSTOMIZED_HOLIDAY_PACKAGES.find(
            (p) => p.code === productCode,
          );
          if (staticItem) {
            targetProd = {
              code: staticItem.code,
              productTitle: staticItem.title,
              days: staticItem.days,
              sectorName: staticItem.sectorName,
              travelTypeCode: staticItem.travelType,
              productTypeCode: staticItem.type,
              lowestPrice: staticItem.price,
              image: staticItem.image,
              citiesVisitedData: staticItem.visits.map((v) => ({
                city: v.city,
                nights: v.nights,
              })),
              startingLocation: staticItem.startingLocation,
              bannerEMI: staticItem.bannerEMI,
            };
          }
        }

        setProduct(targetProd);

        const parsedLocs = startingLocations(targetProd, locs);
        setSelectedPriceBand(targetProd?.priceBands?.[0]?.priceBandID || "");
        setSelectedRoomCategory(targetProd?.roomCategories?.[0]?.roomCategoryID || "");
        setLocations(parsedLocs);
        setSelectedCityObj(parsedLocs[0] || null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [productCode, travelType]);

  // Availability comes exclusively from the selected hub's dates endpoint.
  useEffect(() => {
    let active = true;
    setFlatDates([]);
    setSelectedDate("");
    setTourDetails(null);
    setDatesError("");
    if (!productCode || !selectedCityObj || travelType === "FIT") {
      setLoadingDates(false);
      return;
    }
    setLoadingDates(true);
    fetchDepartureDates(productCode, {
      startingLocation: selectedCityObj.exLocationName,
      isJL: selectedCityObj.markAsJL ? 1 : 0,
      productType: product?.productTypeCode,
    }).then((data) => {
      if (!active) return;
      if (!data || data.success === false) {
        setDatesError("Departure availability could not be loaded. Please try again later.");
        return;
      }
      const list = upcomingDepartures(data);
      setFlatDates(list);
      setSelectedDate(list[0]?.departureDate || "");
    }).finally(() => { if (active) setLoadingDates(false); });
    return () => { active = false; };
  }, [productCode, selectedCityObj, travelType, product]);

  useEffect(() => {
    let active = true;
    setTourDetails(null);
    setLoadingDetails(false);
    if (!productCode || !selectedDate || !selectedCityObj || travelType === "FIT") return;
    setLoadingDetails(true);
    fetchTourDetails(productCode, {
      actualDepartureDate: selectedDate,
      startingLocation: selectedCityObj.exLocationName,
      startingLocationId: selectedCityObj.exLocationID,
      isJL: selectedCityObj.markAsJL ? 1 : 0,
      productTypeCode: product?.productTypeCode,
    }).then((data) => {
      if (active) setTourDetails(data);
    }).finally(() => { if (active) setLoadingDetails(false); });
    return () => { active = false; };
  }, [productCode, selectedDate, selectedCityObj, travelType, product]);

  const handleCityChange = (e) => {
    const cityName = e.target.value;
    const locObj = locations.find((l) => l.exLocationName === cityName) || null;
    setSelectedDate("");
    setFlatDates([]);
    setTourDetails(null);
    setSelectedCityObj(locObj);
  };

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    if (tab === "Itinerary" && itineraryRef.current) {
      itineraryRef.current.scrollIntoView({ behavior: "smooth" });
    } else if (tab === "Room Pricing" && pricingRef.current) {
      pricingRef.current.scrollIntoView({ behavior: "smooth" });
    } else if (tab === "Tour Information" && infoRef.current) {
      infoRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  //   const toggleDay = (i) => setExpandedDay((prev) => (prev === i ? -1 : i));

  // Build Day-by-Day Itinerary structure (combines API itinerary or constructs from cities/sightseeing data)
  const formattedItinerary = useMemo(() => {
    if (editorDetails?.itinerary?.length) return editorDetails.itinerary;
    return selectPartnerItinerary(product, tourDetails, selectedDate);
  }, [tourDetails, product, selectedDate, editorDetails]);

  const decodeEntities = (text) => String(text).replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').trim();
  const sightseeingHighlights = [...new Set((product?.sightSeeingData || []).flatMap((entry) => entry.sightseeingHighlights || []).map(decodeEntities).filter(Boolean))];

  if (loading) {
    return (
      <div role="status" aria-label="Loading tour details" className="w-full min-h-screen bg-white flex flex-col items-center justify-center gap-3">
        <Loader2 size={36} className="animate-spin text-[#1E88E5]" />
      </div>
    );
  }

  const title = product?.productTitle || "Tour Package Details";
  const enquiryText = [
    `I would like availability and pricing for ${title} (${productCode}).`,
    selectedCityObj?.exLocationName && `Hub: ${selectedCityObj.exLocationName}`,
    selectedDate && `Travel date: ${selectedDate}`,
    selectedPriceBand && `Hotel category: ${product?.priceBands?.find((band) => String(band.priceBandID) === String(selectedPriceBand))?.priceBandCode || ""}`,
    selectedRoomCategory && `Room category: ${product?.roomCategories?.find((room) => String(room.roomCategoryID) === String(selectedRoomCategory))?.roomCategoryCode || ""}`,
  ].filter(Boolean).join("\n");
  const enquiryUrl = `https://wa.me/919994666522?text=${encodeURIComponent(enquiryText)}`;
  const days = product?.days || 5;
  const nights = days > 1 ? days - 1 : 1;
  const lowestPrice = product?.lowestPrice || product?.lowestPriceRegular || 0;
  const heroImg =
    product?.image ||
    product?.displayImagePath ||
    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200&h=600&fit=crop";

  return (
    <div className="w-full bg-slate-50/60 font-inter min-h-screen pb-16">
      <div className="max-w-7xl mx-auto px-4 pt-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-[11.5px] text-gray-400 mb-4 flex-wrap">
          <Link to="/" className="hover:text-gray-600 transition">
            Home
          </Link>
          <ChevronRight size={11} />
          <Link
            to={
              product?.productTypeCode === "World"
                ? "/world-tours"
                : "/india-tours"
            }
            className="hover:text-gray-600 transition"
          >
            {product?.productTypeCode === "World"
              ? "World Tours"
              : "India Tours"}
          </Link>
          <ChevronRight size={11} />
          <span className="text-gray-700 font-bold truncate">{title}</span>
        </nav>

        {/* ── HERO BANNER ── */}
        <div className="relative">
          <div className="w-full h-[260px] md:h-[380px] rounded-2xl overflow-hidden bg-slate-900">
            <img
              src={heroImg}
              alt={title}
              className="w-full h-full object-cover opacity-90"
            />
          </div>

          {/* Floating Card */}
          <div className="relative -mt-14 md:-mt-16 mx-2 md:mx-6 bg-white rounded-2xl shadow-xl border border-gray-100 p-5 md:p-6">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div className="min-w-0 flex-1">
                {/* Badges */}
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className="text-[10px] font-extrabold text-[#1E88E5] border border-blue-200 bg-blue-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    {product?.travelTypeCode || "GIT"} GROUP TOUR
                  </span>
                  {product?.sectorName && (
                    <span className="text-[10px] font-extrabold text-amber-800 border border-amber-200 bg-amber-50 px-2.5 py-0.5 rounded-full uppercase">
                      {product.sectorName}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h1 className="text-[22px] md:text-[28px] font-extrabold text-gray-900 leading-tight mb-3">
                  {title}
                </h1>

                {/* Duration & Cities */}
                <div className="flex items-center gap-3 text-[12.5px] text-gray-600 font-medium flex-wrap">
                  <span className="bg-gray-100 rounded-full px-3 py-1 font-bold text-gray-800">
                    {days} Days / {nights} Nights
                  </span>
                  {locations.length > 0 && (
                    <span className="bg-blue-50 text-blue-800 rounded-full px-3 py-1 font-semibold flex items-center gap-1">
                      <MapPin size={12} /> {locations.length} Departure Hub(s)
                    </span>
                  )}
                </div>
              </div>

              {/* Price & Primary CTA */}
              <div className="shrink-0 bg-blue-50/80 border border-blue-100 rounded-xl p-4 md:w-[220px] text-left">
                <p className="text-[10.5px] font-extrabold text-gray-400 uppercase tracking-widest">
                  Starting Price
                </p>
                <p className="text-[22px] font-extrabold text-[#1E88E5] leading-tight my-0.5">
                  {lowestPrice > 0
                    ? `₹${lowestPrice.toLocaleString("en-IN")}`
                    : "On Request"}
                </p>
                <a
                  href={enquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-[#1E88E5] hover:bg-[#084298] text-white text-[12.5px] font-bold py-2.5 rounded-lg transition cursor-pointer mt-2 shadow-sm"
                >
                  Quick Enquiry
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ── SELECTION BAR: DEPARTURE CITY & DATES ── */}
        <div className="mt-6 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <h3 className="text-[14px] font-extrabold text-gray-900 mb-3 flex items-center gap-2">
            <Calendar size={16} className="text-[#1E88E5]" /> Select Departure
            City & Date
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Departure City Selector */}
            <div>
              <label className="block text-[11px] font-extrabold text-gray-500 uppercase tracking-wider mb-1">
                Departure City / Hub
              </label>
              <TourSelect
                label="Departure City / Hub"
                icon={MapPin}
                value={selectedCityObj?.exLocationName || ""}
                disabled={!locations.length}
                onChange={(value) => handleCityChange({ target: { value } })}
                placeholder="Departure cities unavailable"
                options={locations.map((loc) => ({
                  value: loc.exLocationName,
                  label: `${loc.exLocationName}${loc.markAsJL && !/joining\s*\/\s*leaving/i.test(loc.exLocationName) ? " (Joining/Leaving)" : ""}`,
                }))}
              />
            </div>

            {/* Departure Date Selector */}
            <div>
              <label className="block text-[11px] font-extrabold text-gray-500 uppercase tracking-wider mb-1">
                {travelType === "FIT" ? "Preferred Departure Date" : "Upcoming Departure Date"}
              </label>
              {travelType === "FIT" ? <>
                <input type="date" aria-label="Preferred Departure Date" value={selectedDate}
                  min={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())}
                  max={travelWindows(product).map((window) => window.to).sort().at(-1)}
                  onChange={(event) => {
                    const date = event.target.value;
                    const windows = travelWindows(product);
                    if (date && windows.length && !windows.some((window) => date >= window.from && date <= window.to)) {
                      setDatesError("Choose a date within this package's travel season.");
                      return;
                    }
                    setDatesError(""); setSelectedDate(date);
                  }}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-[13px] font-bold text-gray-800" />
                <p className="mt-2 text-xs text-gray-500">Choose your preferred travel date. Availability and pricing will be confirmed by our team.</p>
              </> : <TourSelect
                label="Upcoming Departure Date"
                icon={Calendar}
                value={selectedDate}
                disabled={loadingDates || !flatDates.length}
                onChange={(value) => { setTourDetails(null); setSelectedDate(value); }}
                placeholder={loadingDates ? "Please wait" : datesError ? "Availability unavailable" : "No upcoming departures available"}
                options={flatDates.map((departure) => ({ value: departure.departureDate, label: departureLabel(departure) }))}
              />}
              {datesError && <p role="status" className="mt-2 text-xs text-red-600">{datesError}</p>}
            </div>
            {travelType === "FIT" && product?.priceBands?.length > 0 && <div>
              <label className="block text-[11px] font-extrabold text-gray-500 uppercase mb-1">Hotel Category</label>
              <TourSelect label="Hotel Category" icon={Building2} value={String(selectedPriceBand)} onChange={setSelectedPriceBand} options={product.priceBands.map((band) => ({ value: String(band.priceBandID), label: band.priceBandCode }))} />
            </div>}
            {travelType === "FIT" && product?.roomCategories?.length > 0 && <div>
              <label className="block text-[11px] font-extrabold text-gray-500 uppercase mb-1">Room Category</label>
              <TourSelect label="Room Category" value={String(selectedRoomCategory)} onChange={setSelectedRoomCategory} options={product.roomCategories.map((room) => ({ value: String(room.roomCategoryID), label: room.roomCategoryCode }))} />
            </div>}
          </div>
        </div>

        {/* ── MAIN TABS ── */}
        <div className="flex gap-2 my-6 overflow-x-auto bg-white border border-gray-100 rounded-full p-1.5 shadow-sm">
          {MAIN_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabClick(tab)}
              className={`px-5 py-2.5 text-[13px] font-bold whitespace-nowrap rounded-full transition cursor-pointer ${
                activeTab === tab
                  ? "bg-[#1E88E5] text-white shadow-xs"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* ── BODY GRID ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
          {/* Main Content Area */}
          <div className="min-w-0 space-y-6">
            {/* ITINERARY SECTION */}
            {/* <div ref={itineraryRef} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm scroll-mt-24">
              <div className="flex items-center justify-between gap-2 mb-5 pb-3 border-b border-gray-100">
                <div>
                  <h2 className="text-[17px] font-extrabold text-gray-900">Day-by-Day Tour Itinerary</h2>
                  <p className="text-[12px] text-gray-500 mt-0.5">
                    Viewing schedule for departure on <strong className="text-[#1E88E5]">{selectedDate || "selected date"}</strong>
                  </p>
                </div>
                <button
                  onClick={() => setExpandedDay(expandedDay === -1 ? 0 : -1)}
                  className="text-[12px] text-[#1E88E5] font-bold hover:underline cursor-pointer"
                >
                  {expandedDay === -1 ? "Collapse All" : "Expand All Days"}
                </button>
              </div>

              {loadingDetails ? (
                <div className="py-12 flex flex-col items-center gap-2">
                  <Loader2 size={24} className="animate-spin text-[#1E88E5]" />
                  <p className="text-xs font-semibold text-gray-500">Loading day schedule...</p>
                </div>
              ) : (
                <div>
                  {!formattedItinerary.length && <p className="text-sm text-gray-500">The day-by-day itinerary is not currently supplied for this departure. Please contact our team for the confirmed schedule.</p>}
                  {formattedItinerary.map((item, i) => (
                    <ItineraryAccordion key={item.dayNumber || i} item={accordionItineraryItem(item, i)} isLast={i === formattedItinerary.length - 1} isOpen={expandedDays.has(i)} onToggle={() => toggleDay(i)} />
                  ))}
                </div>
              )}
            </div> */}

            <div
              ref={itineraryRef}
              className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm scroll-mt-24"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-5 border-b border-slate-100">
                <div>
                  <h2 className="text-[17px] font-extrabold text-gray-900">
                    Day-by-Day Tour Itinerary
                  </h2>

                  <p className="text-[12px] text-gray-500 mt-0.5">
                    {formattedItinerary.some((day) => day.cityVisits) ? 'Day-wise city visits from the tour overview' : selectedDate ? <>Viewing schedule for departure on{" "}
                    <strong className="text-[#1E88E5]">
                      {selectedDate}
                    </strong>
                    </> : 'Tour itinerary overview'}
                  </p>
                </div>
                <button type="button" onClick={toggleAllDays} disabled={!formattedItinerary.length} className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/60 px-3.5 py-2 text-xs font-semibold text-[#1E88E5] transition-colors hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E88E5] disabled:opacity-40">
                  {formattedItinerary.length > 0 && expandedDays.size === formattedItinerary.length ? 'Collapse all' : 'Expand all days'}
                  <ChevronDown size={14} className={`transition-transform ${formattedItinerary.length > 0 && expandedDays.size === formattedItinerary.length ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {loadingDetails ? (
                <div className="py-12 flex flex-col items-center gap-2">
                  <Loader2 size={24} className="animate-spin text-[#1E88E5]" />
                  <p className="text-xs font-semibold text-gray-500">
                    Loading day schedule...
                  </p>
                </div>
              ) : (
                <div>
                  {!formattedItinerary.length && <p className="text-sm text-gray-500">The day-by-day itinerary is not currently supplied for this departure. Please contact our team for the confirmed schedule.</p>}
                  {formattedItinerary.map((item, i) => (
                    <ItineraryTimelineDay key={item.dayNumber || i} item={accordionItineraryItem(item, i)} index={i} startDate={selectedDate} isFirst={i === 0} isLast={i === formattedItinerary.length - 1} isOpen={expandedDays.has(i)} onToggle={() => toggleDay(i)} />
                  ))}
                </div>
              )}

              {/* Tour-wide sightseeing list from the partner API (it is not split by day). */}
              {sightseeingHighlights.length > 0 && (
                <div className="mt-2 rounded-lg bg-slate-100 p-4">
                  <p className="mb-3 flex items-center gap-2.5 text-sm font-semibold text-slate-800"><Map size={17} className="text-slate-600" /> Sightseeing Highlights on this Tour</p>
                  <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                    {sightseeingHighlights.map((place) => <li key={place} className="flex items-center gap-2 text-sm text-slate-700"><Camera size={13} className="shrink-0 text-teal-600" />{place}</li>)}
                  </ul>
                </div>
              )}
            </div>

            {/* ROOM PRICING SECTION */}
            <div
              ref={pricingRef}
              className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm scroll-mt-24"
            >
              <h2 className="text-[17px] font-extrabold text-gray-900 mb-1">
                Per Person Room Pricing
              </h2>
              <p className="text-[12px] text-gray-500 mb-4">
                Pricing breakdown by room arrangement for {selectedDate}.
              </p>

              {tourDetails?.roomTypeWisePrice?.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse border border-gray-200 rounded-xl overflow-hidden">
                    <thead>
                      <tr className="bg-gray-100 text-[12px] font-bold text-gray-700">
                        <th className="p-3 border-b border-gray-200">
                          Room Category / Type
                        </th>
                        <th className="p-3 border-b border-gray-200 text-right">
                          Discounted Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-[13px] text-gray-800">
                      {tourDetails.roomTypeWisePrice.map((row, idx) => {
                        const priceObj = row.price?.[0] || {};
                        return (
                          <tr
                            key={idx}
                            className="hover:bg-blue-50/30 transition"
                          >
                            <td className="p-3.5 font-semibold text-gray-900">
                              {row.roomType}
                            </td>
                            <td className="p-3.5 text-right font-extrabold text-[#1E88E5]">
                              {priceObj.discountedAmount
                                ? `₹${priceObj.discountedAmount.toLocaleString("en-IN")}`
                                : `₹${lowestPrice.toLocaleString("en-IN")}`}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse border border-gray-200 rounded-xl overflow-hidden">
                    <thead>
                      <tr className="bg-gray-100 text-[12px] font-bold text-gray-700">
                        <th className="p-3 border-b border-gray-200">
                          Room Type
                        </th>
                        <th className="p-3 border-b border-gray-200 text-right">
                          Estimated Fare
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-[13px] text-gray-800">
                      <tr className="hover:bg-blue-50/30 transition">
                        <td className="p-3.5 font-semibold text-gray-900">
                          Twin Sharing / Double Room
                        </td>
                        <td className="p-3.5 text-right font-extrabold text-[#1E88E5]">
                          ₹{lowestPrice.toLocaleString("en-IN")}
                        </td>
                      </tr>
                      <tr className="hover:bg-blue-50/30 transition">
                        <td className="p-3.5 font-semibold text-gray-900">
                          Single Occupancy
                        </td>
                        <td className="p-3.5 text-right font-extrabold text-[#1E88E5]">
                          ₹
                          {Math.round(lowestPrice * 1.35).toLocaleString(
                            "en-IN",
                          )}
                        </td>
                      </tr>
                      <tr className="hover:bg-blue-50/30 transition">
                        <td className="p-3.5 font-semibold text-gray-900">
                          Triple Sharing
                        </td>
                        <td className="p-3.5 text-right font-extrabold text-[#1E88E5]">
                          ₹
                          {Math.round(lowestPrice * 0.95).toLocaleString(
                            "en-IN",
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* TOUR INFORMATION SECTION */}
            <div
              ref={infoRef}
              className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm scroll-mt-24"
            >
              <h2 className="text-[17px] font-extrabold text-gray-900 mb-3">
                Tour Inclusions & Exclusions
              </h2>

              <div className="flex gap-2 mb-5">
                {["Tour Inclusions", "Tour Exclusions"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveInfoTab(tab)}
                    className={`px-4 py-2 rounded-full text-[12px] font-bold transition cursor-pointer ${
                      activeInfoTab === tab
                        ? "bg-[#1E88E5] text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeInfoTab === "Tour Inclusions" && (
                <TourPoints value={tourDetails?.inclusionExclusion?.[0]?.Inclusions || product?.inclusions} />
              )}
              {activeInfoTab === "Tour Exclusions" && (
                <TourPoints excluded value={tourDetails?.inclusionExclusion?.[0]?.Exclusions || product?.exclusions} />
              )}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-6">
            {/* Quick Summary Card */}
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
              <h3 className="text-[14px] font-bold text-gray-900 mb-3">
                Included Services
              </h3>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { Icon: Building2, label: "Hotel" },
                  { Icon: Utensils, label: "Meals" },
                  { Icon: Plane, label: "Flight" },
                  { Icon: Camera, label: "Sightseeing" },
                  { Icon: Bus, label: "Transport" },
                  { Icon: UserCheck, label: "Manager" },
                ].map(({ Icon, label }) => (
                  <div
                    key={label}
                    className="flex flex-col items-center gap-1 text-center"
                  >
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-[#1E88E5]">
                      <Icon size={16} />
                    </div>
                    <span className="text-[10px] font-semibold text-gray-600">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Enquiry Form */}
            <div className="bg-gradient-to-br from-[#1E88E5] to-[#084298] text-white rounded-2xl p-5 shadow-md">
              <h3 className="text-[15px] font-extrabold mb-1">
                Book / Enquire Tour
              </h3>
              <p className="text-[11.5px] text-blue-100 mb-4">
                Request availability and pricing for {title}.
              </p>
              <a
                href={enquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-white hover:bg-gray-100 text-[#1E88E5] font-extrabold text-[13px] py-3 rounded-xl transition cursor-pointer shadow-xs mb-3"
              >
                Chat on WhatsApp
              </a>
              <a
                href="tel:+919994666522"
                className="w-full flex items-center justify-center gap-2 border border-white/40 hover:bg-white/10 text-white font-bold text-[12.5px] py-2.5 rounded-xl transition cursor-pointer"
              >
                <Phone size={14} /> Call Specialist
              </a>
            </div>
          </aside>
        </div>
        {editorDetails?.itinerary?.some((day) => day.activities?.length) && <section className="mt-12"><h2 className="text-xl font-extrabold text-[#175384] mb-5">Detailed Activity Schedule</h2>{editorDetails.itinerary.map((day, index) => day.activities?.length ? <ItineraryDayTable key={day._id || index} item={day} index={index} startDate={selectedDate} /> : null)}</section>}
        <div className="mt-12">
          <HotelAvailability groups={editorDetails?.hotelOptions || []} product={product} tourDetails={tourDetails} selectedDate={selectedDate} />
        </div>
        <div className="mt-12">
          <FaqComponent />
        </div>
        <div className="mt-10">
          <TestimonialsBlogNewsletter region={product?.productTypeCode === "Indian" ? "India" : "World"} destination={[product?.sectorName, product?.countryName, ...(product?.citiesVisitedData || []).map((city) => city.countryName || city.country || city.city)].filter(Boolean)} />
        </div>
      </div>
    </div>
  );
};

export default SingleTourPackage;
