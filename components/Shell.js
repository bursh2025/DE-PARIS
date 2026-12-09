"use client";
import { useEffect, useRef, useState } from "react";
import { path, nav, book, tel, phone, instagram, telegram } from "../lib/site";
export function Mark() {
  return (
    <span className="mark" aria-hidden="true">
      <i>C</i>
      <b>P</b>
    </span>
  );
}
export function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const resize = () => {
      if (window.innerWidth > 820) setOpen(false);
    };
    document.addEventListener("keydown", close);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("keydown", close);
      window.removeEventListener("resize", resize);
    };
  }, [open]);
  return (
    <header className={"mast" + (open ? " is-open" : "")}>
      <div className="mast-row">
        <a
          href={path("/")}
          aria-label="Café de Paris — главная"
          className="brand"
        >
          <Mark />
          <span>Café de Paris</span>
        </a>
        <nav className="nav-wide" aria-label="Основная навигация">
          {nav.map(([url, label]) => (
            <a href={path(url)} key={url}>
              {label}
            </a>
          ))}
        </nav>
        <a className="mast-book" href={book} data-action="booking_click">
          Забронировать стол
        </a>
        <button
          className="mobile-toggle"
          ref={toggle}
          type="button"
          aria-controls="mobile-nav"
          aria-expanded={open}
          aria-label={open ? "Закрыть навигацию" : "Открыть навигацию"}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
      </div>
      <nav
        id="mobile-nav"
        className="nav-small"
        aria-label="Мобильная навигация"
        hidden={!open}
      >
        {nav.map(([url, label]) => (
          <a key={url} href={path(url)}>
            {label}
          </a>
        ))}
        <a href={tel}>{phone}</a>
      </nav>
    </header>
  );
}
export function Footer({ demo }) {
  return (
    <footer className="foot" id="footer">
      <div className="foot-top">
        <div className="foot-contact">
          <a className="foot-brand" href={path("/")}>
            Café <i>de</i> Paris
          </a>
          <a href={path("/visit/")}>Минск, ул. Карла Маркса, 8</a>
        </div>
        <nav className="foot-nav" aria-label="Навигация в подвале">
          {nav.map(([url, label]) => (
            <a href={path(url)} key={url}>
              {label}
            </a>
          ))}
        </nav>
        <div className="foot-book">
          <a className="btn btn-cream" href={book} data-action="booking_click">
            Забронировать онлайн
          </a>
          <a href={tel} data-action="phone_click">{phone}</a>
        </div>
      </div>
      <div className="foot-bottom">
        <div className="foot-social">
          <a href={instagram}>Instagram</a>
          <a href={telegram}>Telegram-канал</a>
        </div>
        {demo && (
          <p className="demo-note">
            Демоверсия для презентации · Фотографии команды и гостей из материалов ресторана. Иллюстрации блюд и ужина вдвоём созданы по референсам
          </p>
        )}
      </div>
    </footer>
  );
}
