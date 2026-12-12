import FrenchSpecials from "../../components/FrenchSpecials";
import { interiors } from "../../lib/interiors";
import MenuPhotoStrip from "../../components/MenuPhotoStrip";
import MenuRibbon from "../../components/MenuRibbon";
import Hero from "../../components/Hero";
import Ruble from "../../components/Ruble";
import { Team, Guests } from "../../components/People";
import Photo from "../../components/Photo";
import { PhotoRail } from "../../components/Gallery";
import { Intro, selectionFor, VisitInfo } from "../../components/Sections";
import { shots } from "../../lib/site";
import { localPath } from "../../lib/locale";
import menu from "../../data/menu.json";

export default function Home({ lang = "ru" }) {
  const en = lang === "en";
  const steak = menu.find(
    (item) => item.name.startsWith("Фланк-стейк") && item.category === "Мясо",
  );
  const dessert = menu.find((item) => item.name === "Крем-брюле");
  return (
    <>
      <Hero lang={lang} />
      <div className="facts">
        <div>
          <small>{en ? "Address" : "Адрес"}</small>
          <a href={localPath("/visit/", lang)}>
            {en ? "8 Karla Marksa Street" : "Карла Маркса, 8"} <em>{en ? "Minsk" : "Минск"}</em>
          </a>
        </div>
        <div>
          <small>{en ? "Open until midnight" : "Ежедневно до полуночи"}</small>
          <span className="daily-hours">
            <span>{en ? "Mon–Fri" : "Пн–Пт"} 12:00–00:00</span>
            <span>{en ? "Sat–Sun" : "Сб–Вс"} 10:00–00:00</span>
          </span>
        </div>
        <div>
          <small>{en ? "Average bill" : "Средний счёт"}</small>
          <a
            href="https://yandex.by/maps/org/cafe_de_paris/1321672131/"
            aria-label={en ? "Average bill on Yandex Maps: 90–110 BYN" : "Средний счёт по Яндекс Картам — от 90 до 110 BYN"}
          >
            90–110 
            <Ruble />
          </a>
        </div>
      </div>
      <section className="section-pad cuisine">
        <Intro
          lang={lang}
          eyebrow="À la carte"
          title={en ? "From the kitchen" : "Почерк кухни"}
          link={en ? "Full menu" : "Всё меню"}
          url="/menu/"
        >
          {steak && dessert ? (
            <>
              {en ? "Flank steak with green peppercorn sauce" : "Фланк-стейк с соусом из зелёного перца"} — {steak.price} <Ruble />,
              {" "}{en ? "crème brûlée" : "крем-брюле"} — {dessert.price} <Ruble />
            </>
          ) : null}
        </Intro>
        <PhotoRail items={selectionFor(lang)} label={en ? "Food and drinks" : "Блюда и напитки ресторана"} />
      </section>
      <MenuPhotoStrip />
      <MenuRibbon />
      <section className="occasion-pair" aria-label={en ? "Brunch and dinner for two" : "Бранчи и ужины для двоих"}>
        <a href={localPath("/brunch/", lang)} className="moment">
          <Photo shot={shots.brunch} />
          <div className="moment-copy">
            <p className="kicker light">{en ? "Saturday and Sunday" : "Суббота и воскресенье"} · 10:00–16:00</p>
            <h2>{en ? "Weekend brunch" : "Поздний бранч"}</h2>
            <span className="moment-cta">{en ? "Browse brunch" : "Посмотреть бранчи"}</span>
          </div>
        </a>
        <a href={localPath("/rendez-vous/", lang)} className="moment">
          <Photo shot={shots.occasion} />
          <div className="moment-copy">
            <p className="kicker light">{en ? "Dinner for two" : "Ужин на двоих"}</p>
            <h2>{en ? "An evening to say yes" : "Вечер для «да»"}</h2>
            <span className="moment-cta">{en ? "Plan your evening" : "Спланировать вечер"}</span>
          </div>
        </a>
      </section>
      <FrenchSpecials octopus={menu.find(item => item.name === "Осьминог с муссом Грана Падано и пюре из батата")} escargots={menu.find(item => item.name === "Бургундские улитки")} />
      <section className="section-pad interior-gallery" id="interior">
        <Intro lang={lang} title={en ? "The interior" : "Интерьер"} />
        <PhotoRail captions={false} items={interiors} label={en ? "Inside Café de Paris" : "Интерьер Café de Paris"} />
      </section>
      <Team lang={lang} />
      <Guests lang={lang} />
      <VisitInfo lang={lang} />
    </>
  );
}
