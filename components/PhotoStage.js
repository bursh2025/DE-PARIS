"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import PhotoLoop, { wrap } from "./PhotoLoop";
import Photo from "./Photo";
import { GalleryDialog } from "./Gallery";
import { galleryLabels, localizePhoto } from "../lib/photo-language";
import { useLocale } from "./Locale";
export default function PhotoStage({ items, background = false }) {
  const lang = useLocale();
  const labels = galleryLabels[lang];
  const [position, setPosition] = useState(0),
    [expanded, setExpanded] = useState(false);
  const index = wrap(position, items.length);
  const shot = useMemo(() => localizePhoto(items[index], lang), [items, index, lang]);
  const press = useRef(null),
    swiped = useRef(false);
  const stage = useRef(null);
  useEffect(() => {
    if (!background || expanded || items.length < 2) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer;
    function schedule() {
      clearTimeout(timer);
      if (visible && !document.hidden && !reduced.matches) {
        timer = setTimeout(() => {
          if (press.current) schedule();
          else setPosition(i => i + 1);
        }, 3000);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(stage.current);
    document.addEventListener("visibilitychange", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, [background, expanded, items.length, position]);
  function step(n) {
    setPosition(i => i+n);
  }
  return (
    <div className={background ? "story-backdrop" : "story-stage"}>
      <button
        ref={stage}
        className="stage-photo" aria-haspopup="dialog"
        aria-label={labels.enlarge + shot.title}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          swiped.current = false;
          press.current = [e.clientX, e.clientY];
        }}
        onPointerUp={(e) => {
          if (!press.current) return;
          const dx = e.clientX - press.current[0],
            dy = e.clientY - press.current[1];
          press.current = null;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            swiped.current = true;
            step(dx < 0 ? 1 : -1);
          }
        }}
        onPointerCancel={() => {
          press.current = null;
        }}
        onClick={(e) => {
          if (swiped.current && e.detail !== 0) {
            swiped.current = false;
            return;
          }
          setExpanded(true);
        }}
      >
        {background ? items.map((item, i) => (
          <Photo key={item.file} shot={item} decorative priority={i === 0}
            className={i === index ? "is-current" : ""} />
        )) : <PhotoLoop items={items} position={position} />}
      </button>
      {!background && (
      <div className="stage-bar">
        <span aria-live="polite">
          {shot.title}
        </span>
        <div>
          <button onClick={() => step(-1)} title={labels.previousFrame}>
            {labels.previous}
          </button>
          <button onClick={() => step(1)} title={labels.nextFrame}>
            {labels.next}
          </button>
        </div>
      </div>
      )}
      {expanded && (
        <GalleryDialog
          items={items}
          initial={index}
          onClose={() => setExpanded(false)}
        />
      )}
    </div>
  );
}
