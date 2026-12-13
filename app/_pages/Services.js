import { SauceVideo } from "../../components/CuisineVideo";
import { tr, translateCopy } from "../../lib/messages";
import serviceTranslations from "../../data/service-translations.json";
import { localPath } from "../../lib/locale";
import OrderForm from "../../components/OrderForm";
import { path } from "../../lib/site";
import { services } from "../../data/services";
import "./services.css";

const photos = {
  "gift-hero": ["Чёрный подарочный конверт с печатью в руках в белых перчатках", "A black gift envelope with a seal held in white-gloved hands"],
  "catering-hero": ["Закуски на ярусах фуршетного стола", "Appetisers arranged on a tiered reception table"],
  lounge: ["Столы и диваны в лаунже ресторана", "Tables and sofas in the restaurant lounge"],
  columns: ["Зона у колонн в зале ресторана", "The dining area by the columns"],
  hall: ["Основной зал Café de Paris", "The main dining room at Café de Paris"],
  exterior: ["Фасад Café de Paris в Минске", "The exterior of Café de Paris in Minsk"],
  tasting: ["Закуски на белом подносе для дегустации", "Appetisers on a white tasting tray"],
  hookah: ["Кальян для выездного обслуживания", "A hookah for event service"],
};
const roomPhotos = ["lounge", "columns", "hall", "exterior"];

function ServicePhoto({ file, lang, en, priority = false }) {
  const image = path("/images/tilda/" + file);
  return (
    <picture className="service-photo">
      <source media="(max-width: 640px)" srcSet={image + "-sm.webp"} />
      <img src={image + ".webp"} alt={tr(lang, photos[file][en ? 1 : 0])}
        fetchPriority={priority ? "high" : undefined} loading={priority ? "eager" : "lazy"} decoding="async" />
    </picture>
  );
}

function DiningRooms({ rooms, lang, en }) {
  return (
    <section className="service-section" id="rooms">
      <h2>{en ? tr(lang, "Choose your room") : "Выберите зал"}</h2>
      <div className="service-rooms">
        {rooms.map(([name, capacity, description, weekday, weekend, deposit], index) => (
          <article className="service-room" key={name}>
            <ServicePhoto file={roomPhotos[index]} lang={lang} en={en} />
            <h3>{name}</h3>
            <p className="service-capacity">{capacity}</p>
            <p>{description}</p>
            <div className="service-deposit">
              <p>{deposit}</p>
              <dl>
                <div><dt>{en ? tr(lang, "Mon–Thu") : "Пн–чт"}</dt><dd>{weekday}</dd></div>
                <div><dt>{en ? tr(lang, "Fri–Sun") : "Пт–вс"}</dt><dd>{weekend}</dd></div>
              </dl>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ServicePage({ section, lang }) {
  const service = services[section];
  const banquet = section === "bankets";
  const copy = translateCopy(lang, lang === "ru" ? service.ru : service.en, serviceTranslations);
  const en = lang !== "ru";
  return (
    <div className="service-page">
      <section className={banquet ? "service-cover banquet-cover" : "service-cover"}>
        {banquet && <SauceVideo lang={lang} />}
        <div className="service-cover-inner">
          <div className="service-cover-copy">
            <a className="service-home" href={localPath("/", lang)}>{en ? tr(lang, "Home") : "На главную"}</a>
            <h1>{copy.title}</h1>
            <p>{copy.intro}</p>
            <a className="service-action" href="#order">{copy.action}</a>
          </div>
          {!banquet && <ServicePhoto file={section + "-hero"} lang={lang} en={en} priority />}
        </div>
      </section>
      <div className="service-body">
        {copy.facts && <dl className="service-facts">
          {copy.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>}
        <nav className="service-index" aria-label={en ? tr(lang, "On this page") : "На этой странице"}>
          {copy.rooms && <a href="#rooms">{en ? tr(lang, "Rooms and deposits") : "Залы и депозиты"}</a>}
          {copy.sections.map((block, index) => (
            <a key={block.title} href={"#details-" + index}>{block.title}</a>
          ))}
          <a href="#questions">{en ? tr(lang, "FAQ") : "Вопросы и ответы"}</a>
        </nav>
        {copy.rooms && <DiningRooms rooms={copy.rooms} lang={lang} en={en} />}
        {copy.sections.map((block, index) => (
          <section className="service-section" id={"details-" + index} key={block.title}>
            <h2>{block.title}</h2>
            <div className="service-entries">
              {block.entries.map(([title, detail]) => (
                <article key={title}>
                  <h3>{title}</h3>
                  <p>{detail}</p>
                </article>
              ))}
            </div>
          </section>
        ))}
        {section === "catering" && <div className="service-pair">
          <figure><ServicePhoto file="tasting" lang={lang} en={en} /><figcaption>{en ? tr(lang, "Tasting selection") : "Дегустация закусок"}</figcaption></figure>
          <figure><ServicePhoto file="hookah" lang={lang} en={en} /><figcaption>{en ? tr(lang, "Hookah service") : "Кальянное обслуживание"}</figcaption></figure>
        </div>}
        <section className="service-section service-faq" id="questions">
          <h2>{en ? tr(lang, "Questions and answers") : "Вопросы и ответы"}</h2>
          <div>
            {copy.faq.map(([question, answer]) => <details key={question}>
              <summary>{question}</summary><p>{answer}</p>
            </details>)}
          </div>
        </section>
        <OrderForm section={section} lang={lang} title={copy.action} contact={copy.contact} />
      </div>
    </div>
  );
}

export function Gift({ lang }) { return <ServicePage section="gift" lang={lang} />; }
export function Catering({ lang }) { return <ServicePage section="catering" lang={lang} />; }
export function Banquets({ lang }) { return <ServicePage section="bankets" lang={lang} />; }
