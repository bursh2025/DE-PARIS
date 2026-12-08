"use client";
import { useRef, useState } from "react";
import PhotoLoop, { wrap } from "./PhotoLoop";
import { GalleryDialog } from "./Gallery";
export default function PhotoStage({ items }) {
  const [position, setPosition] = useState(0),
    [expanded, setExpanded] = useState(false);
  const index = wrap(position, items.length);
  const press = useRef(null),
    swiped = useRef(false);
  function step(n) {
    setPosition(i => i+n);
  }
  return (
    <div className="story-stage">
      <button
        className="stage-photo"
        aria-label={"Увеличить фото: " + items[index].title}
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
          {items[index].title}{" "}
          <small>
            {index + 1} / {items.length}
          </small>
        </span>
        <div>
          <button onClick={() => step(-1)} aria-label="Предыдущий кадр">
            Назад
          </button>
          <button onClick={() => step(1)} aria-label="Следующий кадр">
            Далее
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
