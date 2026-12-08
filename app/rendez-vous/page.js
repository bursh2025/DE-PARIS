import { StoryHeader, BookingLink, Intro } from "../../components/Sections";
import { PhotoRail } from "../../components/Gallery";
import { tel, shots } from "../../lib/site";
import { pageMeta } from "../../lib/metadata";
export const metadata = pageMeta(
  "Ужин для двоих и предложение руки и сердца — Café de Paris",
  "Камерный вечер в Минске. Выберите стол для двоих и заранее обсудите с администратором детали предложения руки и сердца.",
  "/rendez-vous/",
);
const album = [
  { ...shots.occasion, note: "Сервировка" },
  { ...shots.champagne, note: "Детали вечера" },
  { ...shots.salon, note: "Интерьер" },
  { ...shots.bar, note: "Бар" },
];
export default function RendezVous() {
  return (
    <>
      <StoryHeader
        kicker="Rendez-vous · Ужин на двоих"
        title="Вечер для «да»"
        subtitle="Стол на двоих, мягкий свет и пауза перед самым важным вопросом. Остальное можно продумать заранее."
        shot={shots.occasion}
      >
        <BookingLink>Выбрать стол</BookingLink>
        <a className="btn btn-glass" href={tel} data-action="phone_click">
          Обсудить детали
        </a>
      </StoryHeader>
      <section className="section-pad plan-evening">
        <div>
          <p className="kicker">Предложение руки и сердца</p>
          <h2>Детали вечера</h2>
        </div>
        <div className="prose">
          <p>
            При бронировании выберите дату, время, два места и подходящий зал.
            Если важен более тихий стол, позвоните администратору и попросите
            помочь с выбором.
          </p>
          <p>
            Заранее обсудите момент подачи десерта или шампанского. Возможность
            особой сервировки и стоимость дополнительных пожеланий подтверждает
            команда ресторана.
          </p>
        </div>
      </section>
      <section className="section-pad interior">
        <Intro eyebrow="Внутри ресторана" title="Свет и сервировка" />
        <PhotoRail label="Атмосфера вечера" items={album} />
      </section>
    </>
  );
}
