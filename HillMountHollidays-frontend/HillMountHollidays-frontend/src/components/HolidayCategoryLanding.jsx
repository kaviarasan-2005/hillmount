import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

// heroImage: landing pages (Personalised Holidays, Speciality Tours) keep their photo banner;
// without it the banner falls back to the solid blue used on the sub-category pages.
export default function HolidayCategoryLanding({ title, tagline, description, cards, icon: Icon, heroImage }) {
  return <div className="min-h-screen bg-slate-50 pb-20 text-[#142b49]">
    {heroImage ? <header className="relative isolate overflow-hidden bg-gray-800">
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: `url(${heroImage})` }} />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/55 to-black/10" />
      <div className="mx-auto max-w-7xl px-5 py-24 text-left md:py-36">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-[#64b5f6]">{tagline}</p>
        <h1 className="text-4xl font-extrabold tracking-tight text-white md:text-6xl">{title}</h1>
        <p className="mt-5 max-w-xl leading-relaxed text-gray-200">{description}</p>
      </div>
    </header> : <header className="relative isolate overflow-hidden bg-[#123555]">{Icon && <Icon size={180} strokeWidth={1.2} aria-hidden="true" className="absolute right-10 top-1/2 -z-10 hidden -translate-y-1/2 text-blue-200/20 lg:block" />}<div className="mx-auto max-w-7xl px-5 py-20 text-left md:py-28">
      <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-blue-200">{tagline}</p>
      <h1 className="text-4xl font-extrabold tracking-tight text-white md:text-6xl">{title}</h1>
      <p className="mt-5 max-w-2xl leading-relaxed text-blue-100">{description}</p>
    </div></header>}
    <nav aria-label={`${title} categories`} className="relative mx-auto -mt-10 grid max-w-7xl gap-6 px-4 sm:grid-cols-2 md:px-6 lg:grid-cols-3">
      {cards.map(({ title: label, to, img, icon: Icon, desc }) => <Link key={to} to={to} className="group flex flex-col rounded-2xl border border-blue-100 bg-white p-6 shadow-lg shadow-blue-900/5 transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">
        <span className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#1E88E5] text-white shadow-md ring-4 ring-white">{Icon ? <Icon size={36} aria-hidden="true" /> : <img src={img} alt="" className="h-12 w-12 object-contain" />}</span>
        <h2 className="text-xl font-extrabold text-[#16324f] group-hover:text-[#1E88E5]">{label}</h2>
        <span className="mt-2 h-[3px] w-10 rounded-full bg-[#1E88E5] transition-all group-hover:w-14" />
        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">{desc}</p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#1E88E5]">Explore <ArrowRight size={16} /></span>
      </Link>)}
    </nav>
  </div>;
}
