"use client";
import { useMemo, useRef, useState } from "react";
import PhotoLoop, { wrap } from "./PhotoLoop";
import { GalleryDialog } from "./Gallery";
import { galleryLabels, localizePhoto } from "../lib/photo-language";
import { useLocale } from "./Locale";
export default function PhotoStage({ items }) {
  const lang = useLocale();
  const labels = galleryLabels[lang];
  const [position, setPosition] = useState(0),
    [expanded, setExpanded] = useState(false);
  const index = wrap(position, items.length);
  const shot = useMemo(() => localizePhoto(items[index], lang), [items, index, lang]);
  const press = useRef(null),
    swiped = useRef(false);
  function step(n) {
    setPosition(i => i+n);
  }
  return (
    <div className="story-stage">
      <button
        className="stage-photo"
        aria-label={labels.enlarge + shot.title}
        onPointerDown={(e) => {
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
        <PhotoLoop items={items} position={position} />
        <span className="expand-icon" aria-hidden="true" />
      </button>
      <div className="stage-bar">
        <span aria-live="polite">
          {shot.title}{" "}
          <small>
            {index + 1} / {items.length}
          </small>
        </span>
        <div>
          <button onClick={() => step(-1)} aria-label={labels.previousFrame}>
            {labels.previous}
          </button>
          <button onClick={() => step(1)} aria-label={labels.nextFrame}>
            {labels.next}
          </button>
        </div>
      </div>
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
