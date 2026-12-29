import { Minus, Plus } from 'lucide-react';
import { formatItineraryDate, itineraryDayDate, nightStayLabel } from '../utils/tourItinerary';

// Pass onToggle/isOpen to make the day collapsible; without them it is always open.
export default function ItineraryDayTable({ item, index = 0, startDate = '', isOpen = true, onToggle }) {
  const dayNumber = item.dayNumber || index + 1;
  const day = item.dayLabel || `DAY ${dayNumber}`;
  const date = formatItineraryDate(item.date || item.dayDate) || itineraryDayDate(startDate, dayNumber);
  const title = item.title || item.descriptionHeader || `Day ${dayNumber}`;
  const activities = item.activities?.length ? item.activities : (item.todaySightSeeing || []).map((attraction) => ({ attraction }));
  const sections = item.sections || (item.descriptionDetail ? [{ type: 'text', text: item.descriptionDetail }] : []);
  const nightStay = nightStayLabel(item);
  const chips = (item.amenities || []).filter((amenity) => amenity.label && !/night\s*stay/i.test(amenity.label));
  const details = [
    ['Optional Tour', item.optionalNote],
    ['Travel Notes', item.travelNote],
    ['Night Stay', nightStay],
  ].filter(([, value]) => value && String(value).trim());

  return <section className="mb-7 overflow-hidden rounded-xl border border-slate-200 bg-white">
    {(() => {
      const header = <>
        <span className="font-extrabold text-sm uppercase whitespace-nowrap">{day}</span>
        <span aria-hidden="true" className="hidden h-5 w-px bg-white/40 sm:block" />
        <h3 className="min-w-0 flex-1 text-sm md:text-base font-bold leading-snug">{title}</h3>
        {date && <span className="ml-auto whitespace-nowrap rounded-md bg-white px-3 py-1 text-xs md:text-sm font-semibold text-[#1E88E5]">{date}</span>}
        {onToggle && <span aria-hidden="true" className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 ${date ? '' : 'ml-auto'}`}>{isOpen ? <Minus size={16} /> : <Plus size={16} />}</span>}
      </>;
      const cls = 'flex w-full flex-wrap items-center gap-x-4 gap-y-2 bg-[#1E88E5] px-4 py-3 text-left text-white';
      return onToggle
        ? <button type="button" aria-expanded={isOpen} onClick={onToggle} className={`${cls} cursor-pointer hover:bg-[#1976d2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white`}>{header}</button>
        : <div className={cls}>{header}</div>;
    })()}
    {isOpen && <div className="p-4 md:p-5">
      {item.summary && <p className="mb-3 text-xs text-slate-500">{item.summary}</p>}
      {sections.map((section, sectionIndex) => section.type === 'list' ? <ul key={sectionIndex} className="list-disc pl-5 text-sm text-slate-600 space-y-1 mb-4">{section.items?.map((text, listIndex) => <li key={listIndex}>{text}</li>)}</ul> : <div key={sectionIndex} className={`prose-content mb-4 text-sm leading-relaxed text-slate-600 ${section.type === 'heading' ? 'font-bold' : ''}`} dangerouslySetInnerHTML={{ __html: section.text || '' }} />)}
      {activities.length > 0 && <div className="overflow-x-auto"><table className="w-full min-w-[560px] border-collapse text-left text-sm"><thead><tr className="bg-[#175384] text-white">{['ATTRACTION / ACTIVITY', 'WHY VISIT / EXPERIENCE', 'TIME TO SPEND'].map((heading, col) => <th key={heading} className="border border-blue-300/40 px-3 py-2.5 text-[11px] font-bold" style={{ width: col === 1 ? '50%' : '25%' }}>{heading}</th>)}</tr></thead><tbody>{activities.length ? activities.map((activity, row) => <tr key={row} className={row % 2 ? 'bg-slate-50' : 'bg-white'}><th scope="row" className="border border-slate-100 px-3 py-3 align-top font-bold text-[#203F65]">{activity.attraction}</th><td className="border border-slate-100 px-3 py-3 align-top text-slate-600">{activity.experience || 'Details to be confirmed'}</td><td className="border border-slate-100 px-3 py-3 align-top text-slate-600">{activity.duration || 'To be confirmed'}</td></tr>) : null}</tbody></table></div>}
      {chips.length > 0 && <div className="mt-4 flex flex-wrap items-center gap-2">
        {chips.map((amenity, i) => <span key={i} className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs text-[#175384]">{amenity.label}</span>)}
      </div>}
      {/* Notes sit full-width below the chips; labels get their own column so wrapped lines stay aligned. */}
      {details.length > 0 && <dl className="mt-4 divide-y divide-blue-100 rounded-lg border border-blue-100 bg-blue-50/60 text-sm text-slate-600">
        {details.map(([label, value]) => <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-[130px_1fr] sm:gap-4"><dt className="font-bold text-[#175384]">{label}:</dt><dd className="min-w-0 whitespace-pre-line leading-relaxed">{value}</dd></div>)}
      </dl>}
    </div>}
  </section>;
}
