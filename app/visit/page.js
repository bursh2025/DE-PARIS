import { StoryHeader, VisitInfo, BookingLink } from "../../components/Sections";
import { shots, yandex, google } from "../../lib/site";
import { pageMeta } from "../../lib/metadata";
export const metadata = pageMeta(
  "Контакты и маршрут — Café de Paris на Карла Маркса, 8",
  "Адрес, телефон, часы работы и маршрут к ресторану в центре Минска от метро Площадь Ленина.",
  "/visit/",
);
export default function Visit() {
  return (
    <>
      <StoryHeader
        kicker="Café de Paris · Минск"
        title="Карла Маркса, 8"
        subtitle="В историческом центре, в пешей доступности от станции метро «Площадь Ленина»."
        shot={shots.bar}
      >
        <a
          className="btn btn-cream"
          href={yandex}
          data-action="directions_click"
        >
          Маршрут в Яндексе
        </a>
        <a
          className="btn btn-glass"
          href={google}
          data-action="directions_click"
        >
          Маршрут в Google
        </a>
      </StoryHeader>
      <VisitInfo />
      <section className="mini-book">
        <h2>Столик на вечер</h2>
        <BookingLink />
      </section>
    </>
  );
}
