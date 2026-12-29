import { MapPin, Minus, Plus, CircleDot, BedDouble, Utensils, Map as MapIcon, Building2, Info, Car, Plane, Camera, Bus, Shirt, Coffee, GlassWater } from "lucide-react";
import { formatItineraryDate, itineraryDayDate, nightStayLabel } from "../utils/tourItinerary";

// Admin amenity icon names → icons; meal words in a label pick a meal icon.
const AMENITY_ICONS = { Hotel: BedDouble, Meals: Utensils, Flight: Plane, Sightseeing: Camera, Transport: Bus, Guide: MapPin, Insurance: Info };
const amenityIcon = (amenity) => {
  if (/drink|juice|soft drink|water/i.test(amenity.label)) return GlassWater;
  if (/breakfast|tea|coffee/i.test(amenity.label)) return Coffee;
  if (/lunch|dinner|meal/i.test(amenity.label)) return Utensils;
  return AMENITY_ICONS[amenity.icon] || CircleDot;
};

const isHtml = (text) => /<[a-z][\s\S]*>/i.test(text || "");

/* Day body text — admin "sections" (heading / text / list) or the partner's descriptionDetail HTML. */
const DayDescription = ({ item }) => {
  if (item.sections?.length) {
    return item.sections.map((section, i) => {
      if (section.type === "heading") return <p key={i} className="font-bold text-slate-800">{section.text}</p>;
      if (section.type === "list") return <ul key={i} className="list-disc pl-5 space-y-1">{(section.items || []).map((text, j) => <li key={j}>{text}</li>)}</ul>;
      return isHtml(section.text)
        ? <div key={i} className="prose-content" dangerouslySetInnerHTML={{ __html: section.text }} />
        : <p key={i}>{section.text}</p>;
    });
  }
  if (!item.descriptionDetail) return null;
  return isHtml(item.descriptionDetail)
    ? <div className="prose-content" dangerouslySetInnerHTML={{ __html: item.descriptionDetail }} />
    : <p className="whitespace-pre-line">{item.descriptionDetail}</p>;
};

/**
 * One day of a tour, styled like a vertical travel timeline:
 * "Day 1 / 15 Dec, 26" + title, description, Today's Sightseeing box, then a stay & meals box.
 */
export default function ItineraryTimelineDay({ item, index = 0, isFirst = false, isLast = false, isOpen, onToggle, startDate = "" }) {
  const dayNumber = item.dayNumber || index + 1;
  const date = formatItineraryDate(item.dayDate || item.date) || itineraryDayDate(startDate, dayNumber);
  const title = item.descriptionHeader || item.title || `Day ${dayNumber}`;
  const sightseeing = item.todaySightSeeing?.length
    ? item.todaySightSeeing
    : (item.activities || []).map((activity) => activity.attraction).filter(Boolean);
  const nightStay = nightStayLabel(item);
  const meals = [item.breakfast && "Breakfast", item.lunch && "Lunch", item.dinner && "Dinner"].filter(Boolean);
  const extras = (item.amenities || []).filter((amenity) => amenity.label && !/night\s*stay/i.test(amenity.label));
  const hasDescription = Boolean(item.sections?.length || item.descriptionDetail);
  const travel = item.travel || [];
  // Admin activities with details get a full table inside the day; plain names fall back to the sightseeing list.
  const detailedActivities = (item.activities || []).filter((activity) => activity.attraction && (activity.experience || activity.duration));
  const hasStayBox = Boolean(nightStay || meals.length || extras.length || travel.length);

  return (
    <div className="flex gap-3 sm:gap-4">
      {/* Timeline rail */}
      <div className="flex w-5 shrink-0 flex-col items-center">
        {isFirst
          ? <MapPin size={20} className="mt-0.5 shrink-0 text-[#1E88E5]" aria-hidden="true" />
          : <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 border-[#1E88E5] bg-white" aria-hidden="true" />}
        {!isLast && <span className="mt-1 w-0 flex-1 border-l-2 border-dashed border-slate-300" aria-hidden="true" />}
      </div>

      <div className="min-w-0 flex-1 pb-7">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={onToggle}
          className="flex w-full items-start justify-between gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E88E5] rounded-lg cursor-pointer"
        >
          <span className="min-w-0">
            <span className="block text-xs text-[#1E88E5]">Day {dayNumber}{date ? ` / ${date}` : ""}</span>
            <span className="mt-0.5 block text-base sm:text-[17px] font-semibold leading-snug text-[#16324f]">{title}</span>
            {item.cityVisits && <span className="mt-1 block text-xs text-slate-400">{item.cityVisits.length} {item.cityVisits.length === 1 ? "stop" : "stops"}</span>}
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700">
            {isOpen ? <Minus size={16} /> : <Plus size={16} />}
          </span>
        </button>

        {isOpen && (
          <div className="mt-3 space-y-4">
            {item.cityVisits && <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
              {item.cityVisits.map((visit, i) => <li key={i} className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#1E88E5] ring-1 ring-slate-100"><MapPin size={15} aria-hidden="true" /></span>
                <div className="min-w-0">
                  <p className="break-words text-[13px] font-semibold leading-5 text-slate-800">{visit.city}</p>
                  {visit.country && <p className="mt-0.5 text-xs text-slate-500">{visit.country}</p>}
                  {visit.nights != null && <span className={`mt-2 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold ${visit.nights === 0 ? "bg-slate-100 text-slate-500" : "bg-blue-50 text-blue-700"}`}>
                    {visit.nights > 0 && <Building2 size={11} aria-hidden="true" />}
                    {visit.nights === 0 ? "Day visit" : `${visit.nights} ${visit.nights === 1 ? "night" : "nights"}`}
                  </span>}
                </div>
              </li>)}
            </ul>}

            <div className="space-y-3 text-sm leading-relaxed text-slate-700">
              <DayDescription item={item} />
              {item.summary && <p className={hasDescription ? "text-slate-500" : ""}>{item.summary}</p>}
              {item.dressCode && <p className="flex items-center gap-2"><Shirt size={16} className="text-[#1E88E5]" /><span><strong>Dress Code:</strong> {item.dressCode}</span></p>}
            </div>

            {(item.optionalNote || item.travelNote) && <div className="space-y-3 rounded-lg bg-slate-100 p-4 text-sm text-slate-700">
              {[["Optional Tour", item.optionalNote], ["Travel Notes", item.travelNote]].filter(([, value]) => value).map(([label, value]) => <div key={label} className="flex items-start gap-2">
                <Info size={16} className="mt-0.5 shrink-0 text-[#1E88E5]" aria-hidden="true" />
                <div className="min-w-0 flex-1"><p className="font-bold text-slate-800">{label}:</p><p className="mt-1 whitespace-pre-line leading-relaxed">{value}</p></div>
              </div>)}
            </div>}

            {detailedActivities.length > 0 && <div className="overflow-x-auto rounded-lg border border-slate-200"><table className="w-full min-w-[520px] border-collapse text-left text-sm"><thead><tr className="bg-[#175384] text-white">{["Attraction / Activity", "Why Visit / Experience", "Time to Spend"].map((heading, col) => <th key={heading} scope="col" className="px-3 py-2.5 text-[11px] font-bold uppercase" style={{ width: col === 1 ? "50%" : "25%" }}>{heading}</th>)}</tr></thead><tbody>{detailedActivities.map((activity, row) => <tr key={row} className={row % 2 ? "bg-slate-50" : "bg-white"}><th scope="row" className="border-t border-slate-100 px-3 py-3 align-top font-bold text-[#203F65]">{activity.attraction}</th><td className="border-t border-slate-100 px-3 py-3 align-top text-slate-600">{activity.experience || "—"}</td><td className="border-t border-slate-100 px-3 py-3 align-top text-slate-600">{activity.duration || "—"}</td></tr>)}</tbody></table></div>}

            {!detailedActivities.length && sightseeing.length > 0 && <div className="max-w-xl rounded-lg bg-slate-100 p-4">
              <p className="mb-3 flex items-center gap-2.5 text-sm font-semibold text-slate-800"><MapIcon size={17} className="text-slate-600" /> Today&apos;s Sightseeing</p>
              <ul className="space-y-2">
                {sightseeing.map((place, i) => <li key={i} className="flex items-center gap-2 text-sm text-slate-700"><CircleDot size={13} className="shrink-0 text-teal-600" />{place}</li>)}
              </ul>
            </div>}

            {hasStayBox && <div className="max-w-xl space-y-3 rounded-lg bg-slate-100 p-4 text-sm text-slate-700">
              {travel.map((leg, i) => <p key={`t${i}`} className="flex items-start gap-3"><Car size={18} className="mt-0.5 shrink-0 text-slate-600" /><span>{leg.from} → {leg.to}{leg.distance && <span className="text-slate-500"> · {leg.distance}</span>}{leg.time && <span className="text-slate-500"> · approx. {leg.time}</span>}</span></p>)}
              {nightStay && <p className="flex items-center gap-3"><BedDouble size={18} className="shrink-0 text-slate-600" />Night Stay in {nightStay}</p>}
              {meals.map((meal) => <p key={meal} className="flex items-center gap-3"><Utensils size={18} className="shrink-0 text-slate-600" />{meal}</p>)}
              {extras.map((amenity, i) => { const Icon = amenityIcon(amenity); return <p key={i} className="flex items-center gap-3"><Icon size={18} className="shrink-0 text-slate-600" />{amenity.label}</p>; })}
            </div>}
          </div>
        )}
      </div>
    </div>
  );
}
