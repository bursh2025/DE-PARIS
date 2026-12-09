"use client";
import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react";
import { shots } from "../lib/site";
import { bookingUrl, localPath } from "../lib/locale";
import { interiors } from "../lib/interiors";
import Photo from "./Photo";
import PhotoLoop, { wrap } from "./PhotoLoop";
import { GalleryDialog, photoCollection } from "./Gallery";
import { useLocale } from "./Locale";
import "./hero-motion.css";

const inkEase = [0.19, 0.88, 0.23, 1];
const titleEntrance = [
  [".hero-address .fine-rule", { scaleX: [0.12, 1] }, { at: 0, duration: 0.76, ease: inkEase }],
  [".hero-word-cafe", {
    transform: ["translateY(88%) rotate(5deg)", "translateY(0%) rotate(0deg)"],
    opacity: [0.16, 1],
  }, { at: 0.04, duration: 0.94, ease: inkEase }],
  [".hero-word-de", {
    transform: ["translate(-14%, 72%) rotate(-12deg)", "translate(0%, 0%) rotate(0deg)"],
    opacity: [0.12, 1],
  }, { at: 0.19, duration: 1.04, ease: inkEase }],
  [".hero-word-paris", {
    transform: ["translateY(88%) rotate(4deg)", "translateY(0%) rotate(0deg)"],
    opacity: [0.16, 1],
  }, { at: 0.31, duration: 1.02, ease: inkEase }],
];
const scenes = [
  {
    photo: shots.salon,
    link: "/menu/",
    ru: { name: "Зал", copy: "Французская кухня на Карла Маркса", action: "Посмотреть меню" },
    en: { name: "Dining room", copy: "French cuisine on Karla Marksa Street", action: "View the menu" },
  },
  {
    photo: shots.escargots,
    link: "/menu/",
    ru: { name: "Кухня", copy: "Эскарго по-бургундски", action: "Посмотреть меню" },
    en: { name: "Cuisine", copy: "Burgundy escargots", action: "View the menu" },
  },
  {
    photo: interiors[0],
    link: "/#interior",
    ru: { name: "Интерьер", copy: "Зал ресторана с арочными окнами", action: "Посмотреть интерьер" },
    en: { name: "Interior", copy: "The dining room with its arched windows", action: "Explore the interior" },
  },
  {
    photo: { file: "late-dinner", layout: "guest-portrait", title: "Ужин для двоих", alt: "Двое гостей беседуют за столиком в тёплом свете зала" },
    link: "/rendez-vous/",
    ru: { name: "Ужин", copy: "Ужин для двоих", action: "Спланировать вечер" },
    en: { name: "Dinner", copy: "Dinner for two", action: "Plan your evening" },
  },
];
const scenePhotos = scenes.map(scene => scene.photo);
const heroLabels = {
  ru: {
    restaurant: "Café de Paris, ресторан в Минске", address: "Минск · Карла Маркса, 8",
    book: "Забронировать стол", slideshow: "Сцена на обложке", view: "Смотреть фото",
    resume: "Продолжить смену фото", pause: "Приостановить смену фото",
  },
  en: {
    restaurant: "Café de Paris, a restaurant in Minsk", address: "Minsk · 8 Karla Marksa Street",
    book: "Book a table", slideshow: "Featured scenes", view: "View photos",
    resume: "Resume slideshow", pause: "Pause slideshow",
  },
};
const heroGallery = [...photoCollection.filter(photo => photo.file !== shots.couple.file), ...scenes.map(scene => scene.photo)
  .filter(photo => !photoCollection.some(item => item.file === photo.file))];
export default function Hero() {
  const lang = useLocale();
  const labels = heroLabels[lang];
  const [position, setPosition] = useState(0),
    [gallery, setGallery] = useState(false);
  const selected = wrap(position, scenes.length);
  const start = useRef(null),
    scene = scenes[selected];
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  const [outgoing, setOutgoing] = useState(null);
  const section = useRef(null);
  const [intro, animateIntro] = useAnimate();
  const reduceMotion = useReducedMotion();

  useLayoutEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches || document.hidden || !intro.current ||
        intro.current.getBoundingClientRect().bottom <= 0) return;

    // Keep the exported heading readable before hydration and while JavaScript is unavailable.
    // The title plays once; dragging or changing the photograph keeps the wordmark in place.
    const playback = animateIntro(titleEntrance);
    const finishOnReduce = () => { if (preference.matches) playback.complete(); };
    preference.addEventListener("change", finishOnReduce);
    return () => {
      preference.removeEventListener("change", finishOnReduce);
      playback.stop();
    };
  }, [intro, animateIntro]);

  useEffect(() => {
    if (paused || gallery || dragging) return;
    const timer = setInterval(() => {
      if (document.hidden || !section.current || section.current.getBoundingClientRect().bottom < 1 ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setOutgoing(selected);
      setPosition(p => p + 1);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused, gallery, dragging, selected]);
  function slide(delta) {
    setOutgoing(null);
    setPosition(p => p + delta);
  }
  function finish() {
    start.current = null;
    setDragging(false);
    setOffset(0);
  }
  return (
    <section ref={section}
      className="hero"
      aria-label={labels.restaurant}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || e.target.closest("a,button,dialog")) return;
        start.current = [e.clientX, e.clientY];
        setOutgoing(null);
        setDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e => {
        if (start.current && e.isPrimary) setOffset(e.clientX - start.current[0]);
      }}
      onPointerUp={e => {
        if (!start.current || !e.isPrimary) return;
        const dx = e.clientX - start.current[0], dy = e.clientY - start.current[1];
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) slide(dx < 0 ? 1 : -1);
        finish();
      }}
      onLostPointerCapture={finish}
      onPointerCancel={finish}
    >
      <div className={"hero-media" + (outgoing !== null ? " hero-auto" : "")}>
        <PhotoLoop items={scenePhotos} position={position} shift={offset} />
        {outgoing !== null && <div key={outgoing} className="hero-dissolve" aria-hidden="true"
          onAnimationEnd={e => { if (e.target === e.currentTarget) setOutgoing(null); }}>
          <Photo shot={scenes[outgoing].photo} priority decorative />
        </div>}
      </div>
      <div className="hero-shade" />
      <div className="hero-inner" ref={intro}>
        <a className="hero-address" href={localPath("/visit/", lang)}>
          <span className="fine-rule" />
          {labels.address}
        </a>
        <h1 className="hero-title" aria-label="Café de Paris">
          <span className="hero-word-window"><span className="hero-title-word hero-word-cafe">Café</span></span>{" "}
          <span className="hero-word-window"><em className="hero-title-word hero-word-de">de</em></span>{" "}
          <span className="hero-word-window"><span className="hero-title-word hero-word-paris">Paris</span></span>
        </h1>
        <p className="hero-copy" aria-live={paused ? "polite" : "off"}>
          <AnimatePresence initial={false}>
            <motion.span key={scene.photo.file} className="hero-caption-line"
              initial={reduceMotion ? false : { opacity: 0.35, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.44, ease: inkEase }}>
              {scene[lang].copy}
            </motion.span>
          </AnimatePresence>
        </p>
        <div className="actions">
          <a className="btn btn-cream" href={bookingUrl(lang)} data-action="booking_click">
            {labels.book}
          </a>
          <a className="btn btn-glass" href={localPath(scene.link, lang)}>
            {scene[lang].action}
          </a>
        </div>
      </div>
      <div className="hero-foot">
        <div className="switcher" role="group" aria-label={labels.slideshow}>
          <button type="button" className="hero-pause" aria-pressed={paused} aria-label={paused ? labels.resume : labels.pause} onClick={() => setPaused(!paused)}>{paused ? "▶" : "Ⅱ"}</button>
          {scenes.map((item, i) => (
            <button
              key={item.photo.file}
              aria-pressed={i === selected}
              aria-label={String(i + 1).padStart(2, "0") + " " + item[lang].name}
              onClick={() => {
                const forward = wrap(i - selected, scenes.length);
                const delta = forward > scenes.length / 2 ? forward - scenes.length : forward;
                if (Math.abs(delta) <= 1) slide(delta);
                else { setOutgoing(selected); setPosition(p => p + delta); }
              }}
            >
              <i className="hero-indicator" aria-hidden="true" />
            </button>
          ))}
        </div>
        <button aria-label={labels.view} className="view-link" onClick={() => setGallery(true)}>
          <span className="frame-icon" aria-hidden="true" />
        </button>
      </div>
      {gallery && (
        <GalleryDialog
          items={heroGallery}
          initial={heroGallery.findIndex(
            (s) => s.file === scene.photo.file,
          )}
          onClose={() => setGallery(false)}
        />
      )}
    </section>
  );
}
