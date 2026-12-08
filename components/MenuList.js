"use client";
import { useEffect, useState } from "react";
import { GalleryDialog } from "./Gallery";
import { path } from "../lib/site";
import Ruble from "./Ruble";
import menu from "../data/menu.json";
import { tel } from "../lib/site";
const order = [
  "Закуски",
  "Салаты",
  "Супы",
  "Паста",
  "Ризотто",
  "Рыба и морепродукты",
  "Мясо",
  "Десерты",
  "Бранчи",
];
const normalize = (value) =>
  value.toLocaleLowerCase("ru").replaceAll("ё", "е").trim();
export default function MenuList({ brunchOnly = false }) {
  const [expanded, setExpanded] = useState(null);
  const [chosen, setChosen] = useState("Все"),
    [query, setQuery] = useState("");
  useEffect(() => {
    const dish = new URLSearchParams(location.search).get("dish");
    if (dish) setQuery(dish);
  }, []);
  const pool = menu.filter((d) =>
    brunchOnly ? d.category === "Бранчи" : d.category !== "Бранчи",
  );
  const rank = (c) => (order.includes(c) ? order.indexOf(c) : order.length);
  const groups = [...new Set(pool.map((d) => d.category))].sort(
    (a, b) => rank(a) - rank(b),
  );
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const items = pool.filter(
    (d) =>
      (chosen === "Все" || chosen === d.category) &&
      terms.every((term) =>
        normalize(d.name + " " + d.category).includes(term),
      ),
  );
  const pictures = items.filter(d => d.photo);
  return (
    <section className="menu-list section-pad" id="carte">
      <div className="section-lead">
        <div>
          <p className="kicker">{brunchOnly ? "Le brunch" : "La carte"}</p>
          <h2>{brunchOnly ? "Меню бранча" : "Карта блюд"}</h2>
        </div>
        {!brunchOnly && (
          <label className="find-dish">
            <span>Поиск по меню</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Название блюда"
            />
          </label>
        )}
      </div>
      {!brunchOnly && (
        <div className="menu-filters" role="group" aria-label="Категории меню">
          {["Все", ...groups].map((c) => (
            <button
              key={c}
              aria-pressed={c === chosen}
              onClick={() => setChosen(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      <div className="menu-edition">
        <span>Цены в белорусских рублях</span>
        <span aria-live="polite">
          {brunchOnly ? "Блюд бранча" : "Найдено блюд"} · {items.length}
        </span>
      </div>
      {expanded && <GalleryDialog items={pictures.map(d => ({file: d.photo, title: d.name, alt: d.name}))} initial={pictures.indexOf(expanded)} onClose={() => setExpanded(null)} />}
      {groups.map((c) => {
        const dishes = items.filter((d) => d.category === c);
        if (!dishes.length) return null;
        const list = (
          <ul className="dish-list">
            {[...dishes].sort((a,b) => Number(!!b.photo) - Number(!!a.photo)).map((d) => (
              <li key={d.name} className={d.photo ? "illustrated" : "dish-text"}>
                {d.photo && (
                  <button type="button" className="dish-preview" aria-label={"Посмотреть фото: " + d.name} onClick={() => setExpanded(d)}>
                    <img src={path("/images/" + d.photo + ".webp")} alt="" loading="lazy" decoding="async" />
                  </button>
                )}
                <div className="dish-name">
                  <span>{d.name}</span>
                  {(d.grams || d.portion || d.priceContext === "Доставка") && (
                    <small>
                      {[
                        d.grams ? d.grams + " г" : d.portion,
                        d.priceContext === "Доставка" ? "цена доставки" : "",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  )}
                </div>
                {d.price == null ? (
                  <a
                    className="dish-price ask"
                    href={tel}
                    data-action="phone_click"
                    aria-label={
                      "Уточнить по телефону цену блюда «" + d.name + "»"
                    }
                  >
                    Уточнить цену
                  </a>
                ) : (
                  <span className="dish-price">
                    {new Intl.NumberFormat("ru-BY", {
                      maximumFractionDigits: 2,
                    }).format(d.price)}
                     <Ruble />
                  </span>
                )}
              </li>
            ))}
          </ul>
        );
        if (!brunchOnly && chosen === "Все" && !query.trim()) {
          return (
            <details className="menu-fold" key={c} open={c === groups[0]}>
              <summary>
                <span>{c}</span>
                <small>{dishes.length} поз.</small>
                <i aria-hidden="true" />
              </summary>
              {list}
            </details>
          );
        }
        return (
          <div className="menu-group" key={c}>
            {!brunchOnly && <h3>{c}</h3>}
            {list}
          </div>
        );
      })}
      {!items.length && (
        <div className="no-results">
          <h3>Блюдо не найдено</h3>
          <button
            className="btn btn-line"
            onClick={() => {
              setChosen("Все");
              setQuery("");
            }}
          >
            Показать всё меню
          </button>
        </div>
      )}
      <p className="source-note">
        Меню по данным <a href="https://yandex.by/maps/org/cafe_de_paris/1321672131/menu/">Яндекс Карт</a> и публикаций ресторана. Проверено 8 декабря
        2026 года. Наличие блюд и цены в день визита уточняет администратор.
      </p>
    </section>
  );
}
