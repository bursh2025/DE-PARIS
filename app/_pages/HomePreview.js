import "@fontsource/prata/latin-400.css";
import "@fontsource/prata/cyrillic-400.css";
import "@fontsource/forum/latin-400.css";
import "@fontsource/forum/cyrillic-400.css";
import "@fontsource-variable/manrope";
import Hero from "../../components/Hero";
import Icon from "../../components/Icon";
import Photo from "../../components/Photo";
import { peopleAlbums } from "../../components/People";
import { interiors } from "../../lib/interiors";
import { phone, shots, tel, yandex } from "../../lib/site";
import { localPath, bookingUrl } from "../../lib/locale";
import { getMenu } from "../../lib/menu-language";
import LocationMap from "../../components/LocationMap";
import { AlbumShelf, CoursePicker, DayPanels, PreviewMotion } from "./PreviewInteractions";
import "./home-preview.css";

function menuSelection(lang, story) {
  const en = lang === "en";
  const menu = getMenu(lang);
  const items = [
    ["Бургундские улитки", "escargots", en ? "Burgundy escargots" : "Бургундские улитки",
      en ? "Garlic, parsley and butter" : "Чеснок, петрушка и сливочное масло"],
    story
      ? ["Ризотто с белыми грибами и трюфельным маслом", "risotto", en ? "Porcini risotto" : "Ризотто с белыми грибами"]
      : ["Осьминог во фритюре с сицилийским соусом", "octopus", en ? "Crispy octopus" : "Осьминог во фритюре",
        en ? "With Sicilian sauce" : "С сицилийским соусом"],
    ["Крем-брюле", "creme-brulee", en ? "Crème brûlée" : "Крем-брюле",
      en ? "Chilled custard under crisp caramel" : "Нежный крем под хрустящей карамелью"],
  ];
  return items.map(([key, file, title, note]) => {
    const dish = menu.find(d => d.nameKey === key);
    return {
      file, title, note,
      price: dish.price + " BYN",
      portion: dish.portion || dish.grams + (en ? " g" : " г"),
      href: localPath("/menu/", lang) + "?dish=" + encodeURIComponent(dish.name) + "#carte",
    };
  });
}

function MenuLink({ lang }) {
  return <a className="ed-link" href={localPath("/menu/", lang) + "#carte"}>
    {lang === "en" ? "View full menu" : "Открыть всё меню"} <Icon name="arrow" />
  </a>;
}

function MenuSpread({ lang, story }) {
  const en = lang === "en";
  const dishes = menuSelection(lang, story);
  const average = en ? "Average bill · BYN 90–110" : "Средний чек · 90–110 BYN";
  if (!story) {
    return <section className="ed-spread ed-pad" aria-labelledby="dishes-heading">
      <div className="ed-heading" data-move="type">
        <p className="ed-caption" lang="fr">À la carte</p>
        <h2 id="dishes-heading">{en ? "A taste of Paris" : "Вкус Парижа"}</h2>
      </div>
      <CoursePicker dishes={dishes} en={en} />
      <div className="ed-menu-base" data-move="type"><MenuLink lang={lang} /><small>{average}</small></div>
    </section>;
  }
  return <section className="ed-triptych ed-pad" aria-labelledby="dishes-heading">
    <div className="ed-center" data-move="type">
      <p className="ed-caption" lang="fr">À la carte</p>
      <h2 id="dishes-heading">{en ? "From the kitchen" : "Почерк кухни"}</h2>
    </div>
    <div className="ed-arches">
      {dishes.map(({ file, title, price, portion, href }) => (
        <a key={file} href={href} data-move="arch">
          <div className="ed-arch"><Photo shot={{ file, title, alt: title }} /></div>
          <h3>{title} <Icon name="arrow" /></h3>
          <p>{portion} <span>·</span> {price}</p>
        </a>
      ))}
    </div>
    <div className="ed-menu-base" data-move="type"><MenuLink lang={lang} /><small>{average}</small></div>
  </section>;
}

function Occasions({ lang }) {
  const en = lang === "en";
  return <section className="ed-pair" aria-label={en ? "Brunch and dinner" : "Бранч и ужин"}>
    {[
      [shots.brunch, "/brunch/", en ? "Weekends · 10:00–16:00" : "Сб и Вс · 10:00–16:00", en ? "Weekend brunch" : "Поздний бранч", en ? "Brunch menu" : "Меню бранча"],
      [shots.occasion, "/rendez-vous/", en ? "A special occasion" : "Особый повод", en ? "Dinner for two" : "Ужин вдвоём", en ? "Plan your evening" : "Выбрать вечер"],
    ].map(([shot, url, label, title, action]) =>
      <a key={shot.file} href={localPath(url, lang)} data-move="curtain">
        <Photo shot={shot} decorative />
        <div><p className="ed-caption">{label}</p>
        <h2>{title}</h2>
        <span className="ed-link">{action}<Icon name="arrow" /></span></div>
      </a>
    )}
  </section>;
}

function Albums({ lang }) {
  const en = lang === "en";
  const [team, guests] = peopleAlbums(lang);
  const albums = [
    { name: en ? "Interiors" : "Интерьер", items: [shots.salon, ...interiors, shots.bar, shots.occasion] },
    { name: en ? "Team" : "Команда", items: team, cover: 1 },
    { name: en ? "Guests" : "Гости", items: guests, cover: 7 },
  ];
  return <section className="ed-albums ed-pad" id="interior">
    <div data-move="type">
      <p className="ed-caption" lang="fr">La galerie</p>
      <h2>{en ? "Inside Café de Paris" : "Жизнь ресторана"}</h2>
    </div>
    <AlbumShelf albums={albums} />
  </section>;
}

function Visit({ lang, story }) {
  const en = lang === "en";
  return <section className="ed-visit ed-pad" id="visit">
    <div className="ed-invite" data-move="type">
      <p className="ed-caption">{en ? "Minsk · Reservations" : "Минск · Бронирование"}</p>
      <h2>{en ? "8 Karla Marksa" : "Карла Маркса, 8"}</h2>
      <div className="ed-hours">
        <span>{en ? "Mon–Fri" : "Пн–Пт"} &nbsp;12:00–00:00</span>
        <span>{en ? "Sat–Sun" : "Сб–Вс"} &nbsp;10:00–00:00</span>
      </div>
      <div className="ed-contact">
        <a className="btn btn-cream" href={bookingUrl(lang)} data-action="booking_click">
          <Icon name="calendar" />{en ? "Book a table" : "Забронировать стол"}
        </a>
        <a href={tel} data-action="phone_click">{phone}</a>
      </div>
      <a className="ed-link" href={story ? localPath("/visit/", lang) : yandex} data-action="directions_click">
        {story ? (en ? "Find us" : "Как добраться") : (en ? "Get directions" : "Проложить маршрут")} <Icon name="arrow" />
      </a>
    </div>
    {!story && <div className="ed-map" data-move="curtain"><LocationMap lang={lang} /></div>}
  </section>;
}

export default function HomePreview({ lang, variant }) {
  const story = variant === "home-b";
  return (
    <>
      <Hero lang={lang} />
      <div className={"edition " + variant}>
        <PreviewMotion />
        {story && <DayPanels lang={lang} />}
        <MenuSpread lang={lang} story={story} />
        {!story && <Occasions lang={lang} />}
        <Albums lang={lang} />
        <Visit lang={lang} story={story} />
      </div>
    </>
  );
}
