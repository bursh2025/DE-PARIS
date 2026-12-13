"use client";
import { tr } from "../lib/messages";

import { useEffect, useRef, useState } from "react";
import { path } from "../lib/site";
import { useLocale } from "./Locale";
import "./location-map.css";

// Coordinates follow the aerial reference, normalized to an 800-unit width.
const area = { width: 800, height: 800 * 960 / 1639 };
const restaurant = { x: 394.5, y: 198.5 };
const wing = "382,204 401,189.5 406.5,196.5 387.5,211";
const levels = [1, 1.65, 2.7];
const centre = { x: area.width / 2, y: area.height / 2 };
const roads = [
  { ru: "ул. Карла Маркса", en: "Karla Marksa St", x: 459, y: 127, angle: -38, major: true },
  { ru: "ул. Володарского", en: "Volodarskogo St", x: 374, y: 263, angle: 54, major: true },
  { ru: "пр. Независимости", en: "Nezavisimosti Ave", x: 177, y: 193, angle: -39, major: true },
  { ru: "ул. Кирова", en: "Kirova St", x: 526, y: 235, angle: -38 },
  { ru: "ул. Комсомольская", en: "Komsomolskaya St", x: 559, y: 103, angle: 55 },
];
const landmarks = [
  ["Михайловский сквер", "Mikhailovsky Square", 251, 364],
  ["Стадион Динамо", "Dinamo Stadium", 709, 311],
];

const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

export default function LocationMap({ lang }) {
  const locale = useLocale();
  const en = (lang ?? locale) !== "ru";
  const panel = useRef(null);
  const activeDrag = useRef(null);
  const [loadAerial, setLoadAerial] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 640, height: 430 });
  const [camera, setCamera] = useState({ level: 0, ...centre });

  useEffect(() => {
    if (!window.IntersectionObserver) {
      setLoadAerial(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setLoadAerial(true);
        observer.disconnect();
      }
    }, { rootMargin: "1500px 0px" });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = panel.current;
    const resize = () => {
      const { width, height } = element.getBoundingClientRect();
      if (width && height) setDimensions({ width, height });
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const zoom = levels[camera.level];
  const aspect = dimensions.width / dimensions.height;
  const worldWidth = Math.min(area.width, area.height * aspect) / zoom;
  const worldHeight = worldWidth / aspect;
  const limitX = (v) => clamp(v, worldWidth / 2, area.width - worldWidth / 2);
  const limitY = (v) => clamp(v, worldHeight / 2, area.height - worldHeight / 2);
  const x = limitX(camera.x);
  const y = limitY(camera.y);
  const unit = worldWidth / dimensions.width;
  const compact = dimensions.width < 525;

  function changeZoom(direction) {
    setCamera((c) => {
      const level = clamp(c.level + direction, 0, levels.length - 1);
      if (c.level === level) return c;
      const nextCentre = level === 0 ? centre : c.level === 0 ? restaurant : { x: c.x, y: c.y };
      return { level, ...nextCentre };
    });
  }

  function beginDrag(event) {
    if (!camera.level || event.button !== 0 || !event.isPrimary) return;
    activeDrag.current = { id: event.pointerId, px: event.clientX, py: event.clientY, x, y };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function moveDrag(event) {
    const start = activeDrag.current;
    if (!start || start.id !== event.pointerId) return;
    setCamera((c) => ({
      level: c.level,
      x: limitX(start.x - (event.clientX - start.px) * unit),
      y: limitY(start.y - (event.clientY - start.py) * unit),
    }));
  }
  function keyMove(event) {
    if (event.key === "Home") {
      event.preventDefault();
      setCamera({ level: 0, ...centre });
      return;
    }
    if (["+", "=", "-"].includes(event.key)) {
      event.preventDefault();
      changeZoom(event.key === "-" ? -1 : 1);
      return;
    }
    const offset = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!offset || !camera.level) return;
    event.preventDefault();
    setCamera({ level: camera.level, x: limitX(x + offset[0] * unit * 52), y: limitY(y + offset[1] * unit * 52) });
  }

  return (
    <figure className="cdp-map" aria-label={en ? tr(lang ?? locale, "Location of Café de Paris in Minsk") : "Расположение Café de Paris в Минске"}>
      <div className="cdp-map__viewport" ref={panel}>
        <svg
          className={"cdp-map__map" + (camera.level ? " is-zoomed" : "")}
          viewBox={[x - worldWidth / 2, y - worldHeight / 2, worldWidth, worldHeight].join(" ")}
          preserveAspectRatio="xMidYMid slice" role="img" tabIndex="0"
          aria-label={en
            ? tr(lang ?? locale, "Aerial view of central Minsk. The restaurant is at 8 Karla Marksa Street, near Volodarskogo Street. Use the plus and minus keys to zoom, the arrow keys to pan when zoomed in, and Home to reset the view.")
            : "Иллюстрация по спутниковому снимку центра Минска. Ресторан на улице Карла Маркса, 8, у пересечения с Володарского. Масштаб меняется клавишами плюс и минус. На увеличенной карте работают стрелки. Home возвращает обзор."}
          onKeyDown={keyMove} onPointerDown={beginDrag} onPointerMove={moveDrag}
          onLostPointerCapture={() => { activeDrag.current = null; }}
        >
          {loadAerial && <image className="cdp-map__aerial" href={path("/map/centre-detail.webp")} x="0" y="0" width={area.width} height={area.height} />}
          <polygon points={wing} className="cdp-map__wing" />
          {roads.filter((road) => !compact || road.major || camera.level).map((road) => (
            <g key={road.ru} transform={`translate(${road.x} ${road.y}) rotate(${road.angle}) scale(${unit})`}>
              <text className="cdp-map__road">{en ? tr(lang ?? locale, road.en) : road.ru}</text>
            </g>
          ))}
          {!compact && landmarks.map(([name, englishName, lx, ly]) => (
            <g key={name} transform={`translate(${lx} ${ly}) scale(${unit})`}><text className="cdp-map__landmark">{en ? tr(lang ?? locale, englishName) : name}</text></g>
          ))}
          <g transform={`translate(${restaurant.x} ${restaurant.y}) scale(${unit})`}>
            <g className="cdp-map__placard">
              <rect x="-144" y="-57" width="136" height="43" rx="8" fill="#fffaf0" />
              <text className="cdp-map__name" x="-134" y="-38">Café de Paris</text>
              <text className="cdp-map__address" x="-134" y="-22">{en ? tr(lang ?? locale, "8 Karla Marksa St") : "ул. Карла Маркса, 8"}</text>
              <path d="M0 -43 C-9 -43 -15 -36 -15 -28 C-15 -18 -6 -11 0 -3 C6 -11 15 -18 15 -28 C15 -36 9 -43 0 -43Z" fill="#b33332" stroke="#fff9ee" strokeWidth="1.8"/>
              <path d="M-5 -34v6m3 -6v6m3 -6v6q0 3 -3 3t-3 -3m3 3v6m7 -15q-3 3 -3 9h3m0 -9v15" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </g>
          </g>
        </svg>
        <div className="cdp-map__north" aria-label={en ? tr(lang ?? locale, "North is up") : "Север вверху"}><span>{en ? tr(lang ?? locale, "N") : "С"}</span><i /></div>
        <div className="cdp-map__control" role="group" aria-label={en ? tr(lang ?? locale, "Map zoom") : "Масштаб карты"}>
          <button type="button" onClick={() => changeZoom(1)} disabled={camera.level === levels.length - 1} aria-label={en ? tr(lang ?? locale, "Zoom in") : "Приблизить карту"}>+</button>
          <button type="button" onClick={() => changeZoom(-1)} disabled={camera.level === 0} aria-label={en ? tr(lang ?? locale, "Zoom out") : "Отдалить карту"}>−</button>
        </div>
      </div>
      <figcaption className="cdp-map__credits">
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
        <span>{en ? tr(lang ?? locale, "Based on Yandex Maps satellite imagery · the dining room location is approximate") : "По спутниковому снимку Яндекс Карт · положение зала показано приблизительно"}</span>
      </figcaption>
    </figure>
  );
}
