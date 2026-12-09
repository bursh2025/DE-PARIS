"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { tel, phone, instagram, telegram } from "../lib/site";
import { bookingUrl, localizedNav, localPath } from "../lib/locale";
import { useLocale } from "./Locale";

function LanguageSwitch({ lang, links }) {
  const pathname = usePathname() || "/";
  const en = lang === "en";
  const target = en ? "ru" : "en";
  const current = pathname.replace(/^\/en(?=\/|$)/, "").replace(/\/?$/, "/");
  const route = links.some(([href]) => href === current) ? current : "/";
  const href = localPath(route, target) + "?lang=" + target;

  function switchLanguage(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const url = new URL(href, location.origin);
    const currentURL = new URL(location.href);
    currentURL.searchParams.delete("lang");
    currentURL.searchParams.forEach((value, key) => url.searchParams.append(key, value));
    url.hash = currentURL.hash;
    location.assign(url);
  }

  return (
    <a className="lang-switch" href={href} hrefLang={target} lang={target}
      aria-label={en ? "Русская версия" : "English version"} onClick={switchLanguage}>
      {target.toUpperCase()}
    </a>
  );
}

export function Mark() {
  return (
    <span className="mark" aria-hidden="true">
      <i>C</i>
      <b>P</b>
    </span>
  );
}
export function Header() {
  const lang = useLocale();
  const en = lang === "en";
  const links = localizedNav(lang);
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
          href={localPath("/", lang)}
          aria-label={en ? "Café de Paris — home" : "Café de Paris — главная"}
          className="brand"
        >
          <Mark />
          <span>Café de Paris</span>
        </a>
        <nav className="nav-wide" aria-label={en ? "Main navigation" : "Основная навигация"}>
          {links.map(([url, label]) => (
            <a href={localPath(url, lang)} key={url}>
              {label}
            </a>
          ))}
        </nav>
        <a className="mast-book" href={bookingUrl(lang)} data-action="booking_click"
          aria-label={en ? "Book a table" : "Забронировать стол"}>
          <span className="mast-book-full">{en ? "Book a table" : "Забронировать стол"}</span>
          <span className="mast-book-short" aria-hidden="true">{en ? "Book" : "Бронь"}</span>
        </a>
        <LanguageSwitch lang={lang} links={links} />
        <button
          className="mobile-toggle"
          ref={toggle}
          type="button"
          aria-controls="mobile-nav"
          aria-expanded={open}
          aria-label={en ? (open ? "Close navigation" : "Open navigation") : (open ? "Закрыть навигацию" : "Открыть навигацию")}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
      </div>
      <nav
        id="mobile-nav"
        className="nav-small"
        aria-label={en ? "Mobile navigation" : "Мобильная навигация"}
        hidden={!open}
      >
        {links.map(([url, label]) => (
          <a key={url} href={localPath(url, lang)}>
            {label}
          </a>
        ))}
        <a href={tel}>{phone}</a>
      </nav>
    </header>
  );
}
export function Footer({ demo }) {
  const lang = useLocale();
  const en = lang === "en";
  return (
    <footer className="foot" id="footer">
      <div className="foot-top">
        <div className="foot-contact">
          <a className="foot-brand" href={localPath("/", lang)}>
            Café <i>de</i> Paris
          </a>
          <a href={localPath("/visit/", lang)}>{en ? "8 Karla Marksa Street, Minsk" : "Минск, ул. Карла Маркса, 8"}</a>
        </div>
        <nav className="foot-nav" aria-label={en ? "Footer navigation" : "Навигация в подвале"}>
          {localizedNav(lang).map(([url, label]) => (
            <a href={localPath(url, lang)} key={url}>
              {label}
            </a>
          ))}
        </nav>
        <div className="foot-book">
          <a className="btn btn-cream" href={bookingUrl(lang)} data-action="booking_click">
            {en ? "Book online" : "Забронировать онлайн"}
          </a>
          <a href={tel} data-action="phone_click">{phone}</a>
        </div>
      </div>
      <div className="foot-bottom">
        <div className="foot-social">
          <a href={instagram}>Instagram</a>
          <a href={telegram}>{en ? "Telegram channel" : "Telegram-канал"}</a>
        </div>
        {demo && (
          <p className="demo-note">
            {en ? "Presentation demo · Team and guest photographs come from the restaurant. Images of dishes and dinner for two were created from references." : "Демоверсия для презентации · Фотографии команды и гостей из материалов ресторана. Иллюстрации блюд и ужина вдвоём созданы по референсам"}
          </p>
        )}
      </div>
    </footer>
  );
}
