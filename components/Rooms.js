"use client";
import { tr } from "../lib/messages";

import { useRef, useState } from "react";
import { tel } from "../lib/site";
import { useLocale } from "./Locale";
import useRailImages from "./useRailImages";
import { BookingLink } from "./Sections";
import { GalleryDialog } from "./Gallery";
import Photo from "./Photo";
import { PhotoDots } from "./PhotoLoop";
import Icon from "./Icon";
import "./rooms.css";

function photo(file, title, titleEn) {
  return { file, title, titleEn, alt: title, altEn: titleEn };
}

const rooms = [
  {
    id: "hall", ru: "Основной зал", en: "Main room", seated: 80, standing: 140,
    description: "Светлый зал с арочными окнами. Курить можно за барной стойкой.",
    descriptionEn: "A bright dining room with arched windows. Smoking is permitted at the bar.",
    photos: [
      photo("tilda/hall", "Основной зал с арочными окнами", "Main dining room with arched windows"),
      photo("tilda/hall-window", "Столики у окна и зеркала", "Tables by the window and mirror"),
    ],
  },
  {
    id: "columns", ru: "Колонны", en: "Columns", seated: 30,
    description: "Камерная зона основного зала. Курить можно за соседней барной стойкой.",
    descriptionEn: "An intimate part of the main room. Smoking is permitted at the nearby bar.",
    photos: [
      photo("tilda/columns-wide", "Диваны между колоннами у арочных окон", "Banquettes between the columns near the arched windows"),
      photo("tilda/columns", "Банкетная сервировка в зоне «Колонны»", "Banquet tables in the Columns area"),
      photo("tilda/columns-mirror", "Зеркала и светильники на колоннах", "Mirrors and wall lights on the columns"),
    ],
  },
  {
    id: "lounge", ru: "Лаунж", en: "Lounge", seated: 40, standing: 60,
    description: "Отдельный зал с кальянной станцией. Курение разрешено во всём зале.",
    descriptionEn: "A separate room with a hookah station. Smoking is permitted throughout the lounge.",
    photos: [
      photo("tilda/lounge", "Лаунж со столиками вдоль окон", "Lounge tables along the windows"),
      photo("tilda/lounge-window", "Лаунж со стороны окон", "Lounge seen from the windows"),
      photo("tilda/lounge-sofa", "Диваны у зеркальной стены", "Sofas by the mirrored wall"),
      photo("tilda/lounge-shelves", "Стеллажи и дальняя часть лаунжа", "Shelving at the far end of the lounge"),
    ],
  },
  {
    id: "terrace", ru: "Терраса", en: "Terrace",
    description: "Летом столики под маркизами выходят на улицу Карла Маркса.",
    descriptionEn: "In summer, shaded tables overlook Karla Marksa Street.",
    photos: [
      photo("terrace-tables", "Столики под маркизой Café de Paris", "Tables under the Café de Paris awning"),
      photo("terrace-street", "Терраса со стороны улицы Карла Маркса", "Terrace seen from Karla Marksa Street"),
    ],
  },
];

function RoomGallery({ room, lang }) {
  const rail = useRef(null);
  const ready = useRailImages(rail);
  const [active, setActive] = useState(0);
  const [opened, setOpened] = useState(null);
  const en = lang !== "ru";
  const count = room.photos.length;
  function move(next) {
    rail.current.scrollTo({ left: next * rail.current.clientWidth });
  }
  return (
    <div className={"room-gallery room-" + room.id}>
      <div className="room-track" ref={rail} onScroll={event => {
        const el = event.currentTarget;
        setActive(Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth))));
      }}>
        {room.photos.map((shot, i) => (
          <button key={shot.file} type="button" className="photo-card" aria-haspopup="dialog"
            aria-label={en ? tr(lang, "Enlarge ") + tr(lang, shot.titleEn) : "Увеличить фото — " + shot.title}
            onClick={() => setOpened(i)}>
            {ready ? <Photo shot={shot} /> : <noscript><Photo shot={shot} /></noscript>}
          </button>
        ))}
      </div>
      {room.id !== "terrace" && (
        <PhotoDots count={count} active={active} onSelect={move} />
      )}
      {opened !== null && <GalleryDialog items={room.photos} initial={opened} onClose={() => setOpened(null)} />}
    </div>
  );
}

export default function Rooms() {
  const lang = useLocale();
  const en = lang !== "ru";
  const [room, setRoom] = useState(rooms[0]);
  return (
    <section className="section-pad rooms" id="interior" aria-labelledby="rooms-title">
      <h2 id="rooms-title">{en ? tr(lang, "Interiors & spaces") : "Интерьер и залы"}</h2>
      <div className="room-switch" role="group" aria-label={en ? tr(lang, "Choose a space") : "Выбрать зал"}>
        {rooms.map(item => (
          <button key={item.id} type="button" aria-pressed={item === room} onClick={() => setRoom(item)}>
            {en ? tr(lang, item.en) : item.ru}
          </button>
        ))}
      </div>
      <div className="room-layout">
        <RoomGallery key={room.id} room={room} lang={lang} />
        <div className="room-info">
          <div aria-live="polite" aria-atomic="true">
            {room.seated && <dl>
              <div><dt>{en ? tr(lang, "Banquet") : "Банкет"}</dt><dd>{en ? tr(lang, "Up to ") : "До "}{room.seated}{en ? tr(lang, " guests") : " гостей"}</dd></div>
              {room.standing && <div><dt>{en ? tr(lang, "Reception") : "Фуршет"}</dt><dd>{en ? tr(lang, "Up to ") : "До "}{room.standing}{en ? tr(lang, " guests") : " гостей"}</dd></div>}
            </dl>}
            <p>{en ? tr(lang, room.descriptionEn) : room.description}</p>
            {room.id === "terrace" && <a className="room-call" href={tel} data-action="phone_click">
              {en ? tr(lang, "Call about capacity and smoking rules") : "Уточнить вместимость и правила курения"}
            </a>}
          </div>
          <BookingLink lang={lang}><Icon name="calendar" />{en ? tr(lang, "Book a table") : "Забронировать стол"}</BookingLink>
        </div>
      </div>
    </section>
  );
}
