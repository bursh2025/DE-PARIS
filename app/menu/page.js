import MenuList from "../../components/MenuList";
import { BookingLink, StoryHeader } from "../../components/Sections";
import { shots, path } from "../../lib/site";
import { pageMeta } from "../../lib/metadata";
export const metadata = pageMeta(
  "Меню и цены — Café de Paris, Минск",
  "Французская кухня на Карла Маркса, 8. Меню по категориям, порции и опубликованные цены в белорусских рублях.",
  "/menu/",
);
export default function Menu() {
  return (
    <>
      <StoryHeader
        kicker="Café de Paris · Минск"
        title="À la carte"
        subtitle="Бургундские улитки, равиоли и стейки. Французская классика встречается с итальянской кухней."
        shot={shots.escargots}
      >
        <a className="btn btn-cream" href="#carte">
          К блюдам и ценам
        </a>
        <a className="btn btn-glass" href={path("/brunch/")}>
          Меню бранчей
        </a>
      </StoryHeader>
      <MenuList />
      <section className="mini-book">
        <h2>Выбрать стол</h2>
        <BookingLink />
      </section>
    </>
  );
}
