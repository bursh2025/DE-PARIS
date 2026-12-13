"use client";
import { tr } from "../../lib/messages";

import { useEffect, useRef, useState } from "react";
import { bookingUrl, localPath } from "../../lib/locale";
import { path, shots } from "../../lib/site";
import { interiors } from "../../lib/interiors";
import Icon from "../../components/Icon";
import Photo from "../../components/Photo";
import { GalleryDialog } from "../../components/Gallery";

export function PreviewMotion() {
  const marker = useRef(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches || !("IntersectionObserver" in window)) return;
    const targets = marker.current.parentElement.querySelectorAll("[data-move]");
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        target.classList.remove("ed-waiting");
        target.classList.add("ed-in");
      }
    }, { rootMargin: "0px 0px -5%" });
    targets.forEach(target => {
      if (target.getBoundingClientRect().top >= window.innerHeight) target.classList.add("ed-waiting");
      observer.observe(target);
    });
    function clear() {
      observer.disconnect();
      targets.forEach(el => el.classList.remove("ed-waiting", "ed-in"));
    }
    reduce.addEventListener("change", clear);
    return () => { reduce.removeEventListener("change", clear); clear(); };
  }, []);
  return <span hidden ref={marker} />;
}

export function CoursePicker({ dishes, lang, en }) {
  const [active, setActive] = useState(0);
  const dish = dishes[active];
  return <>
    <div className="ed-dish" data-move="plate">
      <span className="ed-orbit" aria-hidden="true" />
      <a href={dish.href} className="ed-cut" key={dish.file}>
        <img src={path(dish.file === "octopus" ? "/images/octopus-batata.webp" : "/images/cut-" + dish.file + ".webp")} alt={dish.title}
          width="900" height="700" loading="lazy" decoding="async" />
      </a>
    </div>
    <div className="ed-choices" role="group" aria-label={en ? tr(lang, "Select a dish to preview") : "Выбрать блюдо для просмотра"}>
      {dishes.map(({ file, title, note, portion, price }, i) => (
        <button key={file} type="button" aria-pressed={i === active} data-move="line"
          onClick={() => setActive(i)}>
          <span className="ed-index">0{i + 1}</span>
          <span>{title}<small>{note} · {portion}</small></span>
          <span className="ed-price">{price}</span>
        </button>
      ))}
    </div>
  </>;
}

export function DayPanels({ lang }) {
  const [current, setCurrent] = useState(1);
  const en = lang !== "ru";
  const panels = [
    { time: en ? tr(lang, "Morning") : "Утро", shot: shots.brunch,
      title: en ? tr(lang, "Weekend brunch") : "Поздний бранч",
      hint: en ? tr(lang, "Saturday and Sunday, 10:00–16:00") : "По субботам и воскресеньям, 10:00–16:00",
      url: localPath("/brunch/", lang), action: en ? tr(lang, "Brunch menu") : "Меню бранча" },
    { time: en ? tr(lang, "Afternoon") : "День", shot: interiors[0],
      title: en ? tr(lang, "A table by the window") : "Столик у окна",
      hint: en ? tr(lang, "We open at noon on weekdays and at 10:00 on weekends.") : "В будни открываемся в 12:00, в выходные — в 10:00.",
      url: bookingUrl(lang), action: en ? tr(lang, "Book a table") : "Забронировать стол" },
    { time: en ? tr(lang, "Evening") : "Вечер", shot: shots.occasion,
      title: en ? tr(lang, "Dinner for two") : "Ужин вдвоём",
      hint: en ? tr(lang, "A quiet table and a candlelit dinner.") : "Тихий столик, бокал игристого и ужин при свечах.",
      url: localPath("/rendez-vous/", lang), action: en ? tr(lang, "Plan your evening") : "Спланировать вечер" },
  ];
  return <section className="ed-day ed-pad" aria-labelledby="day-heading">
    <div className="ed-heading" data-move="type">
      <p className="ed-caption" lang="fr">{tr(lang, "Du matin au soir")}</p>
      <h2 id="day-heading">{en ? tr(lang, "A day at Café de Paris") : "День в Café de Paris"}</h2>
    </div>
    <div className="ed-scenes" data-move="curtain">
      {panels.map(({ time, shot, title, hint, url, action }, i) => (
        <article className="ed-scene" data-open={i === current} key={time}>
          <Photo shot={shot} decorative />
          <button type="button" aria-controls={"scene-" + i} aria-expanded={current === i}
            aria-disabled={current === i} onClick={() => setCurrent(i)}>
            <span>0{i + 1}</span> {time} <i aria-hidden="true" />
          </button>
          <div className="ed-scene-copy" id={"scene-" + i} hidden={i !== current}>
            <h3>{title}</h3>
            <p>{hint}</p>
            <a className="ed-link" href={url} data-action={i === 1 ? "booking_click" : undefined}>
              {action} <Icon name="arrow" />
            </a>
          </div>
        </article>
      ))}
    </div>
  </section>;
}

export function AlbumShelf({ albums }) {
  const [active, setActive] = useState(null);
  return (
    <div className="ed-shelf">
      {albums.map(({ name, items, cover = 0 }) =>
        <button aria-haspopup="dialog" key={name} onClick={() => setActive(items)} data-move="curtain" aria-haspopup="dialog">
          <Photo shot={items[cover]} decorative />
          <span className="ed-album-title">{name} <sup>{String(items.length).padStart(2, "0")}</sup><Icon name="arrow" /></span>
        </button>
      )}
      {active && <GalleryDialog items={active} initial={0} onClose={() => setActive(null)} />}
    </div>
  );
}
