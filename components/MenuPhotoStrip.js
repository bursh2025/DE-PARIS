"use client";
import { tr } from "../lib/messages";
import { useEffect, useMemo, useRef, useState } from "react";
import { GalleryDialog } from "./Gallery";
import { useLocale } from "./Locale";
import useRailImages from "./useRailImages";
import { formatMenuPrice, getMenu } from "../lib/menu-language";
import { path } from "../lib/site";
import "./menu-photo-strip.css";

export default function MenuPhotoStrip() {
  const lang = useLocale();
  const en = lang !== "ru";
  const frames = useMemo(() => getMenu(lang).filter(d => d.photo && d.categoryKey !== "Бранчи").map(d => ({
    file: d.photo, alt: d.name,
    title: d.name + (d.price == null ? "" : " · " + formatMenuPrice(d.price, lang) + " BYN"),
  })), [lang]);
  const rail = useRef(null), drag = useRef(null), suppressClick = useRef(false);
  const ready = useRailImages(rail);
  const [active, setActive] = useState(null);
  useEffect(() => {
    const el = rail.current;
    let span = 0, visible = false, previous = 0, fraction = 0, frame;
    const measure = () => {
      const progress = span ? el.scrollLeft / span % 1 : 0;
      span = el.children[0].offsetWidth;
      el.scrollLeft = span * (1 + progress);
    };
    const wrap = () => {
      if (!span) return;
      if (el.scrollLeft < span * .5) el.scrollLeft += span;
      if (el.scrollLeft >= span * 2.5) el.scrollLeft -= span;
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function tick(now) {
      if (visible && !document.hidden && active === null && !drag.current && !reduced.matches &&
          !el.matches(":hover, :focus-within, :active")) {
        fraction += Math.min(now - previous, 40) * .03;
        const pixels = Math.floor(fraction);
        if (pixels) { el.scrollLeft += pixels; fraction -= pixels; }
      }
      previous = now;
      if (visible && active === null && !reduced.matches) frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(measure);
    resize.observe(el.children[0]);
    const resume = () => {
      cancelAnimationFrame(frame);
      if (visible && active === null && !reduced.matches) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    observer.observe(el);
    measure();
    el.addEventListener("scroll", wrap);
    reduced.addEventListener("change", resume);
    return () => {
      resize.disconnect();
      observer.disconnect();
      el.removeEventListener("scroll", wrap);
      reduced.removeEventListener("change", resume);
      cancelAnimationFrame(frame);
    };
  }, [active]);
  return <section id="menu-photos" className="menu-strip" aria-label={en ? tr(lang, "Menu photo gallery") : "Фотолента блюд меню"}>
    <div ref={rail} className="menu-strip-rail"
      onPointerDown={e => {
        suppressClick.current = false;
        if (e.pointerType === "mouse" && e.button === 0) drag.current = { start:e.clientX, last:e.clientX };
      }}
      onPointerLeave={() => { if (!suppressClick.current) drag.current = null; }}
      onPointerMove={e => {
        const state = drag.current;
        if (!state || !e.buttons) return;
        if (!suppressClick.current && Math.abs(e.clientX - state.start) < 5) return;
        suppressClick.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.scrollLeft += state.last - e.clientX;
        state.last = e.clientX;
      }}
      onPointerUp={() => {drag.current = null;}}
      onPointerCancel={() => {drag.current = null;}}>
      {[0,1,2].map(copy => <div className="menu-strip-row" key={copy} aria-hidden={copy !== 1}>
        {frames.map((shot,i) => <button key={shot.file+"-"+i} tabIndex={copy === 1 ? 0 : -1}
          aria-haspopup="dialog" aria-label={shot.title} onClick={e => { if (!suppressClick.current || !e.detail) setActive(i); }}>
          {ready ? <img src={path("/images/"+shot.file+"-sm.webp")} loading="lazy" decoding="async" draggable="false" alt="" />
            : <noscript><img src={path("/images/"+shot.file+"-sm.webp")} alt={shot.alt} /></noscript>}
        </button>)}
      </div>)}
    </div>
    {active !== null && <GalleryDialog items={frames} initial={active} onClose={() => setActive(null)} />}
  </section>;
}
