import FrenchSpecials from "../components/FrenchSpecials";
import { interiors } from "../lib/interiors";
import MenuPhotoStrip from "../components/MenuPhotoStrip";
import MenuRibbon from "../components/MenuRibbon";
import Hero from "../components/Hero";
import Ruble from "../components/Ruble";
import { Team, Guests } from "../components/People";
import Photo from "../components/Photo";
import { PhotoRail } from "../components/Gallery";
import { Intro, selection, VisitInfo } from "../components/Sections";
import { path, shots } from "../lib/site";
import { pageMeta } from "../lib/metadata";
import menu from "../data/menu.json";
export const metadata = pageMeta(
  "Café de Paris — французский ресторан в Минске",
  "Меню, бранчи по выходным и столик для двоих на Карла Маркса, 8. Смотрите блюда и бронируйте стол онлайн.",
  "/",
);
export default function Home() {
  const steak = menu.find(
    (item) => item.name.includes("Café de Paris") && item.category === "Мясо",
  );
  const dessert = menu.find((item) => item.name === "Крем-брюле");
  return (
    <>
      <Hero />
      <div className="facts">
        <div>
          <small>Адрес</small>
          <a href={path("/visit/")}>
            Карла Маркса, 8 <em>Минск</em>
          </a>
        </div>
        <div>
          <small>Ежедневно до полуночи</small>
          <span className="daily-hours">
            <span>Пн–Пт 12:00–00:00</span>
            <span>Сб–Вс 10:00–00:00</span>
          </span>
        </div>
        <div>
          <small>Средний счёт</small>
          <a
            href="https://yandex.by/maps/org/cafe_de_paris/1321672131/"
            aria-label="Средний счёт по Яндекс Картам — от 90 до 110 BYN"
          >
            90–110 
            <Ruble />
          </a>
        </div>
      </div>
      <section className="section-pad cuisine">
        <Intro
          eyebrow="À la carte"
          title="Почерк кухни"
          link="Всё меню"
          url="/menu/"
        >
          {steak && dessert ? (
            <>
              Фирменный стейк Café de Paris — {steak.price} <Ruble />,
              крем-брюле — {dessert.price} <Ruble />
            </>
          ) : null}
        </Intro>
        <PhotoRail items={selection} label="Блюда и напитки ресторана" />
      </section>
      <MenuPhotoStrip />
      <MenuRibbon dishes={["Закуски","Паста","Салаты","Мясо","Десерты","Ризотто","Супы"].map(category => menu.find(item => item.category === category).name)} />
      <section className="occasion-pair" aria-label="Бранчи и ужины для двоих">
        <a href={path("/brunch/")} className="moment">
          <Photo shot={shots.brunch} />
          <div className="moment-copy">
            <p className="kicker light">Суббота и воскресенье · 10:00–16:00</p>
            <h2>Поздний бранч</h2>
            <span className="moment-cta">Посмотреть бранчи</span>
          </div>
        </a>
        <a href={path("/rendez-vous/")} className="moment">
          <Photo shot={shots.occasion} />
          <div className="moment-copy">
            <p className="kicker light">Ужин на двоих</p>
            <h2>Вечер для «да»</h2>
            <span className="moment-cta">Спланировать вечер</span>
          </div>
        </a>
      </section>
      <FrenchSpecials escargots={menu.find(item => item.name === "Бургундские улитки")} />
      <section className="section-pad interior-gallery" id="interior">
        <Intro title="Интерьер" />
        <PhotoRail captions={false} items={interiors} label="Интерьер Café de Paris" />
      </section>
      <Team />
      <Guests />
      <VisitInfo />
    </>
  );
}
