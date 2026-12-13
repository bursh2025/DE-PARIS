import { tr } from "../../lib/messages";
import MenuList from "../../components/MenuList";
import { BookingLink } from "../../components/Sections";
export default function Menu({ lang = "ru" }) {
  const en = lang !== "ru";
  return (
    <>
      <MenuList />
      <section className="mini-book">
        <h2>{en ? tr(lang, "Choose a table") : "Выбрать стол"}</h2>
        <BookingLink lang={lang} />
      </section>
    </>
  );
}
