import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';

export default function ItineraryActivitiesEditor({ day, onChange }) {
  const rows = day.activities || [];
  const move = (index, offset) => { const next = [...rows]; [next[index], next[index + offset]] = [next[index + offset], next[index]]; onChange('activities', next); };
  return <div className="col-span-2 space-y-3">
    <label className="block text-xs text-gray-500">Route / day summary<input value={day.summary || ''} onChange={(event) => onChange('summary', event.target.value)} placeholder="e.g. Approx. 120 km round trip | Full-day excursion" className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" /></label>
    <div className="flex justify-between gap-3 items-center"><p className="text-xs font-bold text-[#175384]">Attraction / activity table</p><button type="button" onClick={() => onChange('activities', [...rows, { attraction: '', experience: '', duration: '' }])} className="text-xs text-[#1E88E5] font-bold inline-flex items-center gap-1"><Plus size={12} /> Add activity row</button></div>
    <div className="overflow-x-auto rounded-xl border border-blue-100 bg-white">
      <table className="w-full min-w-[680px] table-fixed text-left text-xs">
        <thead className="bg-[#175384] text-white"><tr>
          <th className="w-[25%] p-3">Attraction / activity</th><th className="w-[40%] p-3">Why visit / experience</th><th className="w-[20%] p-3">Time to spend</th><th className="w-[15%] p-3">Order</th>
        </tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index} className={index % 2 ? 'bg-blue-50/40' : 'bg-white'}>
          {['attraction', 'experience', 'duration'].map((field) => <td key={field} className="align-top p-2 border-t border-blue-100"><textarea aria-label={`Activity ${index + 1}: ${field}`} rows={3} value={row[field] || ''} onChange={(event) => onChange('activities', rows.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: event.target.value } : item))} className="w-full rounded-lg border border-gray-200 px-2 py-2 text-xs bg-white focus:border-[#1E88E5] outline-none" /></td>)}
          <td className="align-top p-2 border-t border-blue-100"><div className="flex flex-wrap gap-1"><button type="button" aria-label={`Move activity ${index + 1} up`} disabled={!index} onClick={() => move(index, -1)} className="p-1 disabled:opacity-25"><ArrowUp size={14} /></button><button type="button" aria-label={`Move activity ${index + 1} down`} disabled={index === rows.length - 1} onClick={() => move(index, 1)} className="p-1 disabled:opacity-25"><ArrowDown size={14} /></button><button type="button" aria-label={`Remove activity ${index + 1}`} onClick={() => onChange('activities', rows.filter((_, itemIndex) => itemIndex !== index))} className="p-1 text-red-500"><Trash2 size={14} /></button></div></td>
        </tr>)}{!rows.length && <tr><td colSpan={4} className="p-5 text-center text-slate-500">Add an activity row to enter this day's sightseeing details.</td></tr>}</tbody>
      </table>
    </div>
    {[['optionalNote', 'Optional tour / activity and extra cost'], ['travelNote', 'Travel note / vehicle restrictions']].map(([field, label]) => <label key={field} className="block text-xs text-gray-500">{label}<textarea value={day[field] || ''} onChange={(event) => onChange(field, event.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" /></label>)}
  </div>;
}
