import { tr } from "../../lib/messages";
import { StoryHeader, VisitInfo, BookingLink } from "../../components/Sections";
import { shots, yandex, google } from "../../lib/site";
export default function Visit({ lang = "ru" }) {
  const en = lang !== "ru";
  return (
    <>
      <StoryHeader
        lang={lang}
        kicker={en ? tr(lang, "Café de Paris · Minsk") : "Café de Paris · Минск"}
        title={en ? tr(lang, "8 Karla Marksa Street") : "Карла Маркса, 8"}
        subtitle={en ? tr(lang, "In the historic centre, a short walk from Ploshcha Lienina metro station.") : "В историческом центре, в пешей доступности от станции метро «Площадь Ленина»."}
        shot={shots.bar}
      >
        <a
          className="btn btn-cream"
          href={yandex}
          data-action="directions_click"
        >
          {en ? tr(lang, "Directions on Yandex") : "Маршрут в Яндексе"}
        </a>
        <a
          className="btn btn-glass"
          href={google}
          data-action="directions_click"
        >
          {en ? tr(lang, "Directions on Google") : "Маршрут в Google"}
        </a>
      </StoryHeader>
      <VisitInfo lang={lang} />
      <section className="mini-book">
        <h2>{en ? tr(lang, "A table for the evening") : "Столик на вечер"}</h2>
        <BookingLink lang={lang} />
      </section>
    </>
  );
}
