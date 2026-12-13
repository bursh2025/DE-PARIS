"use client";
import { tr } from "../lib/messages";

import { useEffect, useRef, useState } from "react";
import { path } from "../lib/site";
import { localPath } from "../lib/locale";
import Icon from "./Icon";
import "./CuisineVideo.css";

export function SauceVideo({ lang }) {
  const en = lang !== "ru";
  const ref = useRef(null);
  const preference = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function sync() {
      if (visible && !document.hidden && (preference.current ?? !reduced.matches)) {
        video.play().catch(() => {});
      } else video.pause();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      video.pause();
    };
  }, []);

  function toggle() {
    const video = ref.current;
    preference.current = video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  return (
  <video ref={ref} muted playsInline loop preload="none" role="button" tabIndex={0}
    aria-label={playing
      ? (en ? tr(lang, "Pause video") : "Приостановить видео")
      : (en ? tr(lang, "Play video") : "Воспроизвести видео")}
    onClick={toggle}
    onKeyDown={(event) => {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        if (!event.repeat) toggle();
      }
    }}
    poster={path("/images/sauce-poster.webp")} src={path("/sauce-slow.mp4")}
    onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
  );
}

export default function CuisineVideo({ lang }) {
  const en = lang !== "ru";
  return (
    <div className="cuisine-video" style={{ "--backdrop": `url("${path("/images/sauce-poster.webp")}")` }}>
      <SauceVideo lang={lang} />
      <div>
        <small>{tr(lang, "À LA CARTE")}</small>
        <h2 id="cuisine-title">{en ? tr(lang, "From the kitchen") : "Почерк кухни"}</h2>
        <p>{en ? tr(lang, "From Burgundy escargots to crème brûlée with seasonal berries.") : "От бургундских улиток до крем-брюле с сезонными ягодами."}</p>
        <a href={localPath("/menu/", lang)}>{en ? tr(lang, "View menu") : "Смотреть меню"} <Icon name="arrow" /></a>
      </div>
    </div>
  );
}
