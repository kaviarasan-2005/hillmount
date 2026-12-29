import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, RotateCcw } from 'lucide-react';
import HeroImg from '../assets/Curisebg.png';
import CruisePackageCard from '../components/CruisePackageCard';
import CruisePackageDetails from '../components/CruisePackageDetails';
import { useHeroSlides, HeroBackground, HeroSlideControls } from '../components/HeroSlides';
import { API } from '../components/adminComponents/apiHelper';
import { mediaUrl } from '../utils/media';
import { CRUISE_COMPANIES, cruiseMonth, matchesCruise } from '../utils/cruises';
import CruiseEnquiry from '../components/CruiseEnquiry';
import TourSelect from '../components/TourSelect';

const HERO_BUTTON = 'bg-white hover:bg-[#1E88E5] text-black hover:text-white font-bold text-[13.5px] py-2.5 px-7 rounded-sm transition shadow-md cursor-pointer';

const EMPTY = { destination: '', company: '', month: '', duration: '' };
export default function Cruise() {
  const { slug } = useParams();
  const hero = useHeroSlides('cruise-hero', { desktopImage: HeroImg, title: 'Explore More. Sail Beyond Ordinary.', tagline: 'Discover the world by sea', description: 'From tropical islands to glacier-filled fjords, find the perfect cruise holiday with personalised guidance from HillMount Holidays.' });
  const [searchParams, setSearchParams] = useSearchParams();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(EMPTY);
  const [browse, setBrowse] = useState('destination');
  const [enquiry, setEnquiry] = useState(null);
  const [retry, setRetry] = useState(0);
  const resultsRef = useRef(null);
  const browseRef = useRef(null);
  useEffect(() => {
    setBrowse(searchParams.get('browse') === 'company' ? 'company' : 'destination');
    setFilters(EMPTY);
    // Hero buttons link to /cruise?browse=destination|company — bring that section into view.
    if (!slug && searchParams.get('browse')) requestAnimationFrame(() => browseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }, [slug, searchParams]);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    const url = slug ? `${API || ''}/api/customized-holidays/slug/${encodeURIComponent(slug)}` : `${API || ''}/api/customized-holidays?type=cruise`;
    fetch(url, { signal: controller.signal }).then(async (response) => {
      const result = await response.json();
      if (response.status === 404) { setPackages([]); return; }
      if (!response.ok || !result.success) throw new Error();
      setPackages((slug ? [result.data] : result.data).filter((item) => item?.packageType === 'cruise'));
    }).catch((err) => { if (err.name !== 'AbortError') setError('Cruises could not be loaded. Please try again.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [slug, retry]);
  const destinations = [...new Set(packages.map((item) => item.destination).filter(Boolean))].sort();
  const companies = [...new Set([...CRUISE_COMPANIES, ...packages.map((item) => item.cruise?.company).filter(Boolean)])];
  const months = [...new Set(packages.map((item) => item.cruise?.departureMonth).filter(Boolean))].sort();
  const matches = packages.filter((item) => slug || matchesCruise(item, filters));
  const change = (key, value) => setFilters((previous) => ({ ...previous, [key]: value }));
  const explore = (mode) => { setBrowse(mode); setFilters(EMPTY); setSearchParams({ browse: mode }); browseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const options = [
    ['destination', 'Destination', 'All destinations', destinations.map((value) => [value, value])],
    ['month', 'Departure month', 'Any month', months.map((value) => [value, cruiseMonth(value)])],
    ['company', 'Cruise line', 'All cruise lines', companies.map((value) => [value, value])],
    ['duration', 'Duration', 'Any duration', [['short', '1–5 nights'], ['week', '6–9 nights'], ['long', '10+ nights']]],
  ];
  return <div className="bg-slate-50 text-slate-800">
    <section className="relative isolate overflow-hidden bg-slate-900 px-5 py-20 md:py-28">
      <HeroBackground slide={hero.slide} fallback={HeroImg} />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 to-slate-900/45" />
      <div className="relative z-10 mx-auto max-w-7xl text-left text-white">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-blue-200">{hero.slide.tagline || "Discover the world by sea"}</p>
        <h1 className="max-w-5xl text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">{slug && packages[0] ? packages[0].title : hero.slide.title}</h1>
        <p className="mt-5 max-w-3xl leading-relaxed text-blue-100 md:text-lg">{hero.slide.description}</p>
        <div className="mt-8 flex flex-wrap justify-start gap-3">
          {['destination', 'company'].map((mode) => slug ? <Link key={mode} to={`/cruise?browse=${mode}`} className={HERO_BUTTON}>{mode === 'destination' ? 'Explore cruises by destination' : 'Explore by cruise company'}</Link> : <button key={mode} onClick={() => explore(mode)} className={HERO_BUTTON}>{mode === 'destination' ? 'Explore cruises by destination' : 'Explore by cruise company'}</button>)}
        </div>
      </div>
      <HeroSlideControls {...hero} />
    </section>
    <div ref={resultsRef} className="mx-auto max-w-7xl scroll-mt-28 px-5 py-10 sm:py-14">
      {slug ? <Link to="/cruise" className="mb-6 inline-block font-semibold text-blue-700">← Explore all cruises</Link> : <section className="mb-9 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8" aria-labelledby="cruise-filters-title">
        <h2 id="cruise-filters-title" className="mb-6 text-2xl font-bold">Find Your Perfect Cruise</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {options.map(([key, label, placeholder, choices]) => <div key={key}><p className="mb-2 text-xs font-bold text-[#142b49]">{label}</p><TourSelect label={label} value={filters[key]} onChange={(value) => change(key, value)} options={[{ value: '', label: placeholder }, ...choices.map(([value, title]) => ({ value, label: title }))]} /></div>)}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <p aria-live="polite" className="text-sm text-slate-500">{loading ? 'Loading cruises…' : error ? 'Cruises unavailable' : `${matches.length} matching cruise${matches.length === 1 ? '' : 's'}`}</p>
          <button onClick={() => setFilters(EMPTY)} className="flex items-center gap-2 text-sm font-semibold text-blue-600"><RotateCcw size={16} />Clear all filters</button>
        </div>
      </section>}
      {!slug && <div ref={browseRef} className="mb-8 scroll-mt-28">
        <h2 className="mb-4 text-xl font-bold">{browse === 'company' ? 'Explore by cruise company' : 'Explore cruises by destination'}</h2>
        <div className="flex flex-wrap gap-2">{(browse === 'company' ? companies : destinations).map((value) => {
          const key = browse === 'company' ? 'company' : 'destination';
          return <button key={value} aria-pressed={filters[key] === value} onClick={() => change(key, filters[key] === value ? '' : value)} className={`rounded-full border px-4 py-2 text-sm ${filters[key] === value ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white hover:border-blue-400'}`}>{value}</button>;
        })}</div>
      </div>}
      {loading ? <p role="status" className="py-10 text-center">Loading cruise holidays…</p> : error ? <div role="alert" className="rounded-xl bg-red-50 p-6 text-center"><p>{error}</p><button onClick={() => setRetry((value) => value + 1)} className="mt-3 font-semibold text-blue-700">Try again</button></div> : !matches.length ? <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center"><h2 className="text-xl font-bold">{slug ? 'Cruise not found' : 'No matching cruises'}</h2><p className="mt-2 text-slate-500">Try another destination, departure month or cruise line.</p>{!slug && <button onClick={() => setFilters(EMPTY)} className="mt-4 text-blue-700">Clear all filters</button>}</div> :
        slug ? <CruisePackageDetails item={matches[0]} fallback={HeroImg} onEnquire={setEnquiry} /> : <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((item) => <CruisePackageCard key={item._id} item={item} fallback={HeroImg} onEnquire={setEnquiry} />)}
        </div>}

      {!loading && !error && packages.some((item) => item.sample) && <p className="mt-6 text-center text-sm text-slate-500">Sample cruises are illustrative. Routes, departure dates and fares are subject to confirmation.</p>}
    </div>
    {enquiry && <CruiseEnquiry key={enquiry._id} cruise={enquiry} onClose={() => setEnquiry(null)} />}
  </div>;
}
