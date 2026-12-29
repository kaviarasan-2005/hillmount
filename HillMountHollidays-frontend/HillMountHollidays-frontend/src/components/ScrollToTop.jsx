import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname, search, hash, state } = useLocation();
  const prevPathRef = useRef(pathname);
  useLayoutEffect(() => {
    const pathChanged = prevPathRef.current !== pathname;
    prevPathRef.current = pathname;
    if (!pathChanged && state?.preserveScroll) return;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (!hash) return () => { window.history.scrollRestoration = previous; };
    const scrollToAnchor = () => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return false;
      target.scrollIntoView({ block: "start", behavior: "instant" });
      return true;
    };
    const observer = new MutationObserver(() => { if (scrollToAnchor()) observer.disconnect(); });
    if (!scrollToAnchor()) observer.observe(document.body, { childList: true, subtree: true });
    const timer = setTimeout(() => observer.disconnect(), 5000);
    return () => { observer.disconnect(); clearTimeout(timer); window.history.scrollRestoration = previous; };
  }, [pathname, search, hash, state]);
  return null;
};
export default ScrollToTop;
