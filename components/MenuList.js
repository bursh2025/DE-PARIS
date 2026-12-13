"use client";
import { tr, translateCopy } from "../lib/messages";
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import { GalleryDialog } from "./Gallery";
import { path, tel } from "../lib/site";
import { localPath } from "../lib/locale";
import "./menu-list.css";
import Ruble from "./Ruble";
import { useLocale } from "./Locale";
import { categoryName, formatMenuPrice, getMenu, isLunchTime, menuCategoryOrder, menuMatchesQuery } from "../lib/menu-language";
const text = {
  ru: {
    brunch: "Меню бранча", menu: "Меню", search: "Поиск по меню", placeholder: "Поиск",
    filters: "Категории меню", all: "Все разделы", currency: "Цены в белорусских рублях",
    brunchCount: "Блюд бранча", count: "Найдено блюд", preview: "Посмотреть фото: ",
    g: " г", per: "за ", delivery: "цена доставки", call: (dish) => "Уточнить по телефону цену блюда «" + dish + "»",
    ask: "Уточнить цену", number: (n) => n + " поз.", none: "Блюдо не найдено", reset: "Показать всё меню",
  },
  en: {
    brunch: "Brunch menu", menu: "Menu", search: "Search the menu", placeholder: "Search",
    filters: "Menu categories", all: "All categories", currency: "Prices in Belarusian rubles (BYN)",
    brunchCount: "Brunch dishes", count: "Dishes found", preview: "View photo of ",
    g: " g", per: "per ", delivery: "delivery price", call: (dish) => "Call to ask the price of " + dish,
    ask: "Call for price", number: (n) => n + (n === 1 ? " dish" : " dishes"),
    none: "No dishes found", reset: "Show the full menu",
  },
};

function menuText(lang) {
  if (text[lang]) return text[lang];
  return {
    ...translateCopy(lang, text.en),
    call: dish => tr(lang, "Call to ask the price of ") + dish,
    number: n => n + tr(lang, n === 1 ? " dish" : " dishes"),
  };
}

function DishPrice({ dish, t, lang }) {
  if (dish.askWaiter) {
    return <span className="dish-inquiry">{dish.priceContext}</span>;
  }
  if (dish.price == null) {
    return <a className="dish-price ask" href={tel} data-action="phone_click"
      aria-label={t.call(dish.name)}>{t.ask}</a>;
  }
  return <span className="dish-price">{formatMenuPrice(dish.price, lang)} <Ruble /></span>;
}

function portion(dish, t) {
  return [
    dish.grams ? (dish.byWeight ? t.per : "") + dish.grams + t.g : dish.portion,
    dish.deliveryPrice && t.delivery,
  ].filter(Boolean).join(" · ");
}

function DishList({ dishes, lang, onPreview, priority = false }) {
  const tap = useRef(null);
  const pending = useRef(null);
  useEffect(() => () => clearTimeout(pending.current), []);
  // Mobile browsers can suppress the click immediately after a swipe.
  function startTap(e) {
    tap.current = e.isPrimary && e.pointerType === "touch"
      ? { x: e.clientX, y: e.clientY, time: e.timeStamp } : null;
  }
  function finishTap(e, dish) {
    const start = tap.current;
    tap.current = null;
    if (start && e.timeStamp - start.time < 450 &&
        Math.hypot(e.clientX - start.x, e.clientY - start.y) < 10) {
      const button = e.currentTarget;
      clearTimeout(pending.current);
      pending.current = setTimeout(() => {
        button.focus({ preventScroll: true });
        onPreview(dish);
      }, 120);
    }
  }
  if (!dishes.length) return null;
  const t = menuText(lang);
  const illustrated = Boolean(dishes[0].photo);
  return (
    <ul className={illustrated ? "dish-list dish-grid" : "dish-list dish-rows"}>
      {dishes.map((dish, index) => (
        <li key={dish.name}>
          {illustrated && (
            <button type="button" className="dish-preview" aria-label={t.preview + dish.name}
              aria-haspopup="dialog" onPointerDown={startTap} onPointerUp={e => finishTap(e, dish)}
              onPointerCancel={() => { tap.current = null; }} onClick={() => {
                clearTimeout(pending.current);
                onPreview(dish);
              }}>
              <img src={path("/images/" + dish.photo + "-sm.webp")} alt=""
                loading={priority && index < 2 ? "eager" : "lazy"}
                fetchPriority={priority && index < 2 ? "high" : "auto"} decoding="async" />
            </button>
          )}
          <div className="dish-name">
            <span>{dish.name}</span>
            {dish.detail && <small>{dish.detail}</small>}
          </div>
          {!dish.askWaiter && <small className="dish-portion">{portion(dish, t)}</small>}
          <DishPrice dish={dish} t={t} lang={lang} />
        </li>
      ))}
    </ul>
  );
}

export default function MenuList({ brunchOnly = false }) {
  const lang = useLocale();
  const t = menuText(lang);
  const search = useRef(null);
  const [expanded, setExpanded] = useState(null);
  const [lunch, setLunch] = useState(false);
  const [chosen, setChosen] = useState(null),
    [query, setQuery] = useState("");
  useEffect(() => {
    const dish = new URLSearchParams(location.search).get("dish");
    if (dish) setQuery(dish);
  }, []);
  useEffect(() => {
    if (brunchOnly) return;
    let timer;
    function updateLunch() {
      clearTimeout(timer);
      const available = isLunchTime();
      setLunch(available);
      if (!available) setChosen(current => current === "Бизнес-ланч" ? null : current);
      timer = setTimeout(updateLunch, 60000 - Date.now() % 60000);
    }
    updateLunch();
    document.addEventListener("visibilitychange", updateLunch);
    window.addEventListener("pageshow", updateLunch);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", updateLunch);
      window.removeEventListener("pageshow", updateLunch);
    };
  }, [brunchOnly]);
  const { pool, groups } = useMemo(() => {
    const pool = getMenu(lang).filter(d => (d.categoryKey === "Бранчи") === brunchOnly &&
      (d.categoryKey !== "Бизнес-ланч" || lunch));
    const rank = c => menuCategoryOrder.includes(c) ? menuCategoryOrder.indexOf(c) : menuCategoryOrder.length;
    const groups = [...new Set(pool.map(d => d.categoryKey))].sort((a,b) => rank(a) - rank(b));
    return { pool, groups };
  }, [lang, brunchOnly, lunch]);
  const items = useMemo(() => pool.filter(
    (d) => (chosen === null || chosen === d.categoryKey) && menuMatchesQuery(d, query),
  ), [pool, chosen, query]);
  const categories = groups.map(key => ({
    key, label: categoryName(key, lang), dishes: items.filter(d => d.categoryKey === key),
  }));
  const pictures = categories.flatMap(group => group.dishes.filter(d => d.photo))
    .map(d => ({ file: d.photo, title: d.name, titleEn: d.name, alt: d.name, dish: d }));
  const toolbar = useRef(null);
  function showResults() {
    const offset = toolbar.current?.previousElementSibling.getBoundingClientRect().bottom;
    if (offset < 0) {
      window.scrollBy({ top: offset, behavior: "instant" });
    }
  }
  function selectCategory(key) {
    showResults();
    setChosen(key || null);
  }

  return (
    <section className="menu-list section-pad" id="carte">
      {brunchOnly ? <h2>{t.brunch}</h2> : (
        <>
          <div className="carte-title">
            <h1>{t.menu}</h1>
            <a href={localPath("/brunch/", lang)}>
              {lang !== "ru" ? tr(lang, "Brunch") : "Бранчи"} <Icon name="arrow" />
            </a>
          </div>
          <div className="carte-toolbar" ref={toolbar}>
            <label className="find-dish">
              <Icon name="search" />
              <input ref={search} type="search" value={query} aria-label={t.search}
                placeholder={t.placeholder} enterKeyHint="search"
                onChange={event => {
                  showResults();
                  setQuery(event.target.value);
                }} />
            </label>
            <label className="carte-select">
              <select aria-label={t.filters} value={chosen ?? ""}
                onChange={event => selectCategory(event.target.value)}>
                <option value="">{t.all}</option>
                {categories.map(({ key, label }) => <option key={key} value={key}>{lang === "ru" ? key : label}</option>)}
              </select>
              <Icon name="chevron" />
            </label>
            <div className="menu-filters" role="group" aria-label={t.filters}>
              {[null, ...groups].map(c => (
                <button key={c ?? "all"} aria-pressed={c === chosen} onClick={() => selectCategory(c)}>
                  {c === null ? t.all : categoryName(c, lang)}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      <div className="menu-edition">
        <span>{t.currency}</span>
        <span aria-live="polite">
          {brunchOnly ? t.brunchCount : t.count} · {items.length}
        </span>
      </div>
      {expanded && (
        <GalleryDialog items={expanded.pictures} initial={expanded.index}
          onClose={() => setExpanded(null)}
          renderDish={dish => (
            <span className="dish-facts">
              <span>{[dish.detail, portion(dish, t)].filter(Boolean).join(" · ")}</span>
              <DishPrice dish={dish} lang={lang} t={t} />
            </span>
          )} />
      )}
      {categories.map(({ key: c, label, dishes }) => {
        if (!dishes.length) return null;
        const list = (
          <>
            <DishList dishes={dishes.filter(d => d.photo)} lang={lang} priority={!brunchOnly && c === groups[0]}
              onPreview={dish => setExpanded({ pictures, index: pictures.findIndex(p => p.dish === dish) })} />
            <DishList dishes={dishes.filter(d => !d.photo)} lang={lang} />
          </>
        );
        if (!brunchOnly && chosen === null && !query.trim()) {
          return (
            <details className="menu-fold" key={c} open={c === groups[0]}>
              <summary>
                <span>{label}</span>
                <small>{t.number(dishes.length)}</small>
                <i aria-hidden="true" />
              </summary>
              {list}
            </details>
          );
        }
        return (
          <div className="menu-group" key={c}>
            {!brunchOnly && <h3>{label}</h3>}
            {list}
          </div>
        );
      })}
      {!items.length && (
        <div className="no-results" role="status">
          <h3>{t.none}</h3>
          <p>{lang !== "ru" ? tr(lang, "Try a shorter name or choose another category.") : "Попробуйте часть названия или выберите другую категорию."}</p>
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
    </section>
  );
}
