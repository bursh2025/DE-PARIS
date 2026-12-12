"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import { GalleryDialog } from "./Gallery";
import { path, tel } from "../lib/site";
import Ruble from "./Ruble";
import { useLocale } from "./Locale";
import { categoryName, formatMenuPrice, getMenu, menuCategoryOrder, menuMatchesQuery } from "../lib/menu-language";
const text = {
  ru: {
    brunch: "Меню бранча", menu: "Карта блюд", search: "Поиск по меню", placeholder: "Название блюда",
    filters: "Категории меню", all: "Все", currency: "Цены в белорусских рублях",
    brunchCount: "Блюд бранча", count: "Найдено блюд", preview: "Посмотреть фото: ",
    g: " г", delivery: "цена доставки", call: (dish) => "Уточнить по телефону цену блюда «" + dish + "»",
    ask: "Уточнить цену", number: (n) => n + " поз.", none: "Блюдо не найдено", reset: "Показать всё меню",
  },
  en: {
    brunch: "Brunch menu", menu: "À la carte menu", search: "Search the menu", placeholder: "Dish name",
    filters: "Menu categories", all: "All", currency: "Prices in Belarusian rubles (BYN)",
    brunchCount: "Brunch dishes", count: "Dishes found", preview: "View photo of ",
    g: " g", delivery: "delivery price", call: (dish) => "Call to ask the price of " + dish,
    ask: "Call for price", number: (n) => n + (n === 1 ? " dish" : " dishes"),
    none: "No dishes found", reset: "Show the full menu",
  },
};
export default function MenuList({ brunchOnly = false }) {
  const lang = useLocale();
  const t = text[lang];
  const search = useRef(null);
  const [expanded, setExpanded] = useState(null);
  const [chosen, setChosen] = useState(null),
    [query, setQuery] = useState("");
  useEffect(() => {
    const dish = new URLSearchParams(location.search).get("dish");
    if (dish) setQuery(dish);
  }, []);
  const { pool, groups } = useMemo(() => {
    const pool = getMenu(lang).filter(d => (d.categoryKey === "Бранчи") === brunchOnly);
    const rank = c => menuCategoryOrder.includes(c) ? menuCategoryOrder.indexOf(c) : menuCategoryOrder.length;
    const groups = [...new Set(pool.map(d => d.categoryKey))].sort((a,b) => rank(a) - rank(b));
    return { pool, groups };
  }, [lang, brunchOnly]);
  const items = useMemo(() => pool.filter(
    (d) => (chosen === null || chosen === d.categoryKey) && menuMatchesQuery(d, query),
  ), [pool, chosen, query]);
  const pictures = useMemo(() => items.filter(d => d.photo)
    .map(d => ({file: d.photo, title: d.name, alt: d.name})), [items]);
  return (
    <section className="menu-list section-pad" id="carte">
      <div className="section-lead">
        <div>
          <p className="kicker">{brunchOnly ? "Le brunch" : "La carte"}</p>
          <h2>{brunchOnly ? t.brunch : t.menu}</h2>
        </div>
        {!brunchOnly && (
          <label className="find-dish">
            <span>{t.search}</span>
            <Icon name="search" />
            <input
              ref={search}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.placeholder}
            />
          </label>
        )}
      </div>
      {!brunchOnly && (
        <div className="menu-filters" role="group" aria-label={t.filters}>
          {[null, ...groups].map((c) => (
            <button
              key={c ?? "all"}
              aria-pressed={c === chosen}
              onClick={event => {
                setChosen(c);
                event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
              }}
            >
              {c === null ? t.all : categoryName(c, lang)}
            </button>
          ))}
        </div>
      )}
      <div className="menu-edition">
        <span>{t.currency}</span>
        <span aria-live="polite">
          {brunchOnly ? t.brunchCount : t.count} · {items.length}
        </span>
      </div>
      {expanded && <GalleryDialog items={pictures} initial={pictures.findIndex(p => p.file === expanded.photo)} onClose={() => setExpanded(null)} />}
      {groups.map((c) => {
        const dishes = items.filter((d) => d.categoryKey === c);
        if (!dishes.length) return null;
        const list = (
          <ul className="dish-list">
            {[...dishes].sort((a,b) => Number(!!b.photo) - Number(!!a.photo)).map((d) => (
              <li key={d.name} className={d.photo ? "illustrated" : "dish-text"}>
                {d.photo && (
                  <button type="button" className="dish-preview" aria-label={t.preview + d.name} onClick={() => setExpanded(d)}>
                    <img src={path("/images/" + d.photo + "-sm.webp")} alt="" loading="lazy" decoding="async" />
                  </button>
                )}
                <div className="dish-name">
                  <span>{d.name}</span>
                  {(d.grams || d.portion || d.deliveryPrice) && (
                    <small>
                      {[
                        d.grams ? d.grams + t.g : d.portion,
                        d.deliveryPrice ? t.delivery : "",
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
                    aria-label={t.call(d.name)}
                  >
                    {t.ask}
                  </a>
                ) : (
                  <span className="dish-price">
                    {formatMenuPrice(d.price, lang)}
                     <Ruble />
                  </span>
                )}
              </li>
            ))}
          </ul>
        );
        if (!brunchOnly && chosen === null && !query.trim()) {
          return (
            <details className="menu-fold" key={c} open={c === groups[0]}>
              <summary>
                <span>{categoryName(c, lang)}</span>
                <small>{t.number(dishes.length)}</small>
                <i aria-hidden="true" />
              </summary>
              {list}
            </details>
          );
        }
        return (
          <div className="menu-group" key={c}>
            {!brunchOnly && <h3>{categoryName(c, lang)}</h3>}
            {list}
          </div>
        );
      })}
      {!items.length && (
        <div className="no-results" role="status">
          <h3>{t.none}</h3>
          <p>{lang === "en" ? "Try a shorter name or choose another category." : "Попробуйте часть названия или выберите другую категорию."}</p>
          <button
            className="btn btn-line"
            onClick={() => {
              setChosen(null);
              setQuery("");
              search.current?.focus();
            }}
          >
            {t.reset}
          </button>
        </div>
      )}
      <p className="source-note">
        {lang === "en" ? <>
          Compiled from menus published on <a href="https://yandex.by/maps/org/cafe_de_paris/1321672131/menu/">Yandex Maps</a>, <a href="https://cafe-deparis.relax.by/pricing/">Relax.by</a>, <a href="https://restaurantguru.ru/Cafe-de-Paris-Minsk/menu">Restaurant Guru</a> and <a href="https://t.me/CafeDeParis_by">the restaurant’s channel</a>. Checked on 8 December 2026. Please call to confirm availability and prices for your visit.
        </> : <>
          Меню составлено по публикациям в <a href="https://yandex.by/maps/org/cafe_de_paris/1321672131/menu/">Яндекс Картах</a>, на <a href="https://cafe-deparis.relax.by/pricing/">Relax.by</a>, <a href="https://restaurantguru.ru/Cafe-de-Paris-Minsk/menu">Restaurant Guru</a> и в <a href="https://t.me/CafeDeParis_by">канале ресторана</a>. Проверено 8 декабря 2026 года. Наличие блюд и цены в день визита уточняет администратор.
        </>}
      </p>
    </section>
  );
}
