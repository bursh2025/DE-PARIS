import { tr } from "../lib/messages";
import { bookingUrl, localPath } from "../lib/locale";
import { path } from "../lib/site";
import Hours from "./Hours";
import Icon from "./Icon";
import Serving from "./Serving";
import Wordmark from "./Wordmark";

const directions = [
  { route: "gift", ru: "Сертификат", en: "Gift certificate" },
  { route: "delivery", ru: "Доставка", en: "Delivery" },
  { route: "catering", ru: "Кейтеринг", en: "Catering" },
  { route: "bankets", ru: "Банкеты", en: "Banquets" },
];

export default function Hero({ lang }) {
  const en = lang !== "ru";
  return (
    <section className="restaurant-cover" aria-labelledby="cover-title">
      <picture className="cover-room">
        <source media="(max-width: 900px)" srcSet={path("/images/bar-sm.webp")} />
        <img src={path("/images/bar.webp")} fetchPriority="high" alt="" />
      </picture>
      <div className="cover-stage">
        <Serving lang={lang} en={en} />
        <div className="cover-copy">
          <p className="cover-year">{en ? tr(lang, "Minsk") : "Минск"} <i/> <span lang={lang === "ru" ? "en" : lang}>{tr(lang, "Est. 2013")}</span></p>
          <h1 id="cover-title" aria-label="Café de Paris">
            <Wordmark />
          </h1>
          <p className="cover-tagline">{en ? tr(lang, "French cuisine in the heart of Minsk") : "Французская кухня в самом сердце Минска"}</p>
          <div className="cover-actions">
            <a className="btn btn-cream" href={bookingUrl(lang)} data-action="booking_click"><Icon name="calendar" />{en ? tr(lang, "Book a table") : "Забронировать стол"}</a>
            <a className="btn btn-line" href={localPath("/menu/", lang)}><Icon name="menu" />{en ? tr(lang, "Menu") : "Меню"}</a>
          </div>
          <div className="cover-info">
            <a href={localPath("/visit/", lang)}><Icon name="pin" />{en ? tr(lang, "8 Karla Marksa St") : "Карла Маркса, 8"}</a>
            <Hours lang={lang} en={en} />
          </div>
        </div>
      </div>
      <nav className="direction-cards" aria-label={en ? tr(lang, "Restaurant services") : "Услуги ресторана"}>
        {directions.map(({ route, ...label }) => (
          <a className={"direction-card direction-" + route} key={route} href={localPath("/" + route + "/", lang)}>
            <picture>
              <source media="(max-width: 640px)" srcSet={path("/images/tilda/" + route + "-sm.webp")} />
              <img src={path("/images/tilda/" + route + ".webp")} alt="" />
            </picture>
            <span className="direction-label">{lang === "ru" ? label.ru : tr(lang, label.en)}
              <Icon name="arrow" />
            </span>
          </a>
        ))}
      </nav>
    </section>
  );
}
