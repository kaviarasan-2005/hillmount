import { Link } from 'react-router-dom';
import HeroImg from '../assets/home/banner.webp';
import { useHeroSlides, HeroBackground, HeroSlideControls } from './HeroSlides';
import { SOCIAL_LINKS } from '../data/socialLinks';

export default function Banner() {
 const hero = useHeroSlides('home-hero', { desktopImage: HeroImg, title: 'More Than a Journey - Welcome Home.', tagline: 'Where Travel Feels Like Home.', description: "We don't just plan trips. We craft moments that stay with you forever." });
 return <section className="relative isolate min-h-[88vh] overflow-hidden bg-slate-900">
  <HeroBackground slide={hero.slide} fallback={HeroImg} />
  <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
  <div className="relative z-10 mx-auto flex min-h-[88vh] max-w-7xl items-end px-6 pb-10 text-left text-white sm:items-center sm:pb-0">
   <div className="w-full max-w-[650px] py-10">
    <h1 className="mb-3 whitespace-pre-line text-2xl font-bold leading-[1.15] sm:mb-4 sm:text-4xl md:text-5xl lg:text-[52px]">{hero.slide.title.replace(' - ', ' -\n')}</h1>
    <p className="mb-2 text-[11px] leading-relaxed text-gray-300 sm:text-[13px]">{hero.slide.description}</p>
    {hero.slide.tagline && <p className="mb-6 text-[13px] font-semibold sm:mb-8 sm:text-[17px]">{hero.slide.tagline}</p>}
    <div className="flex flex-wrap justify-start gap-2 sm:gap-3">
     <Link to={hero.slide.linkUrl?.startsWith('/') && !hero.slide.linkUrl.startsWith('//') ? hero.slide.linkUrl : '/explore-destinations'} className="flex flex-1 items-center justify-center rounded-sm bg-[#1E88E5] px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#084298] sm:px-6 sm:py-2.5 sm:text-[14px]">Explore Destination</Link>
     <a href={SOCIAL_LINKS.whatsapp} target="_blank" rel="noopener noreferrer" className="flex flex-1 items-center justify-center rounded-sm border border-white/60 bg-white/10 px-3 py-2 text-[12px] font-semibold text-white transition hover:bg-white hover:text-black sm:px-6 sm:py-2.5 sm:text-[14px]">Join WhatsApp Channel</a>
    </div>
   </div>
  </div>
  <HeroSlideControls {...hero} />
 </section>;
}
