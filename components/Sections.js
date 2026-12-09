import PhotoStage from "./PhotoStage";
import LocationMap from "./LocationMap";
import { book, google, path, phone, shots, tel, yandex } from "../lib/site";
import "./entrance-view.css";

const entrancePanorama = "https://yandex.by/maps/org/cafe_de_paris/1321672131/panorama/";
export function Intro({ eyebrow, title, children, link, url }) {
  return (
    <div className="section-lead">
      <div>
        {eyebrow && <p className="kicker">{eyebrow}</p>}
        <h2>{title}</h2>
        {children && <p className="lead-text">{children}</p>}
      </div>
      {link && (
        <a className="btn btn-line" href={path(url)}>
          {link}
        </a>
      )}
    </div>
  );
}
export function VisitInfo() {
  return (
    <section className="visit-block mapped" id="visit">
      <div className="visit-map">
        <LocationMap />
      </div>
      <div className="visit-copy">
        <p className="kicker">В историческом центре</p>
        <h2>Как добраться</h2>
        <p className="street">Минск, ул. Карла Маркса, 8</p>
        <p>Около 530 м от метро «Площадь Ленина»</p>
        <div className="map-links">
          <a
            className="btn btn-line"
            href={yandex}
            data-action="directions_click"
          >
            Яндекс Карты
          </a>
          <a
            className="btn btn-line"
            href={google}
            data-action="directions_click"
          >
            Google Карты
          </a>
        </div>
        <figure className="entrance-view">
          <a className="entrance-view-link" href={entrancePanorama}
            target="_blank" rel="noopener noreferrer" data-action="panorama_click">
            <img src={path("/images/entrance.webp")} width="1000" height="698"
              alt="Стеклянные двери под чёрным козырьком с вывеской Café de Paris"
              loading="lazy" decoding="async" />
            <span>Открыть панораму входа</span>
          </a>
          <figcaption>Панорама · Яндекс Карты <span aria-hidden="true">·</span>{" "}
            <a href="https://pragmatika.media/manezh-markizy-pod-pokrovom-spasitelnoj-teni/">Фото · PRAGMATIKA.MEDIA</a>
          </figcaption>
        </figure>
      </div>
      <div className="visit-hours">
        <h3>Часы работы</h3>
        <dl>
          <div>
            <dt>Пн – Пт</dt>
            <dd>12:00 – 00:00</dd>
          </div>
          <div>
            <dt>Сб – Вс</dt>
            <dd>10:00 – 00:00</dd>
          </div>
        </dl>
        <h3>Бронирование</h3>
        <div className="visit-book">
          <a className="btn btn-line" href={book} data-action="booking_click">
            Забронировать онлайн
          </a>
          <a href={tel} data-action="phone_click">{phone}</a>
        </div>
      </div>
    </section>
  );
}
export function StoryHeader({ kicker, title, subtitle, shot, children }) {
  const companionShots = {
    escargots: [shots.octopus, shots.steak],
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
      <PhotoStage items={[shot, ...(companionShots[shot.file] || [])]} />
    </section>
  );
}
export function BookingLink({ children = "Забронировать стол" }) {
  return (
    <a className="btn btn-cream" href={book} data-action="booking_click">
      {children}
    </a>
  );
}
export const selection = [
  { ...shots.escargots, note: "Французская классика" },
  { ...shots.octopus, note: "Морепродукты" },
  { ...shots.steak, note: "Мясо" },
  { ...shots.oysters, note: "Морепродукты" },
  { ...shots.ravioli, note: "Паста" },
  { ...shots.ribeye, note: "Горячие блюда" },
  { ...shots.risotto, note: "Ризотто" },
  { ...shots.cremeBrulee, note: "Десерты" },
  { ...shots.brunch, note: "Бранчи по выходным" },
  { ...shots.champagne, note: "Винная карта" },
];
