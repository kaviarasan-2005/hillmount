import { useEffect, useState } from 'react';
import { API } from './apiHelper';

export default function MicePackageLink({ value, onChange }) {
  const [packages, setPackages] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    let current = true;
    fetch(`${API}/api/customized-holidays?all=1&type=mice`).then((response) => response.json()).then((result) => {
      if (!result.success) throw new Error();
      if (current) setPackages(result.data || []);
    }).catch(() => { if (current) setError('Unable to load MICE packages. Reopen the editor to retry.'); });
    return () => { current = false; };
  }, []);
  return <label className="block text-xs text-gray-600">Link an existing MICE package
    <select aria-label="Linked MICE package" value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full border border-gray-300 bg-white rounded px-2 py-2 text-xs">
      <option value="">No linked package</option>
      {packages.map((item) => <option key={item._id} value={item._id}>{item.title}{item.published ? '' : ' (draft)'}</option>)}
    </select>
    {error && <span role="alert" className="block mt-1 text-red-600">{error}</span>}
  </label>;
}
