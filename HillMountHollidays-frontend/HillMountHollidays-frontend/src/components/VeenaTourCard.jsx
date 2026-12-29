import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Moon } from 'lucide-react';
import { mediaUrl } from '../utils/media';

export default function VeenaTourCard({ pkg, departure, detailHref }) {
  const price = typeof pkg.price === 'number' ? pkg.price : (pkg.price?.[0]?.discountedAmount || pkg.price?.[0]?.asPerTourPrice || pkg.price?.[0]?.basicINR || 0);
  const nights = pkg.nights ?? Math.max(0, (pkg.days || 1) - 1);
  const nextDeparture = departure || pkg.departureDateAsString || pkg.departureDates?.[0]?.departureDate || 'On request';
  const href = detailHref || `/tour-package/${encodeURIComponent(pkg.code)}?travelType=${encodeURIComponent(pkg.travelType || 'GIT')}`;
  return <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl">
    <Link to={href} className="relative block h-48 overflow-hidden bg-slate-100" aria-label={`View ${pkg.title}`}>
      {(pkg.image || pkg.heroImage) && <img src={mediaUrl(pkg.image || pkg.heroImage)} alt={pkg.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
      {(pkg.sectorName || pkg.destination) && <span className="absolute left-3 top-3 rounded-full bg-[#1E88E5]/95 px-2.5 py-1 text-[10.5px] font-bold text-white">{pkg.sectorName || pkg.destination}</span>}
    </Link>
    <div className="flex flex-1 flex-col p-4">
      <h3 className="mb-3 text-[14.5px] font-extrabold leading-snug text-gray-900 group-hover:text-[#1E88E5]"><Link to={href}>{pkg.title}</Link></h3>
      <p className="mb-4 flex items-center gap-2 text-[11.5px] text-gray-500"><Moon size={13} className="text-[#1E88E5]" />{pkg.days || 1} Days / {nights} Nights</p>
      <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-gray-100 bg-gray-50 p-2.5">
        <div><p className="text-[9.5px] font-bold uppercase tracking-wide text-gray-400">Starting price</p><p className="text-base font-extrabold text-[#1E88E5]">{price > 0 ? `₹${Number(price).toLocaleString('en-IN')}` : 'On request'}</p></div>
        <div className="text-right"><p className="text-[9.5px] font-bold uppercase tracking-wide text-gray-400">Departure</p><p className="mt-1 flex items-start justify-end gap-1 text-[11.5px] font-semibold text-gray-700"><Calendar size={12} className="mt-0.5 shrink-0 text-[#1E88E5]" />{nextDeparture}</p></div>
      </div>
      <Link to={href} className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-[#1E88E5] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#084298]">View Details <ArrowRight size={14} /></Link>
    </div>
  </article>;
}
