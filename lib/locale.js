import { book, nav, path } from "./site";
import { tr } from "./messages";

export const localeKey = "cafe-de-paris-language";
export const homePreviews = ["/home-a/", "/home-b/"];
export const languages = { ru: "Русский", en: "English", fr: "Français", zh: "简体中文" };
export const localeRoute = (route, lang) => !lang || lang === "ru" ? route : "/" + lang + route;
export const localPath = (route, lang) => path(localeRoute(route, lang));
export const bookingUrl = (lang) => lang && lang !== "ru" ? book + "?lang=en" : book;

const englishNavigation = ["Menu", "Brunch", "Dinner for two", "Find us", "Gift certificates", "Catering", "Banquets", "Delivery"];
export const localizedNav = (lang) => lang && lang !== "ru"
  ? nav.map(([route], index) => [route, tr(lang, englishNavigation[index])])
  : nav;

export const preferredLocaleScript = `
(() => {
  const url = new URL(location.href);
  const base = ${JSON.stringify(path(""))};
  const key = ${JSON.stringify(localeKey)};
  const requested = url.searchParams.get("lang");
  const supported = ${JSON.stringify(Object.keys(languages))};
  if (supported.includes(requested)) {
    try { localStorage.setItem(key, requested); } catch { return; }
    url.searchParams.delete("lang");
    history.replaceState(history.state, "", url);
    return;
  }
  const route = url.pathname.slice(base.length).replace(/\\/?$/, "/");
  if (!${JSON.stringify(["/", ...homePreviews, ...nav.map(([route]) => route)])}.includes(route)) return;
  let language;
  try { language = localStorage.getItem(key); } catch {}
  if (!supported.includes(language)) {
    language = (navigator.languages?.length ? navigator.languages : [navigator.language])
      .map(value => value?.toLowerCase().split("-")[0])
      .find(value => supported.includes(value));
  }
  if (language && language !== "ru") {
    url.pathname = base + "/" + language + route;
    location.replace(url);
  }
})();
`;
