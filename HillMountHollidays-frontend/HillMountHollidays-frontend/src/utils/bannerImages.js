import { mediaUrl } from './media.js';

export async function resolveBannerImages(banner, probe, base) {
  const mobile = mediaUrl(banner.mobileImage, base);
  const desktop = mediaUrl(banner.desktopImage, base);
  const [hasMobile, hasDesktop] = await Promise.all([mobile ? probe(mobile) : false, desktop ? probe(desktop) : false]);
  if (!hasMobile && !hasDesktop) return null;
  return { id: banner._id, mobile: hasMobile ? mobile : desktop, desktop: hasDesktop ? desktop : mobile, alt: banner.title, linkUrl: banner.linkUrl || '' };
}

export function probeImage(source) {
  return new Promise((resolve) => {
    const img = new Image();
    const done = (result) => { clearTimeout(timer); img.onload = null; img.onerror = null; resolve(result); };
    const timer = setTimeout(() => done(false), 10000);
    img.onload = () => done(true);
    img.onerror = () => done(false);
    img.src = source;
  });
}
