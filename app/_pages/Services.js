import { localPath } from "../../lib/locale";
import OrderForm from "../../components/OrderForm";
import { path } from "../../lib/site";
import { services } from "../../data/services";
import "./services.css";

const photos = {
  "gift-hero": ["Чёрный подарочный конверт с печатью в руках в белых перчатках", "A black gift envelope with a seal held in white-gloved hands"],
  "catering-hero": ["Закуски на ярусах фуршетного стола", "Appetisers arranged on a tiered reception table"],
  "bankets-hero": ["Официант добавляет соус к горячему блюду", "A waiter pouring sauce onto a hot dish"],
  lounge: ["Столы и диваны в лаунже ресторана", "Tables and sofas in the restaurant lounge"],
  columns: ["Зона у колонн в зале ресторана", "The dining area by the columns"],
  hall: ["Основной зал Café de Paris", "The main dining room at Café de Paris"],
  exterior: ["Фасад Café de Paris в Минске", "The exterior of Café de Paris in Minsk"],
  tasting: ["Закуски на белом подносе для дегустации", "Appetisers on a white tasting tray"],
  hookah: ["Кальян для выездного обслуживания", "A hookah for event service"],
};
const roomPhotos = ["lounge", "columns", "hall", "exterior"];

function ServicePhoto({ file, en, priority = false }) {
  const image = path("/images/tilda/" + file);
  return (
    <picture className="service-photo">
      <source media="(max-width: 640px)" srcSet={image + "-sm.webp"} />
      <img src={image + ".webp"} alt={photos[file][en ? 1 : 0]}
        fetchPriority={priority ? "high" : undefined} loading={priority ? "eager" : "lazy"} decoding="async" />
    </picture>
  );
}

function DiningRooms({ rooms, en }) {
  return (
    <section className="service-section" id="rooms">
      <h2>{en ? "Choose your room" : "Выберите зал"}</h2>
      <div className="service-rooms">
        {rooms.map(([name, capacity, description, weekday, weekend, deposit], index) => (
          <article className="service-room" key={name}>
            <ServicePhoto file={roomPhotos[index]} en={en} />
            <h3>{name}</h3>
            <p className="service-capacity">{capacity}</p>
            <p>{description}</p>
            <div className="service-deposit">
              <p>{deposit}</p>
              <dl>
                <div><dt>{en ? "Mon–Thu" : "Пн–чт"}</dt><dd>{weekday}</dd></div>
                <div><dt>{en ? "Fri–Sun" : "Пт–вс"}</dt><dd>{weekend}</dd></div>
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
  const copy = service[lang];
  const en = lang === "en";
  return (
    <div className="service-page">
      <section className="service-cover">
        <div className="service-cover-inner">
          <div className="service-cover-copy">
            <a className="service-home" href={localPath("/", lang)}>{en ? "Home" : "На главную"}</a>
            <h1>{copy.title}</h1>
            <p>{copy.intro}</p>
            <a className="service-action" href="#order">{copy.action}</a>
          </div>
          <ServicePhoto file={section + "-hero"} en={en} priority />
        </div>
      </section>
      <div className="service-body">
        {copy.facts && <dl className="service-facts">
          {copy.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>}
        <nav className="service-index" aria-label={en ? "On this page" : "На этой странице"}>
          {copy.rooms && <a href="#rooms">{en ? "Rooms and deposits" : "Залы и депозиты"}</a>}
          {copy.sections.map((block, index) => (
            <a key={block.title} href={"#details-" + index}>{block.title}</a>
          ))}
          <a href="#questions">{en ? "FAQ" : "Вопросы и ответы"}</a>
        </nav>
        {copy.rooms && <DiningRooms rooms={copy.rooms} en={en} />}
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
          <figure><ServicePhoto file="tasting" en={en} /><figcaption>{en ? "Tasting selection" : "Дегустация закусок"}</figcaption></figure>
          <figure><ServicePhoto file="hookah" en={en} /><figcaption>{en ? "Hookah service" : "Кальянное обслуживание"}</figcaption></figure>
        </div>}
        <section className="service-section service-faq" id="questions">
          <h2>{en ? "Questions and answers" : "Вопросы и ответы"}</h2>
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
