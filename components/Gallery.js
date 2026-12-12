"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { interiors } from "../lib/interiors";
import PhotoLoop, { wrap } from "./PhotoLoop";
import Photo from "./Photo";
import Wordmark from "./Wordmark";
import { shots } from "../lib/site";
import { galleryLabels, localizePhoto } from "../lib/photo-language";
import { useLocale } from "./Locale";

export function GalleryDialog({ items, initial, onClose, renderDish }) {
  const lang = useLocale();
  const labels = galleryLabels[lang];
  const [position, setPosition] = useState(initial);
  const active = wrap(position, items.length);
  const [shift, setShift] = useState(0);
  const [zoom, setZoom] = useState(false);
  const dialog = useRef(null);
  const pull = useRef(null);
  const closing = useRef(false);
  const viewport = useRef(null),
    pan = useRef(null);

  const shot = useMemo(() => localizePhoto(items[active], lang), [items, active, lang]);
  function isSheet() {
    return renderDish && window.matchMedia("(max-width: 760px)").matches;
  }
  function dismiss() {
    if (closing.current) return;
    if (!isSheet() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    closing.current = true;
    const exit = dialog.current.animate(
      { translate: ["0 " + (pull.current?.distance || 0) + "px", "0 100%"] },
      { duration: 200, easing: "ease-in", fill: "forwards" },
    );
    exit.onfinish = onClose;
  }
  function startPull(event) {
    if (!isSheet() || !event.isPrimary || event.button !== 0 ||
      event.target.closest("button, a, .is-zoomed, .viewer-bottom")) return;
    pull.current = { x: event.clientX, y: event.clientY, distance: 0 };
    if (!event.target.closest(".viewer-image")) event.currentTarget.setPointerCapture(event.pointerId);
  }
  function movePull(event) {
    const gesture = pull.current;
    if (!gesture || !event.isPrimary) return;
    const dy = event.clientY - gesture.y;
    const dx = Math.abs(event.clientX - gesture.x);
    if (!gesture.dragging) {
      if (dx > 8 && dx >= dy) { pull.current = null; return; }
      if (dy < 8) return;
      gesture.dragging = true;
      pan.current = null;
      setShift(0);
    }
    gesture.distance = Math.max(0, dy);
    dialog.current.style.translate = "0 " + gesture.distance + "px";
  }
  function finishPull(event) {
    if (!pull.current || !event.isPrimary) return;
    if (event.type === "pointerup" && pull.current.distance > 72) dismiss();
    else dialog.current.style.translate = "";
    pull.current = null;
  }
  function step(delta) {
    setZoom(false);
    setShift(0);
    if (items.length > 1) setPosition(i => i + delta);
  }
  useEffect(() => {
    const el = viewport.current;
    if (el) {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
    }
  }, [zoom, active]);
  useEffect(() => {
    const el = dialog.current;
    const trigger = document.activeElement;
    const old = document.documentElement.style.overflow;
    el.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      el.close();
      document.documentElement.style.overflow = old;
      if (trigger instanceof HTMLElement)
        trigger.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className={renderDish ? "viewer dish-viewer" : "viewer"}
      aria-label={labels.viewer}
      onClick={event => {
        if (event.target === dialog.current && isSheet()) dismiss();
      }}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          step(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="viewer-shell" onPointerDown={startPull} onPointerMoveCapture={movePull}
        onPointerUp={finishPull} onPointerCancel={finishPull}>
        <div className="viewer-top">
          <Wordmark />
          <div className="viewer-tools">
            <button aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
              {zoom ? labels.fit : labels.zoom}
            </button>
            <button autoFocus onClick={dismiss}>
              {labels.close} <span aria-hidden="true">×</span>
            </button>
          </div>
        </div>
        <div
          ref={viewport}
          className={"viewer-image" + (zoom ? " is-zoomed" : "")}
          onDoubleClick={() => setZoom(!zoom)}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0 || (zoom && e.pointerType !== "mouse")) return;
            const el = e.currentTarget;
            pan.current = [e.clientX, e.clientY, el.scrollLeft, el.scrollTop];
            el.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!pan.current || !e.isPrimary) return;
            const [x,y,left,top] = pan.current;
            if (zoom) e.currentTarget.scrollTo(left + x - e.clientX, top + y - e.clientY);
            else if (items.length > 1) setShift(e.clientX - x);
          }}
          onPointerUp={(e) => {
            if (!pan.current || !e.isPrimary) return;
            const dx = e.clientX - pan.current[0], dy = e.clientY - pan.current[1];
            if (!zoom && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
            pan.current = null;
            setShift(0);
          }}
          onPointerCancel={() => { pan.current = null; setShift(0); }}
        >
          {zoom ? <Photo shot={shot} priority fullSize /> : <PhotoLoop items={items} position={position} shift={shift} fullSize />}
        </div>
        <div className="viewer-bottom">
          <span aria-live="polite">
            {shot.title}{" "}
            <small>
              {String(active + 1).padStart(2, "0")} /{" "}
              {String(items.length).padStart(2, "0")}
            </small>
            {renderDish && renderDish(shot.dish)}
          </span>
          <div hidden={items.length === 1}>
            <button onClick={() => step(-1)}>{labels.previous}</button>
            <button onClick={() => step(1)}>{labels.next}</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export function PhotoRail({ items, label, captions = true }) {
  const lang = useLocale();
  const labels = galleryLabels[lang];
  const photos = useMemo(() => items.map(item => localizePhoto(item, lang)), [items, lang]);
  const rail = useRef(null),
    drag = useRef(null),
    blockClick = useRef(false);
  const [index, setIndex] = useState(null);
  const [bounds, setBounds] = useState({ start: true, end: false });
  function measure() {
    const el = rail.current;
    if (!el) return;
    const end = el.scrollWidth - el.clientWidth;
    const start = el.scrollLeft < 2;
    const atEnd = el.scrollLeft >= end - 2;
    setBounds(previous => previous.start === start && previous.end === atEnd ? previous : { start, end: atEnd });
  }
  useEffect(() => {
    const el = rail.current;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    return () => observer.disconnect();
  }, []);
  function move(delta) {
    const el = rail.current,
      first = el?.firstElementChild,
      second = first?.nextElementSibling;
    if (!first) return;
    const stride = second
      ? second.offsetLeft - first.offsetLeft
      : first.clientWidth;
    el.scrollBy({
      left: stride * delta,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  function startDrag(e) {
    blockClick.current = false;
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = {
      x: e.clientX,
      offset: rail.current.scrollLeft,
      active: false,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
    };
  }
  function dragMove(e) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.active && Math.abs(dx) < 6) return;
    if (!d.active) {
      d.active = true;
      rail.current.setPointerCapture(e.pointerId);
      rail.current.classList.add("dragging");
    }
    blockClick.current = true;
    const now = performance.now();
    d.velocity = (d.lastX - e.clientX) / Math.max(8, now - d.lastTime);
    d.lastTime = now;
    d.lastX = e.clientX;
    rail.current.scrollLeft = d.offset - dx;
  }
  function endDrag(e) {
    if (rail.current.hasPointerCapture(e.pointerId))
      rail.current.releasePointerCapture(e.pointerId);
    const d = drag.current;
    if (e.type === "pointerup" && d?.active && performance.now() - d.lastTime < 90 &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const glide = Math.max(-240, Math.min(240, d.velocity * 140));
      rail.current.scrollBy({ left: glide, behavior: "smooth" });
    }
    rail.current.classList.remove("dragging");
    drag.current = null;
  }
  return (
    <div className="rail-wrap">
      <div
        className="rail"
        ref={rail}
        role="region"
        aria-label={label}
        tabIndex={0}
        onScroll={measure}
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            move(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
        onPointerDown={startDrag}
        onPointerMove={dragMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={(e) => {
          if (!drag.current?.active) endDrag(e);
        }}
        onClickCapture={(e) => {
          if (blockClick.current && e.detail !== 0) {
            e.preventDefault();
            e.stopPropagation();
            blockClick.current = false;
          }
        }}
      >
        {photos.map((item, i) => (
          <button
            type="button"
            className="photo-card"
            key={item.file}
            onClick={() => setIndex(i)}
            aria-label={labels.enlarge + item.title}
          >
            <div className="card-image">
              <Photo shot={item} thumbnail />
              <span className="expand-icon" aria-hidden="true">
                ⛶
              </span>
            </div>
            {captions && <div className="card-caption">
              <span>{item.title}</span>
              <small>{item.note}</small>
            </div>}
          </button>
        ))}
      </div>
      <div className="rail-controls">
        <span className="rule" />
        <button disabled={bounds.start} onClick={() => move(-1)}>
          {labels.previous}
        </button>
        <span className="slash">/</span>
        <button disabled={bounds.end} onClick={() => move(1)}>
          {labels.next}
        </button>
      </div>
      {index !== null && (
        <GalleryDialog
          items={photos}
          initial={index}
          onClose={() => setIndex(null)}
        />
      )}
    </div>
  );
}

export const photoCollection = [
  shots.salon,
  shots.bar,
  shots.escargots,
  shots.octopus,
  shots.champagne,
  shots.occasion,
  shots.brunch,
  shots.steak,
  shots.couple,
  shots.oysters,
  shots.ravioli,
  shots.ribeye,
  shots.risotto,
  shots.cremeBrulee,
  ...interiors,
];
