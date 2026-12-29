import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import MediaImage from "./MediaImage";
import { indiaZoneOptions } from "../utils/indiaZones";
import SeasonImg from "../assets/season.png";

const ZONES = ["Region", "City", "States", "Seasons"];
export default function IndiaByZone({ packages = [] }) {
  const [tab, setTab] = useState('Region');
  const [showAll, setShowAll] = useState(false);
  const options = useMemo(() => indiaZoneOptions(packages, tab), [packages, tab]);
  const displayed = showAll ? options : options.slice(0, 12);
  return <section className="w-full bg-white py-14 px-4"><div className="max-w-5xl mx-auto text-center">
    <p className="text-xs font-bold text-[#16324f] tracking-wide mb-2">Explore India</p>
    <h2 className="text-[22px] md:text-[28px] font-extrabold text-[#16324f] mb-6">India Tour Packages by Zone</h2>
    <div role="group" aria-label="Browse India tours by" className="flex flex-wrap items-center justify-center gap-2 mb-10">{ZONES.map((label) => <button key={label} type="button" aria-pressed={tab === label} onClick={() => { setTab(label); setShowAll(false); }} className={`px-5 py-2 rounded-md text-xs font-semibold transition ${tab === label ? 'bg-[#1E88E5] text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{label}</button>)}</div>
    {!options.length && <p className="text-sm text-slate-500">No {tab.toLowerCase()} details are available for the published tours yet.</p>}
    <div className="flex flex-wrap justify-center gap-5 md:gap-6">{displayed.map((option) => <Link key={option.value} to={option.href} className="group flex w-[calc(50%-10px)] md:w-[calc(25%-18px)] flex-col items-center gap-3 text-center"><div className="relative w-full h-[180px] md:h-[210px] overflow-hidden rounded-2xl bg-blue-50 transition-transform group-hover:-translate-y-1" style={{ clipPath: 'polygon(50% 0%, 100% 28%, 100% 100%, 0 100%, 0 28%)' }}>{option.image ? <MediaImage src={option.image} alt={option.label} loading="lazy" className="w-full h-full object-cover" /> : tab === 'Seasons' ? <img src={SeasonImg} alt="Season illustration" className="w-full h-full object-cover" /> : <div className="flex h-full items-center justify-center text-blue-300"><MapPin size={48} /></div>}</div><span className="text-sm font-extrabold text-[#16324f] group-hover:text-[#1E88E5]">{option.label}</span><span className="text-xs text-gray-400">{option.count} tours{tab === 'Seasons' ? ' with published season details' : ''}</span></Link>)}</div>
    {options.length > 12 && <button type="button" onClick={() => setShowAll((value) => !value)} className="mt-6 text-sm text-[#1E88E5] font-bold">{showAll ? 'Show fewer' : `Show all ${options.length} ${tab.toLowerCase()}`}</button>}
  </div></section>;
}
