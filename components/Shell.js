"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { tel, phone, instagram, telegram, whatsapp, path } from "../lib/site";
import ThemeSwitch from "./ThemeSwitch";
import Icon from "./Icon";
import { bookingUrl, homePreviews, localizedNav, localPath } from "../lib/locale";
import { useLocale } from "./Locale";

function LanguageSwitch({ lang, links }) {
  const pathname = usePathname() || "/";
  const en = lang === "en";
  const target = en ? "ru" : "en";
  const current = pathname.replace(/^\/en(?=\/|$)/, "").replace(/\/?$/, "/");
  const route = homePreviews.includes(current) || links.some(([href]) => href === current) ? current : "/";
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
  const current = (usePathname() || "/").replace(/^\/en(?=\/|$)/, "").replace(/\/?$/, "/");
  const home = localPath(homePreviews.includes(current) ? current : "/", lang);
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
    const outside = e => {
      if (!e.target.closest(".mast")) setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  return (
    <header className={"mast" + (open ? " is-open" : "")}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div className="mast-row">
        <a
          href={home}
          aria-label={en ? "Café de Paris — home" : "Café de Paris — главная"}
          className="brand"
        >
          <Mark />
          <span className="brand-name">Café <i>de</i> Paris</span>
        </a>
        <nav className="nav-wide" aria-label={en ? "Main navigation" : "Основная навигация"}>
          {links.slice(0, 4).map(([url, label]) => (
            <a href={localPath(url, lang)} key={url} aria-current={current === url ? "page" : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <a className="mast-phone" href={tel} data-action="phone_click">{phone}</a>
        <a className="mast-book" href={bookingUrl(lang)} data-action="booking_click"
          aria-label={en ? "Book a table" : "Забронировать стол"}>
          <span className="mast-book-full">{en ? "Book a table" : "Забронировать стол"}</span>
          <span className="mast-book-short" aria-hidden="true">{en ? "Book" : "Бронь"}</span>
        </a>
        <LanguageSwitch lang={lang} links={links} />
        <ThemeSwitch en={en} />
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
          <span />
        </button>
      </div>
      <nav
        id="mobile-nav"
        className="nav-small"
        aria-label={en ? "Mobile navigation" : "Мобильная навигация"}
        hidden={!open}
        onClick={e => { if (e.target.closest("a")) setOpen(false); }}
      >
        <a href={home}>{en ? "Home" : "Главная"}</a>
        {links.map(([url, label]) => (
          <a key={url} href={localPath(url, lang)} aria-current={current === url ? "page" : undefined}>
            {label}
          </a>
        ))}
        <a href={home + "#interior"}>{en ? "Gallery" : "Галерея"}</a>
        <a href={bookingUrl(lang)} data-action="booking_click">{en ? "Book a table" : "Забронировать стол"}</a>
        <a href={tel}>{phone}</a>
        <div className="menu-socials">
          <a href={instagram}><img src={path("/images/tilda/instagram.webp")} alt="Instagram" width="22" height="22" /></a>
          <a href={whatsapp}><img src={path("/images/tilda/whatsapp.webp")} alt="WhatsApp" width="22" height="22" /></a>
          <a href={telegram}>Telegram</a>
        </div>
      </nav>
    </header>
  );
}
export function Footer() {
  const lang = useLocale();
  const en = lang === "en";
  const current = (usePathname() || "/").replace(/^\/en(?=\/|$)/, "").replace(/\/?$/, "/");
  const preview = homePreviews.includes(current);
  return (
    <footer className={preview ? "foot foot-preview" : "foot"} id="footer">
      <div className="foot-top">
        <div className="foot-contact">
          <a className="foot-brand" href={localPath(preview ? current : "/", lang)}>
            Café <i>de</i> Paris
          </a>
          {!preview && <a href={localPath("/visit/", lang)}>{en ? "8 Karla Marksa Street, Minsk" : "Минск, ул. Карла Маркса, 8"}</a>}
        </div>
        <nav className="foot-nav" aria-label={en ? "Footer navigation" : "Навигация в подвале"}>
          {localizedNav(lang).map(([url, label]) => (
            <a href={localPath(url, lang)} key={url}>
              {label}
            </a>
          ))}
        </nav>
        {!preview && <div className="foot-book">
          <a className="btn btn-cream" href={bookingUrl(lang)} data-action="booking_click">
            {en ? "Book online" : "Забронировать онлайн"}
          </a>
          <a href={tel} data-action="phone_click">{phone}</a>
        </div>}
      </div>
      <div className="foot-bottom">
        <div className="foot-social">
          <a href={instagram}><Icon name="instagram" size={17} />Instagram</a>
          <a href={telegram}><Icon name="telegram" size={17} />{en ? "Telegram channel" : "Telegram-канал"}</a>
          <a href={whatsapp}><Icon name="whatsapp" size={17} />WhatsApp</a>
        </div>
        <p className="foot-legal">{en ? "Sportunion-Delta LLC · Tax ID 191622119" : "ООО «Спортюнион-Дельта» · УНП 191622119"}<br/>
          {en ? "220030 Minsk, 8 Karla Marksa Street" : "220030, г. Минск, ул. Карла Маркса, д. 8"}</p>
      </div>
    </footer>
  );
}
