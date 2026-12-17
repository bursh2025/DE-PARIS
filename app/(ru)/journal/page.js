import { Stories } from "../../../components/Journal";
import { absolute, pageMeta } from "../../../lib/metadata";

export const metadata = {
  ...pageMeta("Журнал Café de Paris — кухня и прогулки по Минску", "Заметки команды Café de Paris о блюдах, бранчах и прогулках по историческому центру Минска.", "/journal/"),
  alternates: { canonical: absolute("/journal/") },
};

export default function Journal() {
  return <section className="jr jr-page">
    <p className="jr-meta">Café de Paris · Минск</p>
    <h1>Журнал</h1>
    <Stories />
  </section>;
}
