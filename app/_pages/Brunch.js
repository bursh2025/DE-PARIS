import { StoryHeader, BookingLink } from "../../components/Sections";
import MenuList from "../../components/MenuList";
import { shots } from "../../lib/site";
export default function Brunch({ lang = "ru" }) {
  const en = lang === "en";
  return (
    <>
      <StoryHeader
        lang={lang}
        kicker={en ? "Saturday and Sunday · 10:00–16:00" : "Суббота и воскресенье · 10:00–16:00"}
        title={en ? "Weekend brunch" : "Поздний бранч"}
        subtitle={en ? "A golden croque monsieur or a croque madame topped with an egg. Take your time on a weekend morning." : "Крок-месье с румяной корочкой или крок-мадам с яйцом. Утром выходного можно никуда не спешить."}
        shot={shots.brunch}
      >
        <BookingLink lang={lang} />
        <a className="btn btn-glass" href="#carte">
          {en ? "Brunch menu" : "Меню бранча"}
        </a>
      </StoryHeader>
      <MenuList brunchOnly />
    </>
  );
}
