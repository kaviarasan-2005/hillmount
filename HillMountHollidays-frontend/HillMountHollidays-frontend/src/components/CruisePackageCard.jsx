import { useId } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Utensils, Camera, Ship, ArrowRight } from 'lucide-react';
import { mediaUrl } from '../utils/media';
import { cruiseMonth } from '../utils/cruises';
import { packageStartingPrice, formatPackagePrice } from '../utils/packagePricing';

const ARCH = 'M 0.045 1 Q 0 1 0 0.965 L 0 0.27 Q 0 0.235 0.03 0.215 L 0.455 0.018 Q 0.5 0 0.545 0.018 L 0.97 0.215 Q 1 0.235 1 0.27 L 1 0.965 Q 1 1 0.955 1 Z';
export default function CruisePackageCard({ item, fallback, onEnquire }) {
  const id = `cruise-${useId().replace(/:/g, '')}`;
  const clip = { clipPath: `url(#${id})` };
  return <article className="flex h-full flex-col">
    <svg width="0" height="0" aria-hidden="true"><defs><clipPath id={id} clipPathUnits="objectBoundingBox"><path d={ARCH} /></clipPath></defs></svg>
    <div style={clip} className="flex h-full flex-col bg-[#1E88E5] p-[4px]">
      <div style={clip} className="flex h-full flex-col bg-white">
        <Link to={`/cruise/${item.slug}`} className="block h-[220px] shrink-0 overflow-hidden bg-slate-100"><img src={item.heroImage ? mediaUrl(item.heroImage) : fallback} alt={item.title} loading="lazy" className="h-full w-full object-cover" /></Link>
        <div className="flex flex-1 flex-col px-4 pb-5 pt-3">
          <div className="mb-2 flex flex-wrap gap-1.5"><span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">{item.destination}</span>{item.sample && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500">Sample</span>}</div>
          <h2 className="text-base font-bold text-gray-900"><Link to={`/cruise/${item.slug}`}>{item.title}</Link></h2>
          <p className="mt-1 text-xs text-slate-500">{item.days} Days / {item.nights} Nights</p>
          <p className="mt-2 text-xs text-slate-600">{item.cruise?.company}</p>
          <p className="mt-1 text-xs text-slate-500">Departure: {cruiseMonth(item.cruise?.departureMonth)}</p>
          <p className="mt-1 text-xs text-slate-500">Embarkation: {item.cruise?.embarkation}</p>
          <div className="mb-4 mt-3 flex gap-2">{[[BedDouble, 'Cabin'], [Utensils, 'Meals'], [Camera, 'Sightseeing'], [Ship, 'Cruise']].map(([Icon, label]) => <span key={label} title={label} className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-[#1E88E5]"><Icon size={15} aria-label={label} /></span>)}</div>
          {item.cruise?.route?.some(Boolean) && <div className="mb-4">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[#175384]">Sailing route</p>
            <p className="text-xs leading-relaxed text-slate-500">{item.cruise.route.filter(Boolean).join(' → ')}</p>
          </div>}
          {/* Price stays left and View Details stays in the right corner on every card */}
          <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-3"><div className="min-w-0"><p className="text-[10px] text-slate-400">Starting from / adult</p><p className="truncate text-lg font-extrabold text-[#1E88E5]">{packageStartingPrice(item) > 0 ? formatPackagePrice(packageStartingPrice(item)) : 'On request'}</p></div><Link to={`/cruise/${item.slug}`} className="ml-auto shrink-0 whitespace-nowrap rounded-full border border-[#1E88E5] px-3 py-2 text-[11px] font-bold text-[#1E88E5]">View Details →</Link></div>
          <button onClick={() => onEnquire(item)} className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-[#1E88E5] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700">Enquire Now <ArrowRight size={14} /></button>
        </div>
      </div>
    </div>
  </article>;
}
