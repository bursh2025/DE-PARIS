import { tr } from "../../lib/messages";
import { BookingLink } from "../../components/Sections";
import OrderForm from "../../components/OrderForm";
import PhotoStage from "../../components/PhotoStage";
import Photo from "../../components/Photo";
import Icon from "../../components/Icon";
import { tel, phone, shots } from "../../lib/site";
import { localPath } from "../../lib/locale";
import "./rendez-vous.css";

const album = [shots.occasion, shots.couple, shots.champagne, shots.bar];
const windowTable = {
  file: "tilda/hall-window",
  alt: "Столик у арочного окна в основном зале Café de Paris",
  altEn: "A table by the arched window in the main dining room at Café de Paris",
};

export default function RendezVous({ lang = "ru" }) {
  const en = lang !== "ru";
  const questions = en ? [
    [tr(lang, "Where can we sit for a quiet conversation?"), tr(lang, "When booking, ask for a table for two away from the bar and busy walkways. If you have a favourite spot, call to check availability.")],
    [tr(lang, "How can I keep the proposal a surprise?"), tr(lang, "Call ahead to agree on a cue for dessert. Let the team know whether you would like a few minutes alone and how they can reach you discreetly.")],
    [tr(lang, "Can I bring flowers or arrange a special setting?"), tr(lang, "Check with the restaurant before bringing flowers or arranging decorations. Agree on the table setting and any extra costs in advance.")],
  ] : [
    ["Где сесть, чтобы спокойно поговорить?", "При бронировании попросите столик на двоих в стороне от барной стойки и прохода. Если вам понравилось конкретное место, уточните по телефону, свободно ли оно."],
    ["Как сохранить сюрприз?", "Заранее договоритесь с администратором, по какому знаку подать десерт. Скажите, когда вы хотели бы остаться вдвоём и как с вами лучше связаться, чтобы сохранить всё в тайне."],
    ["Можно ли принести цветы или украсить стол?", "Уточните у администратора, можно ли передать букет до вашего прихода. Согласуйте сервировку и стоимость дополнительных услуг до бронирования."],
  ];
  return (
    <>
      <section className="date-cover">
        <PhotoStage items={album} />
        <div className="date-intro">
          <p className="kicker light">{en ? tr(lang, "Dinner for two") : "Ужин на двоих"}</p>
          <h1>{en ? tr(lang, "An evening to say ") : "Вечер для "}<em>{en ? tr(lang, "yes") : "«да»"}</em></h1>
          <p>{en ? tr(lang, "A quiet table by the window, a toast over dessert. Tell us how you imagine the moment and we’ll talk through the details.") : "Тихий столик у окна, любимый десерт и один важный вопрос. Расскажите, каким вы представляете этот вечер, и мы обсудим детали."}</p>
          <div className="date-actions">
            <a className="btn btn-cream" href="#order">{en ? tr(lang, "Plan dinner") : "Оставить заявку"}</a>
            <a className="btn btn-glass" href={tel} data-action="phone_click">{en ? tr(lang, "Discuss the details") : "Обсудить детали"}</a>
          </div>
        </div>
      </section>
      <section className="section-pad date-wishes">
        <div className="date-place">
          <Photo shot={windowTable} />
          <a href={localPath("/", lang) + "#interior"}>
            {en ? tr(lang, "Explore the rooms") : "Посмотреть залы"} <Icon name="arrow" />
          </a>
        </div>
        <OrderForm section="rendez-vous" lang={lang}
          title={en ? tr(lang, "Dinner for two") : "Ужин на двоих"}
          contact={en ? tr(lang, "We’ll call to confirm your table and preferences.") : "Позвоним, чтобы подтвердить бронь и обсудить пожелания."}
        />
      </section>
      <section className="section-pad plan-evening date-plan">
        <h2>{en ? tr(lang, "Planning your proposal") : "Как подготовить сюрприз"}</h2>
        <div className="date-questions">
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<Icon name="chevron" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
        <div className="date-actions">
          <BookingLink lang={lang}><Icon name="calendar" />{en ? tr(lang, "Book a table") : "Забронировать стол"}</BookingLink>
          <a href={tel} data-action="phone_click">{phone}</a>
        </div>
      </section>
    </>
  );
}
