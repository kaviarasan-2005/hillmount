import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { fetchProductDetail } from '../services/veenaWorldApi';
import { destinationSources, destinationOverview, destinationCities } from '../utils/destinationOverview';

const cache = new Map();
function loadDetail(tour) {
  const key = `${tour.code}:${tour.travelType || 'GIT'}`;
  if (!cache.has(key)) {
    cache.set(key, fetchProductDetail(tour.code, tour.travelType || 'GIT').then((detail) => {
      if (!detail) cache.delete(key);
      return detail;
    }));
    if (cache.size > 40) cache.delete(cache.keys().next().value);
  }
  return cache.get(key);
}

export default function DestinationOverview({ destination, packages, loading = false }) {
  const place = destination.trim();
  const candidates = destinationSources(packages, place);
  const requestKey = candidates.map((tour) => `${tour.code}:${tour.travelType || 'GIT'}`).join('|');
  const key = `${place}:${requestKey}`;
  const [state, setState] = useState(null);
  const [expandedKey, setExpandedKey] = useState('');

  useEffect(() => {
    if (!place || !requestKey || loading) return;
    let active = true;
    const timer = setTimeout(async () => {
      const results = await Promise.allSettled(candidates.map(loadDetail));
      if (!active) return;
      let selected = null;
      for (let index = 0; index < results.length; index++) {
        const result = results[index];
        const overview = destinationOverview(result.status === 'fulfilled' ? result.value : null, undefined, place);
        if (overview.paragraphs.length || overview.highlights.length) {
          selected = { ...overview, tour: candidates[index] };
          break;
        }
      }
      setState({ key, data: selected });
    }, 350);
    return () => { active = false; clearTimeout(timer); };
  }, [place, requestKey, loading]);

  if (!place || loading || !packages.length) return null;
  const title = place.replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
  const cities = destinationCities(packages);
  const data = state?.key === key ? state.data : null;
  const pending = Boolean(requestKey) && state?.key !== key;
  const expanded = expandedKey === key;
  const paragraphs = data?.paragraphs || [];
  const highlights = data?.highlights || [];

  return <section className="mt-10 border-t border-gray-200 pt-8" aria-label={`About ${title}`}>
    <h2 className="text-2xl font-extrabold text-gray-900 mb-4">About {title}</h2>
    {pending ? <div role="status" aria-label={`Loading ${title} destination information`} className="space-y-3 animate-pulse"><div className="h-4 bg-slate-100 rounded w-full" /><div className="h-4 bg-slate-100 rounded w-4/5" /></div>
      : data ? <>
        <div className="space-y-3">{(expanded ? paragraphs : paragraphs.slice(0, 2)).map((value, index) => <p key={index} className="text-[13px] text-gray-600 leading-relaxed">{value}</p>)}</div>
        {highlights.length > 0 && <><h3 className="font-bold text-sm text-gray-900 mt-5 mb-3">Destination highlights</h3><ul className="grid sm:grid-cols-2 gap-3">{(expanded ? highlights : highlights.slice(0, 4)).map((value, index) => <li key={index} className="flex items-start gap-2 text-[13px] text-gray-600"><MapPin size={16} aria-hidden="true" className="shrink-0 text-[#1E88E5] mt-0.5" /><span>{value}</span></li>)}</ul></>}
        {(paragraphs.length > 2 || highlights.length > 4) && <button type="button" aria-expanded={expanded} onClick={() => setExpandedKey(expanded ? '' : key)} className="text-sm text-[#1E88E5] underline underline-offset-4 mt-4">{expanded ? 'Show less' : 'Show more'}</button>}
        <p className="text-xs text-gray-500 mt-5">From the live itinerary for <Link className="text-[#1E88E5] underline underline-offset-2" to={`/tour-package/${encodeURIComponent(data.tour.code)}?travelType=${encodeURIComponent(data.tour.travelType || 'GIT')}`}>{data.tour.title}</Link>. Experiences depend on the tour and departure selected.</p>
      </> : <p className="text-[13px] text-gray-600 leading-relaxed">{cities.length ? `Live tour routes for ${title} include ${cities.join(', ')}. Open a package to view its itinerary and destination details.` : `A destination description for ${title} is not currently available from the live API.`}</p>}
  </section>;
}
