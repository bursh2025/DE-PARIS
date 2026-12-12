import { book, nav, path } from "./site";

export const localeKey = "cafe-de-paris-language";
export const homePreviews = ["/home-a/", "/home-b/"];
export const localeRoute = (route, lang) => lang === "en" ? "/en" + route : route;
export const localPath = (route, lang) => path(localeRoute(route, lang));
export const bookingUrl = (lang) => lang === "en" ? book + "?lang=en" : book;

const englishNavigation = ["Menu", "Brunch", "Dinner for two", "Find us", "Gift certificates", "Catering", "Banquets", "Delivery"];
export const localizedNav = (lang) => lang === "en"
  ? nav.map(([route], index) => [route, englishNavigation[index]])
  : nav;

export const preferredLocaleScript = `
(() => {
  const url = new URL(location.href);
  const base = ${JSON.stringify(path(""))};
  const key = ${JSON.stringify(localeKey)};
  const requested = url.searchParams.get("lang");
  if (requested === "ru" || requested === "en") {
    try { localStorage.setItem(key, requested); } catch { return; }
    url.searchParams.delete("lang");
    history.replaceState(history.state, "", url);
    return;
  }
  const route = url.pathname.slice(base.length).replace(/\\/?$/, "/");
  if (!${JSON.stringify(["/", ...homePreviews, ...nav.map(([route]) => route)])}.includes(route)) return;
  let language;
  try { language = localStorage.getItem(key); } catch {}
  if (language !== "ru" && language !== "en") {
    language = (navigator.languages?.length ? navigator.languages : [navigator.language])
      .map(value => value?.toLowerCase().split("-")[0])
      .find(value => value === "ru" || value === "en");
  }
  if (language === "en") {
    url.pathname = base + "/en" + route;
    location.replace(url);
  }
})();
`;
