import PhotoStage from "./PhotoStage";
import LocationMap from "./LocationMap";
import { google, path, phone, shots, tel, yandex } from "../lib/site";
import { bookingUrl, localPath } from "../lib/locale";
import { localizePhoto } from "../lib/photo-language";
import "./entrance-view.css";

const entrancePanorama = "https://yandex.by/maps/org/cafe_de_paris/1321672131/panorama/";
export function Intro({ eyebrow, title, children, link, url, lang = "ru" }) {
  return (
    <div className="section-lead">
      <div>
        {eyebrow && <p className="kicker">{eyebrow}</p>}
        <h2>{title}</h2>
        {children && <p className="lead-text">{children}</p>}
      </div>
      {link && (
        <a className="btn btn-line" href={localPath(url, lang)}>
          {link}
        </a>
      )}
    </div>
  );
}
export function VisitInfo({ lang = "ru" }) {
  const en = lang === "en";
  return (
    <section className="visit-block mapped" id="visit">
      <div className="visit-map">
        <LocationMap lang={lang} />
      </div>
      <div className="visit-copy">
        <p className="kicker">{en ? "In the historic centre" : "В историческом центре"}</p>
        <h2>{en ? "Getting here" : "Как добраться"}</h2>
        <p className="street">{en ? "8 Karla Marksa Street, Minsk" : "Минск, ул. Карла Маркса, 8"}</p>
        <p>{en ? "About 530 m from Ploshchad Lenina metro station" : "Около 530 м от метро «Площадь Ленина»"}</p>
        <div className="map-links">
          <a
            className="btn btn-line"
            href={yandex}
            data-action="directions_click"
          >
            {en ? "Yandex Maps" : "Яндекс Карты"}
          </a>
          <a
            className="btn btn-line"
            href={google}
            data-action="directions_click"
          >
            {en ? "Google Maps" : "Google Карты"}
          </a>
        </div>
        <figure className="entrance-view">
          <a className="entrance-view-link" href={entrancePanorama}
            target="_blank" rel="noopener noreferrer" data-action="panorama_click">
            <img src={path("/images/entrance.webp")} width="1000" height="698"
              alt={en ? "Glass doors beneath a black awning bearing the Café de Paris sign" : "Стеклянные двери под чёрным козырьком с вывеской Café de Paris"}
              loading="lazy" decoding="async" />
            <span>{en ? "View the entrance in street view" : "Открыть панораму входа"}</span>
          </a>
          <figcaption>{en ? "Street view · Yandex Maps" : "Панорама · Яндекс Карты"}{" "}<span aria-hidden="true">·</span>{" "}
            <a href="https://pragmatika.media/manezh-markizy-pod-pokrovom-spasitelnoj-teni/">{en ? "Photo · PRAGMATIKA.MEDIA" : "Фото · PRAGMATIKA.MEDIA"}</a>
          </figcaption>
        </figure>
      </div>
      <div className="visit-hours">
        <h3>{en ? "Opening hours" : "Часы работы"}</h3>
        <dl>
          <div>
            <dt>{en ? "Mon – Fri" : "Пн – Пт"}</dt>
            <dd>12:00 – 00:00</dd>
          </div>
          <div>
            <dt>{en ? "Sat – Sun" : "Сб – Вс"}</dt>
            <dd>10:00 – 00:00</dd>
          </div>
        </dl>
        <h3>{en ? "Reservations" : "Бронирование"}</h3>
        <div className="visit-book">
          <a className="btn btn-line" href={bookingUrl(lang)} data-action="booking_click">
            {en ? "Book online" : "Забронировать онлайн"}
          </a>
          <a href={tel} data-action="phone_click">{phone}</a>
        </div>
      </div>
    </section>
  );
}
export function StoryHeader({ kicker, title, subtitle, shot, children, lang = "ru" }) {
  const companionShots = {
    escargots: [shots.octopus, shots.ravioli, shots.cremeBrulee],
    brunch: [shots.salon, shots.bar],
    occasion: [shots.champagne, shots.salon],
    couple: [shots.occasion, shots.champagne],
    bar: [shots.salon, shots.occasion],
  };
  return (
    <section className="story-head">
      <div className="story-content">
        <p className="kicker light">{kicker}</p>
        <h1>{title}</h1>
        <p className="story-sub">{subtitle}</p>
        {children && <div className="actions">{children}</div>}
      </div>
      <PhotoStage items={[shot, ...(companionShots[shot.file] || [])].map((item) => localizePhoto(item, lang))} />
    </section>
  );
}
export function BookingLink({ children, lang = "ru" }) {
  return (
    <a className="btn btn-cream" href={bookingUrl(lang)} data-action="booking_click">
      {children ?? (lang === "en" ? "Book a table" : "Забронировать стол")}
    </a>
  );
}
export const selection = [
  { ...shots.escargots, note: "Французская классика", noteEn: "French classics" },
  { ...shots.octopus, note: "Морепродукты", noteEn: "Seafood" },
  { ...shots.steak, note: "Мясо", noteEn: "Meat" },
  { ...shots.oysters, note: "Морепродукты", noteEn: "Seafood" },
  { ...shots.ravioli, note: "Паста", noteEn: "Pasta" },
  { ...shots.ribeye, note: "Горячие блюда", noteEn: "Main courses" },
  { ...shots.risotto, note: "Ризотто", noteEn: "Risotto" },
  { ...shots.cremeBrulee, note: "Десерты", noteEn: "Desserts" },
  { ...shots.brunch, note: "Бранчи по выходным", noteEn: "Weekend brunch" },
  { ...shots.champagne, note: "Винная карта", noteEn: "Wine list" },
];

export function selectionFor(lang = "ru") {
  return selection.map((item) => localizePhoto(item, lang));
}
