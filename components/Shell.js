"use client";
import { tr } from "../lib/messages";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { tel, phone, instagram, telegram, whatsapp, path } from "../lib/site";
import ThemeSwitch from "./ThemeSwitch";
import Icon from "./Icon";
import Wordmark from "./Wordmark";
import { bookingUrl, homePreviews, languages, localizedNav, localPath } from "../lib/locale";
import { useLocale } from "./Locale";

function LanguageSwitch({ lang, links }) {
  const pathname = usePathname() || "/";
  const menu = useRef(null);
  const current = pathname.replace(/^\/(?:en|fr|zh)(?=\/|$)/, "").replace(/\/?$/, "/");
  const route = homePreviews.includes(current) || links.some(([href]) => href === current) ? current : "/";
  const label = { ru: "Язык", en: "Language", fr: "Langue", zh: "语言" }[lang];
  useEffect(() => {
    const dismiss = event => {
      if (!menu.current?.open) return;
      if (event.key === "Escape") {
        menu.current.open = false;
        menu.current.querySelector("summary").focus();
      } else if (!menu.current.contains(event.target)) menu.current.open = false;
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, []);

  function switchLanguage(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const url = new URL(event.currentTarget.href);
    const currentURL = new URL(location.href);
    currentURL.searchParams.delete("lang");
    currentURL.searchParams.forEach((value, key) => url.searchParams.append(key, value));
    url.hash = currentURL.hash;
    location.assign(url);
  }

  return (
    <details ref={menu} className="language-picker">
      <summary className="lang-switch" aria-label={(lang === "zh" ? "中文" : lang.toUpperCase()) + " · " + label + " · " + languages[lang]}>
        {lang === "zh" ? "中文" : lang.toUpperCase()}<Icon name="chevron" size={12} />
      </summary>
      <div>
        {Object.entries(languages).map(([code, name]) =>
          <a key={code} href={localPath(route, code) + "?lang=" + code}
            hrefLang={code} lang={code} aria-current={lang === code ? "true" : undefined}
            onClick={switchLanguage}>{name}</a>
        )}
      </div>
    </details>
  );
}

export function Header() {
  const lang = useLocale();
  const en = lang !== "ru";
  const links = localizedNav(lang);
  const current = (usePathname() || "/").replace(/^\/(?:en|fr|zh)(?=\/|$)/, "").replace(/\/?$/, "/");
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
          aria-label={en ? tr(lang, "Café de Paris — home") : "Café de Paris — главная"}
          className="brand"
        >
          <Wordmark />
        </a>
        <nav className="nav-wide" aria-label={en ? tr(lang, "Main navigation") : "Основная навигация"}>
          {links.slice(0, 4).map(([url, label]) => (
            <a href={localPath(url, lang)} key={url} aria-current={current === url ? "page" : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <a className="mast-phone" href={tel} data-action="phone_click">{phone}</a>
        <a className="mast-book" href={bookingUrl(lang)} data-action="booking_click"
          aria-label={en ? tr(lang, "Book a table") : "Забронировать стол"}>
          <span className="mast-book-full">{en ? tr(lang, "Book a table") : "Забронировать стол"}</span>
          <span className="mast-book-short" aria-hidden="true">{en ? tr(lang, "Book") : "Бронь"}</span>
        </a>
        <LanguageSwitch lang={lang} links={links} />
        <ThemeSwitch lang={lang} en={en} />
        <button
          className="mobile-toggle"
          ref={toggle}
          type="button"
          aria-controls="mobile-nav"
          aria-expanded={open}
          aria-label={en ? (open ? tr(lang, "Close navigation") : tr(lang, "Open navigation")) : (open ? "Закрыть навигацию" : "Открыть навигацию")}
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
        aria-label={en ? tr(lang, "Mobile navigation") : "Мобильная навигация"}
        hidden={!open}
        onClick={e => { if (e.target.closest("a")) setOpen(false); }}
      >
        <a href={home}>{en ? tr(lang, "Home") : "Главная"}</a>
        {links.map(([url, label]) => (
          <a key={url} href={localPath(url, lang)} aria-current={current === url ? "page" : undefined}>
            {label}
          </a>
        ))}
        <a href={home + "#interior"}>{en ? tr(lang, "Gallery") : "Галерея"}</a>
        {!en && <a href={path("/journal/")}>Журнал</a>}
        <a href={bookingUrl(lang)} data-action="booking_click">{en ? tr(lang, "Book a table") : "Забронировать стол"}</a>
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
  const en = lang !== "ru";
  const current = (usePathname() || "/").replace(/^\/(?:en|fr|zh)(?=\/|$)/, "").replace(/\/?$/, "/");
  const preview = homePreviews.includes(current);
  return (
    <footer className={preview ? "foot foot-preview" : "foot"} id="footer">
      <div className="foot-top">
        <div className="foot-contact">
          <a className="foot-brand" href={localPath(preview ? current : "/", lang)}>
            <Wordmark />
          </a>
          {!preview && <a href={localPath("/visit/", lang)}>{en ? tr(lang, "8 Karla Marksa Street, Minsk") : "Минск, ул. Карла Маркса, 8"}</a>}
        </div>
        <nav className="foot-nav" aria-label={en ? tr(lang, "Footer navigation") : "Навигация в подвале"}>
          {localizedNav(lang).map(([url, label]) => (
            <a href={localPath(url, lang)} key={url}>
              {label}
            </a>
          ))}
          {!en && <a href={path("/journal/")}>Журнал</a>}
        </nav>
        {!preview && <div className="foot-book">
          <a className="btn btn-cream" href={bookingUrl(lang)} data-action="booking_click">
            {en ? tr(lang, "Book online") : "Забронировать онлайн"}
          </a>
          <a href={tel} data-action="phone_click">{phone}</a>
        </div>}
      </div>
      <div className="foot-bottom">
        <div className="foot-social">
          <a href={instagram}><Icon name="instagram" size={17} />Instagram</a>
          <a href={telegram}><Icon name="telegram" size={17} />{en ? tr(lang, "Telegram channel") : "Telegram-канал"}</a>
          <a href={whatsapp}><Icon name="whatsapp" size={17} />WhatsApp</a>
        </div>
        <p className="foot-legal">{en ? tr(lang, "Sportunion-Delta LLC · Tax ID 191622119") : "ООО «Спортюнион-Дельта» · УНП 191622119"}<br/>
          {en ? tr(lang, "220030 Minsk, 8 Karla Marksa Street") : "220030, г. Минск, ул. Карла Маркса, д. 8"}</p>
      </div>
    </footer>
  );
}
