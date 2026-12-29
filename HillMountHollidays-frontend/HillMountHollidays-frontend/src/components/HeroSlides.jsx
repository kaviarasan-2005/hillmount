import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { API } from './adminComponents/apiHelper';
import { mediaUrl } from '../utils/media';

export function useHeroSlides(placement, fallback) {
  const [slides, setSlides] = useState([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API || ''}/api/ad-banners?placement=${placement}`, { signal: controller.signal }).then((response) => response.json()).then((result) => {
      if (result.success) { setSlides((result.data || []).filter((item) => item.active && (item.desktopImage || item.mobileImage))); setIndex(0); }
    }).catch(() => {});
    return () => controller.abort();
  }, [placement]);
  const available = slides.length ? slides : [fallback];
  useEffect(() => {
    if (paused || slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => { if (!document.hidden) setIndex((value) => (value + 1) % slides.length); }, 6500);
    return () => clearInterval(timer);
  }, [slides.length, paused]);
  return { slides: available, slide: available[index % available.length], index, setIndex, paused, setPaused };
}

export function HeroBackground({ slide, fallback }) {
  return <picture>
    <source media="(max-width: 767px)" srcSet={mediaUrl(slide.mobileImage || slide.desktopImage || fallback)} />
    <img key={slide._id || slide.desktopImage} src={mediaUrl(slide.desktopImage || slide.mobileImage || fallback)} alt={slide.title || 'Holiday banner'} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-center" onError={(event) => { if (event.currentTarget.getAttribute('src') !== fallback) { event.currentTarget.parentElement.querySelector('source')?.remove(); event.currentTarget.src = fallback; } }} />
  </picture>;
}

export function HeroSlideControls({ slides, index, setIndex, paused, setPaused }) {
  if (slides.length < 2) return null;
  return <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/40 px-3 py-2 text-white">
    <button type="button" aria-label="Previous banner" onClick={() => setIndex((index + slides.length - 1) % slides.length)}><ChevronLeft size={20} /></button>
    {slides.map((slide, slideIndex) => <button type="button" key={slide._id || slideIndex} aria-label={`Show banner ${slideIndex + 1}`} aria-pressed={slideIndex === index} onClick={() => setIndex(slideIndex)} className={`h-2.5 w-2.5 rounded-full ${slideIndex === index ? 'bg-white' : 'bg-white/40'}`} />)}
    <button type="button" aria-label="Next banner" onClick={() => setIndex((index + 1) % slides.length)}><ChevronRight size={20} /></button>
    <button type="button" aria-label={paused ? 'Play banners' : 'Pause banners'} onClick={() => setPaused(!paused)}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>
  </div>;
}
