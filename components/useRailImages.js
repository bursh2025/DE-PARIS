"use client";

import { useEffect, useState } from "react";

// Native lazy loading may fetch several screenfuls inside a horizontal scroller.
// Wait until the strip itself is close to the visible part of the page.
export default function useRailImages(ref) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) {
      setReady(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setReady(true);
      observer.disconnect();
    }, { rootMargin: "520px 0px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return ready;
}
