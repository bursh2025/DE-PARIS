import { StoryHeader, BookingLink } from "../../components/Sections";
import MenuList from "../../components/MenuList";
import { shots } from "../../lib/site";
import { pageMeta } from "../../lib/metadata";
export const metadata = pageMeta(
  "Бранчи в Минске по выходным — Café de Paris",
  "Суббота и воскресенье с 10:00 до 16:00. Крок-мадам, крок-месье и блюда бранча на Карла Маркса, 8.",
  "/brunch/",
);
export default function Brunch() {
  return (
    <>
      <StoryHeader
        kicker="Суббота и воскресенье · 10:00–16:00"
        title="Поздний бранч"
        subtitle="Крок-месье с румяной корочкой или крок-мадам с яйцом. Утром выходного можно никуда не спешить."
        shot={shots.brunch}
      >
        <BookingLink />
        <a className="btn btn-glass" href="#carte">
          Меню бранча
        </a>
      </StoryHeader>
      <MenuList brunchOnly />
    </>
  );
}
