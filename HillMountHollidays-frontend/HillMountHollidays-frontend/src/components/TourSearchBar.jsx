import { Search } from 'lucide-react';
import TourSelect from './TourSelect';

export default function TourSearchBar({ fields, filters, onSelect, onSearch, searchTerm, setSearchTerm }) {
  return <form onSubmit={(event) => { event.preventDefault(); onSearch(); }} className="relative z-30 mb-6 grid items-end gap-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-lg shadow-blue-900/5 sm:grid-cols-2 lg:grid-cols-5">
    <label className="text-xs font-bold text-[#142b49]">Search tours<div className="mt-2 flex min-h-12 items-center gap-2 rounded-xl border border-gray-200 px-3"><Search size={17} className="shrink-0 text-[#1E88E5]" /><input type="search" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search destination or tour" className="min-w-0 w-full py-3 text-[13px] font-normal outline-none" /></div></label>
    {fields.map(({ key, label, options, icon }) => <div key={key}><p className="mb-2 text-xs font-bold text-[#142b49]">{label}</p><TourSelect label={label} icon={icon} value={filters[key]} onChange={(value) => onSelect(key, value)} options={options.map((value) => typeof value === 'string' ? { value, label: value } : value)} /></div>)}
    <button type="submit" className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#1E88E5] px-4 text-sm font-bold text-white transition hover:bg-[#084298]"><Search size={16} />Search Tours</button>
  </form>;
}
