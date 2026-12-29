import { packageStartingPrice, formatPackagePrice } from '../utils/packagePricing';
import { cruiseMonth } from '../utils/cruises';
import { mediaUrl } from '../utils/media';
import HotelPackageTables from './HotelPackageTables';

const plain = (value = '') => String(value).replace(/<[^>]*>/g, '');
export default function CruisePackageDetails({ item, fallback, onEnquire }) {
  return <article className="mx-auto max-w-5xl space-y-6">
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><img src={item.heroImage ? mediaUrl(item.heroImage) : fallback} alt={item.title} className="h-64 w-full object-cover md:h-80" /><div className="flex flex-wrap items-start justify-between gap-5 p-6"><div><h2 className="text-2xl font-extrabold">{item.title}</h2><p className="mt-2 text-sm text-slate-500">{item.cruise?.company} · {item.nights} nights · {cruiseMonth(item.cruise?.departureMonth)}</p><p className="mt-2 text-sm text-slate-500">Embarkation: {item.cruise?.embarkation}</p></div><div><p className="text-xs text-slate-500">Starting from / adult</p><p className="text-3xl font-black text-[#1E88E5]">{formatPackagePrice(packageStartingPrice(item))}</p><button onClick={() => onEnquire(item)} className="mt-3 rounded-lg bg-[#1E88E5] px-6 py-3 text-sm font-bold text-white">Enquire Now</button></div></div></div>
    <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="mb-5 text-center text-3xl font-extrabold text-[#175384]">Itinerary</h2><p className="mb-5 text-sm text-slate-500">{item.cruise?.route?.filter(Boolean).join(' → ')}</p>{item.itinerary?.length ? item.itinerary.map((day, index) => <details key={day._id || index} className="border-t border-slate-100 py-4" open={index === 0}><summary className="cursor-pointer font-bold text-[#175384]">{day.dayLabel || `Day ${index + 1}`} — {day.title}</summary>{day.summary && <p className="mt-3 text-sm text-slate-600">{plain(day.summary)}</p>}{day.sections?.map((section, sectionIndex) => <p key={sectionIndex} className="mt-3 whitespace-pre-line text-sm text-slate-600">{plain(section.text || section.items?.join('\n'))}</p>)}</details>) : <p className="text-sm text-slate-500">Our team will confirm your detailed itinerary.</p>}</section>
    <HotelPackageTables groups={item.hotelOptions || []} />
    {item.tourInfo && <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="mb-3 text-xl font-bold">Tour information</h2><p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">{plain(item.tourInfo)}</p></section>}
    {item.needToKnow && <p className="text-sm leading-relaxed text-slate-500">{plain(item.needToKnow)}</p>}
  </article>;
}
