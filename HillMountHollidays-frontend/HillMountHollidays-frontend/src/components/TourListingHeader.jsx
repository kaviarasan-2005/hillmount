export default function TourListingHeader({ title, description, tagline = 'Veena World Group Tours', icon: Icon }) {
  return <header className="relative isolate overflow-hidden bg-[#123555] text-white">
    {Icon && <Icon size={170} strokeWidth={1.2} aria-hidden="true" className="absolute right-8 top-1/2 -z-10 hidden -translate-y-1/2 text-blue-200/20 lg:right-20 lg:block" />}
    <div className="mx-auto max-w-7xl px-5 py-14 text-left md:py-20">
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-blue-200">{tagline}</p>
      <h1 className="max-w-5xl text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">{title}</h1>
      {description && <p className="mt-5 max-w-3xl text-sm leading-relaxed text-blue-100 md:text-lg">{description}</p>}
    </div>
  </header>;
}
