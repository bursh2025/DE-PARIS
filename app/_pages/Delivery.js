import { localPath } from "../../lib/locale";
import { path, phone, tel } from "../../lib/site";

export default function Delivery({ lang = "ru" }) {
  const en = lang === "en";
  return (
    <>
      <article className="delivery-page">
        <div>
          <a className="back-home" href={localPath("/", lang)}>{en ? "Home" : "На главную"}</a>
          <h1>{en ? "Delivery" : "Доставка"}</h1>
          <p>{en ? "Order from Café de Paris with premium delivery by Yandex Ultima." : "Закажите блюда Café de Paris с премиальной доставкой от сервиса Яндекс Ultima."}</p>
          <div className="actions">
            <a className="btn btn-cream" href="https://eda.yandex.by/r/cafe_de_paris_by">{en ? "Order delivery" : "Заказать доставку"}</a>
            <a href={tel}>{phone}</a>
          </div>
        </div>
        <picture>
          <source media="(max-width: 600px)" srcSet={path("/images/tilda/delivery-sm.webp")} />
          <img src={path("/images/tilda/delivery.webp")} alt={en ? "A gloved hand holding an Ultima box on a marble table" : "Рука в белой перчатке придерживает коробку Ultima на мраморном столе"} />
        </picture>
      </article>
      <div className="delivery-dishes">
        {[
          ["delivery-octopus", en ? "Octopus with orange purée on a white plate" : "Осьминог с оранжевым пюре на белой тарелке"],
          ["delivery-dessert", en ? "Meringue with fresh berries and mint" : "Безе со свежими ягодами и мятой"],
        ].map(([file, alt]) => (
          <picture key={file}>
            <source media="(max-width: 640px)" srcSet={path("/images/tilda/" + file + "-sm.webp")} />
            <img loading="lazy" src={path("/images/tilda/" + file + ".webp")} alt={alt} />
          </picture>
        ))}
      </div>
    </>
  );
}
