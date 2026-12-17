import { tr } from "../../lib/messages";
import FrenchSpecials from "../../components/FrenchSpecials";
import Rooms from "../../components/Rooms";
import MenuPhotoStrip from "../../components/MenuPhotoStrip";
import MenuRibbon from "../../components/MenuRibbon";
import Hero from "../../components/Hero";
import Ruble from "../../components/Ruble";
import { Team, Guests } from "../../components/People";
import Photo from "../../components/Photo";
import { PhotoRail } from "../../components/Gallery";
import CuisineVideo from "../../components/CuisineVideo";
import { selectionFor, VisitInfo } from "../../components/Sections";
import { shots } from "../../lib/site";
import { localPath } from "../../lib/locale";
import menu from "../../data/menu.json";
import { HomeJournal } from "../../components/Journal";

export default function Home({ lang = "ru" }) {
  const en = lang !== "ru";
  return (
    <>
      <Hero lang={lang} />
      <div className="facts">
        <div>
          <small>{en ? tr(lang, "Address") : "Адрес"}</small>
          <a href={localPath("/visit/", lang)}>
            {en ? tr(lang, "8 Karla Marksa Street") : "Карла Маркса, 8"} <em>{en ? tr(lang, "Minsk") : "Минск"}</em>
          </a>
        </div>
        <div>
          <small>{en ? tr(lang, "Open until midnight") : "Ежедневно до полуночи"}</small>
          <span className="daily-hours">
            <span>{en ? tr(lang, "Mon–Fri") : "Пн–Пт"} 12:00–00:00</span>
            <span>{en ? tr(lang, "Sat–Sun") : "Сб–Вс"} 10:00–00:00</span>
          </span>
        </div>
        <div>
          <small>{en ? tr(lang, "Average bill") : "Средний счёт"}</small>
          <a
            href="https://yandex.by/maps/org/cafe_de_paris/1321672131/"
            title={en ? tr(lang, "Average bill on Yandex Maps: 90–110 BYN") : "Средний счёт по Яндекс Картам — от 90 до 110 BYN"}
          >
            90–110 
            <Ruble />
          </a>
        </div>
      </div>
      <section className="cuisine" id="cuisine" aria-labelledby="cuisine-title">
        <CuisineVideo lang={lang} />
        <div className="section-pad">
          <PhotoRail items={selectionFor(lang)} label={en ? tr(lang, "Food and drinks") : "Блюда и напитки ресторана"} />
        </div>
      </section>
      <MenuPhotoStrip />
      <MenuRibbon />
      <section className="occasion-pair" aria-label={en ? tr(lang, "Brunch and dinner for two") : "Бранчи и ужины для двоих"}>
        <a href={localPath("/brunch/", lang)} className="moment">
          <Photo shot={shots.brunch} />
          <div className="moment-copy">
            <p className="kicker light">{en ? tr(lang, "Saturday and Sunday") : "Суббота и воскресенье"} · 10:00–16:00</p>
            <h2>{en ? tr(lang, "Weekend brunch") : "Поздний бранч"}</h2>
            <span className="moment-cta">{en ? tr(lang, "Browse brunch") : "Посмотреть бранчи"}</span>
          </div>
        </a>
        <a href={localPath("/rendez-vous/", lang)} className="moment">
          <Photo shot={shots.occasion} />
          <div className="moment-copy">
            <p className="kicker light">{en ? tr(lang, "Dinner for two") : "Ужин на двоих"}</p>
            <h2>{en ? tr(lang, "An evening to say yes") : "Вечер для «да»"}</h2>
            <span className="moment-cta">{en ? tr(lang, "Plan your evening") : "Спланировать вечер"}</span>
          </div>
        </a>
      </section>
      <FrenchSpecials
        octopus={menu.find(item => item.name === "Осьминог с муссом Грана Падано и пюре из батата")}
        escargots={menu.find(item => item.name === "Бургундские улитки")}
        oysters={menu.filter(item => item.name.startsWith("Устрица "))}
      />
      <Rooms />
      <Team lang={lang} />
      <Guests lang={lang} />
      {!en && <HomeJournal />}
      <VisitInfo lang={lang} />
    </>
  );
}
