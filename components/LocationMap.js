"use client";

import { useEffect, useRef, useState } from "react";
import { path } from "../lib/site";
import "./location-map.css";

// Coordinates follow the aerial reference, normalized to an 800-unit width.
const area = { width: 800, height: 800 * 960 / 1639 };
const restaurant = { x: 394.5, y: 198.5 };
const wing = "382,204 401,189.5 406.5,196.5 387.5,211";
const levels = [1, 1.65, 2.7];
const centre = { x: area.width / 2, y: area.height / 2 };
const roads = [
  ["ул. Карла Маркса", 459, 127, -38, true],
  ["ул. Володарского", 374, 263, 54, true],
  ["пр. Независимости", 177, 193, -39, true],
  ["ул. Кирова", 526, 235, -38, false],
  ["ул. Комсомольская", 559, 103, 55, false],
];

const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

export default function LocationMap() {
  const panel = useRef(null);
  const activeDrag = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 640, height: 430 });
  const [camera, setCamera] = useState({ level: 0, ...centre });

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
    <figure className="cdp-map" aria-label="Расположение Café de Paris в Минске">
      <div className="cdp-map__viewport" ref={panel}>
        <svg
          className={"cdp-map__map" + (camera.level ? " is-zoomed" : "")}
          viewBox={[x - worldWidth / 2, y - worldHeight / 2, worldWidth, worldHeight].join(" ")}
          preserveAspectRatio="xMidYMid slice" role="img" tabIndex="0"
          aria-label="Иллюстрация по спутниковому снимку центра Минска. Ресторан на улице Карла Маркса, 8, у пересечения с Володарского. Масштаб меняется клавишами плюс и минус. На увеличенной карте работают стрелки. Home возвращает обзор."
          onKeyDown={keyMove} onPointerDown={beginDrag} onPointerMove={moveDrag}
          onLostPointerCapture={() => { activeDrag.current = null; }}
        >
          <image className="cdp-map__aerial" href={path("/map/centre-detail.webp")} x="0" y="0" width={area.width} height={area.height} />
          <polygon points={wing} className="cdp-map__wing" />
          {roads.filter((r) => !compact || r[4] || camera.level).map(([name, lx, ly, angle]) => (
            <g key={name} transform={`translate(${lx} ${ly}) rotate(${angle}) scale(${unit})`}>
              <text className="cdp-map__road">{name}</text>
            </g>
          ))}
          {!compact && [["Михайловский сквер", 251, 364], ["Стадион Динамо", 709, 311]].map(([name, lx, ly]) => (
            <g key={name} transform={`translate(${lx} ${ly}) scale(${unit})`}><text className="cdp-map__landmark">{name}</text></g>
          ))}
          <g transform={`translate(${restaurant.x} ${restaurant.y}) scale(${unit})`}>
            <g className="cdp-map__placard">
              <rect x="-144" y="-57" width="136" height="43" rx="8" fill="#fffaf0" />
              <text className="cdp-map__name" x="-134" y="-38">Café de Paris</text>
              <text className="cdp-map__address" x="-134" y="-22">ул. Карла Маркса, 8</text>
              <path d="M0 -43 C-9 -43 -15 -36 -15 -28 C-15 -18 -6 -11 0 -3 C6 -11 15 -18 15 -28 C15 -36 9 -43 0 -43Z" fill="#b33332" stroke="#fff9ee" strokeWidth="1.8"/>
              <path d="M-5 -34v6m3 -6v6m3 -6v6q0 3 -3 3t-3 -3m3 3v6m7 -15q-3 3 -3 9h3m0 -9v15" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </g>
          </g>
        </svg>
        <div className="cdp-map__north" aria-label="Север вверху"><span>С</span><i /></div>
        <div className="cdp-map__control" role="group" aria-label="Масштаб карты">
          <button type="button" onClick={() => changeZoom(1)} disabled={camera.level === levels.length - 1} aria-label="Приблизить карту">+</button>
          <button type="button" onClick={() => changeZoom(-1)} disabled={camera.level === 0} aria-label="Отдалить карту">−</button>
        </div>
      </div>
      <figcaption className="cdp-map__credits">
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
        <span>По спутниковому снимку Яндекс Карт · положение зала показано приблизительно</span>
      </figcaption>
    </figure>
  );
}
