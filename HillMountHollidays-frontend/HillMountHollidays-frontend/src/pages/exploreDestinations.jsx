import { Link } from 'react-router-dom';
import { ArrowUpRight, Globe2, Map, SlidersHorizontal, Star, Sun } from 'lucide-react';
import { EXPLORE_CATEGORIES } from '../data/exploreCategories';

const icons = { map: Map, globe: Globe2, star: Star, sliders: SlidersHorizontal, sun: Sun };

export default function ExploreDestinations() {
  return <div className="bg-slate-50 min-h-[60vh] py-12 md:py-16">
    <div className="max-w-7xl mx-auto px-5 md:px-8">
      <p className="text-[#1E88E5] text-xs font-bold uppercase tracking-widest mb-3">Your next journey starts here</p>
      <h1 className="text-3xl md:text-4xl font-extrabold text-[#142b49]">Explore Destinations</h1>
      <p className="mt-4 text-sm text-slate-500">Choose how you would like to travel.</p>
      <nav aria-label="Explore tour categories" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {EXPLORE_CATEGORIES.map((category) => {
          const Icon = icons[category.icon];
          return <Link key={category.id} to={category.href} className="group rounded-2xl border border-blue-100 bg-white p-5 transition hover:border-[#1E88E5] hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100">
            <div className="flex items-center justify-between gap-3"><span className="rounded-xl bg-blue-50 p-3 text-[#1E88E5]"><Icon size={23} aria-hidden="true" /></span><ArrowUpRight size={18} aria-hidden="true" className="text-[#1E88E5] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></div>
            <h2 className="mt-5 text-base font-bold text-[#142b49] group-hover:text-[#1E88E5]">{category.label}</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">{category.description}</p>
          </Link>;
        })}
      </nav>
    </div>
  </div>;
}
