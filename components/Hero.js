import { bookingUrl, localPath } from "../lib/locale";
import { path } from "../lib/site";
import Hours from "./Hours";
import Icon from "./Icon";
import Serving from "./Serving";

const directions = [
  { route: "gift", ru: "Сертификат", en: "Gift certificate" },
  { route: "delivery", ru: "Доставка", en: "Delivery" },
  { route: "catering", ru: "Кейтеринг", en: "Catering" },
  { route: "bankets", ru: "Банкеты", en: "Banquets" },
];

export default function Hero({ lang }) {
  const en = lang === "en";
  return (
    <section className="restaurant-cover" aria-labelledby="cover-title">
      <picture className="cover-room">
        <source media="(max-width: 900px)" srcSet={path("/images/bar-sm.webp")} />
        <img src={path("/images/bar.webp")} alt="" />
      </picture>
      <div className="cover-stage">
        <Serving en={en} />
        <div className="cover-copy">
          <p className="cover-year">{en ? "Minsk" : "Минск"} <i/> <span lang="en">Est. 2013</span></p>
          <h1 id="cover-title" aria-label="Café de Paris">
            <span>Café</span>{" "}<em>de</em>{" "}<span>Paris</span>
          </h1>
          <p className="cover-tagline">{en ? "French cuisine in the heart of Minsk" : "Французская кухня в самом сердце Минска"}</p>
          <div className="cover-actions">
            <a className="btn btn-cream" href={bookingUrl(lang)} data-action="booking_click"><Icon name="calendar" />{en ? "Book a table" : "Забронировать стол"}</a>
            <a className="btn btn-line" href={localPath("/menu/", lang)}><Icon name="menu" />{en ? "Menu" : "Меню"}</a>
          </div>
          <div className="cover-info">
            <a href={localPath("/visit/", lang)}><Icon name="pin" />{en ? "8 Karla Marksa St" : "Карла Маркса, 8"}</a>
            <Hours en={en} />
          </div>
        </div>
      </div>
      <nav className="direction-cards" aria-label={en ? "Restaurant services" : "Услуги ресторана"}>
        {directions.map(({ route, ...label }) => (
          <a className={"direction-card direction-" + route} key={route} href={localPath("/" + route + "/", lang)}>
            <picture>
              <source media="(max-width: 640px)" srcSet={path("/images/tilda/" + route + "-sm.webp")} />
              <img src={path("/images/tilda/" + route + ".webp")} alt="" />
            </picture>
            <span className="direction-label">{label[lang]}
              <Icon name="arrow" />
            </span>
          </a>
        ))}
      </nav>
    </section>
  );
}
