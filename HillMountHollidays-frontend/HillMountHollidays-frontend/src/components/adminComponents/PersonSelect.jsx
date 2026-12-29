import MediaImage from "../MediaImage";
import { useEffect, useState } from 'react';
import { API, authHeaders } from './apiHelper';
import { mediaUrl } from '../../utils/media';

export default function PersonSelect({ name, memberId, onChange, allowGuest = false, label = 'Select a name' }) {
  const [people, setPeople] = useState([]);
  const [status, setStatus] = useState('loading');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    fetch(`${API}/api/people`, { headers: authHeaders(), signal: controller.signal }).then(async (response) => {
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error();
      setPeople(result.data || []);
      setStatus('ready');
    }).catch((error) => { if (error.name !== 'AbortError') setStatus('error'); });
    return () => controller.abort();
  }, [retry]);
  const selected = people.find((person) => person.memberId && String(person.memberId) === String(memberId)) || people.find((person) => person.name.toLowerCase() === (name || '').toLowerCase());
  const custom = allowGuest && !selected && name;
  return <div>
    <select aria-label={label} value={selected?.key || (custom ? 'guest' : '')} disabled={status === 'loading'}
      onChange={(event) => {
        const person = people.find((item) => item.key === event.target.value);
        onChange(person || { name: '', memberId: '', guest: true });
      }} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1E88E5] disabled:opacity-60">
      <option value="" disabled>{status === 'loading' ? 'Loading names…' : name && !selected ? `${name} (current author)` : label}</option>
      {['Team', 'Blog author'].map((source) => <optgroup key={source} label={source === 'Team' ? 'Team members' : 'Blog authors'}>{people.filter((person) => person.source === source).map((person) => <option key={person.key} value={person.key}>{person.name}</option>)}</optgroup>)}
      {allowGuest && <option value="guest">Other guest / enter a name</option>}
    </select>
    {allowGuest && !selected && <input aria-label="Guest reviewer name" value={name || ''} placeholder="Guest name" onChange={(event) => onChange({ name: event.target.value, memberId: '', guest: true })} className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />}
    {selected?.image && <div className="flex items-center gap-2 text-xs text-gray-500 mt-2"><MediaImage src={mediaUrl(selected.image)} alt={selected.name} className="w-8 h-8 rounded-full object-cover" />{selected.name}</div>}
    {status === 'error' && <p role="alert" className="text-xs text-red-600 mt-2">Names could not be loaded. <button type="button" onClick={() => setRetry((value) => value + 1)} className="underline">Retry</button></p>}
  </div>;
}
