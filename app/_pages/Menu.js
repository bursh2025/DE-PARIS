import MenuList from "../../components/MenuList";
import { BookingLink, StoryHeader } from "../../components/Sections";
import { menuPdf, shots } from "../../lib/site";
import { localPath } from "../../lib/locale";
export default function Menu({ lang = "ru" }) {
  const en = lang === "en";
  return (
    <>
      <StoryHeader
        lang={lang}
        kicker={en ? "Café de Paris · Minsk" : "Café de Paris · Минск"}
        title="À la carte"
        subtitle={en ? "Burgundy snails, ravioli and steaks. French classics meet Italian cooking." : "Бургундские улитки, равиоли и стейки. Французская классика встречается с итальянской кухней."}
        shot={shots.escargots}
      >
        <a className="btn btn-cream" href="#carte">
          {en ? "Browse dishes and prices" : "К блюдам и ценам"}
        </a>
        <a className="btn btn-glass" href={localPath("/brunch/", lang)}>
          {en ? "Brunch menu" : "Меню бранчей"}
        </a>
        <a className="btn btn-glass" href={menuPdf}>
          {en ? "Restaurant menu (PDF)" : "Меню ресторана (PDF)"}
        </a>
      </StoryHeader>
      <MenuList />
      <section className="mini-book">
        <h2>{en ? "Choose a table" : "Выбрать стол"}</h2>
        <BookingLink lang={lang} />
      </section>
    </>
  );
}
