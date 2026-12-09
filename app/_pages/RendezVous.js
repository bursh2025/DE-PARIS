import { StoryHeader, BookingLink, Intro } from "../../components/Sections";
import { PhotoRail } from "../../components/Gallery";
import { tel, shots } from "../../lib/site";
const album = [
  { ...shots.occasion, note: "Сервировка" },
  { ...shots.champagne, note: "Детали вечера" },
  { ...shots.salon, note: "Интерьер" },
  { ...shots.bar, note: "Бар" },
];
export default function RendezVous({ lang = "ru" }) {
  const en = lang === "en";
  return (
    <>
      <StoryHeader
        lang={lang}
        kicker={en ? "Rendez-vous · Dinner for two" : "Rendez-vous · Ужин на двоих"}
        title={en ? "An evening to say yes" : "Вечер для «да»"}
        subtitle={en ? "A table for two, soft lighting and a moment before the big question. Arrange the details in advance." : "Стол на двоих, мягкий свет и пауза перед самым важным вопросом. Остальное можно продумать заранее."}
        shot={shots.occasion}
      >
        <BookingLink lang={lang}>{en ? "Choose a table" : "Выбрать стол"}</BookingLink>
        <a className="btn btn-glass" href={tel} data-action="phone_click">
          {en ? "Discuss the details" : "Обсудить детали"}
        </a>
      </StoryHeader>
      <section className="section-pad plan-evening">
        <div>
          <p className="kicker">{en ? "A proposal" : "Предложение руки и сердца"}</p>
          <h2>{en ? "Plan your evening" : "Детали вечера"}</h2>
        </div>
        <div className="prose">
          <p>
            {en ? "When booking, choose the date, time and a room for two. If you would prefer a quieter table, call the restaurant for help choosing one." : "При бронировании выберите дату, время, два места и подходящий зал. Если важен более тихий стол, позвоните администратору и попросите помочь с выбором."}
          </p>
          <p>
            {en ? "Arrange the timing of dessert or Champagne in advance. The restaurant can confirm whether a special table setting is available and what any extras will cost." : "Заранее обсудите момент подачи десерта или шампанского. Возможность особой сервировки и стоимость дополнительных пожеланий подтверждает команда ресторана."}
          </p>
        </div>
      </section>
      <section className="section-pad interior">
        <Intro lang={lang} eyebrow={en ? "Inside the restaurant" : "Внутри ресторана"} title={en ? "Lighting and table settings" : "Свет и сервировка"} />
        <PhotoRail label={en ? "Evening atmosphere" : "Атмосфера вечера"} items={album} />
      </section>
    </>
  );
}
