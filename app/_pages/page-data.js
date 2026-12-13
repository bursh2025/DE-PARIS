import { translateCopy } from "../../lib/messages";
import Home from "./Home";
import HomePreview from "./HomePreview";
import { homePreviews } from "../../lib/locale";
import Menu from "./Menu";
import Brunch from "./Brunch";
import RendezVous from "./RendezVous";
import Visit from "./Visit";
import Delivery from "./Delivery";
import { Gift, Catering, Banquets } from "./Services";
import { pageMeta } from "../../lib/metadata";

const pages = {
  gift: {
    component: Gift,
    ru: ["Подарочный сертификат — Café de Paris, Минск", "Закажите электронный или физический сертификат от 100 BYN. Действует три месяца со дня покупки."],
    en: ["Gift Certificates | Café de Paris, Minsk", "Choose a printed or digital gift certificate from BYN 100, valid for three months from purchase."],
  },
  catering: {
    component: Catering,
    ru: ["Кейтеринг в Минске — Café de Paris", "Фуршеты, банкеты и кофе-брейки на вашей площадке. Подберите меню и запросите расчёт для мероприятия."],
    en: ["Event Catering in Minsk | Café de Paris", "Receptions, seated dinners and coffee breaks at your venue. Explore menus and request an individual estimate."],
  },
  bankets: {
    component: Banquets,
    ru: ["Банкеты и аренда залов — Café de Paris, Минск", "Сравните залы, вместимость и минимальные депозиты. Обсудите меню для свадьбы, юбилея или корпоративного ужина."],
    en: ["Banquets and Private Dining | Café de Paris, Minsk", "Explore the dining rooms, capacities and minimum deposits. Plan a wedding, birthday or company dinner."],
  },
  delivery: {
    component: Delivery,
    ru: ["Доставка — Café de Paris, Минск", "Закажите блюда Café de Paris в Минске с доставкой Яндекс Ultima."],
    en: ["Delivery | Café de Paris, Minsk", "Order Café de Paris dishes in Minsk with Yandex Ultima delivery."],
  },
  home: {
    component: Home,
    ru: ["Café de Paris — французский ресторан в Минске", "Меню и бронирование столика на Карла Маркса, 8. Подарочные сертификаты, выездной кейтеринг, банкеты и доставка Café de Paris."],
    en: ["Café de Paris | French Restaurant in Minsk", "Explore the menu and book a table at 8 Karla Marksa Street. Find gift certificates, event catering, private dining and delivery."],
  },
  menu: {
    component: Menu,
    ru: ["Меню и цены — Café de Paris, Минск", "Французская кухня на Карла Маркса, 8. Меню по категориям, порции и опубликованные цены в белорусских рублях."],
    en: ["Menu and Prices | Café de Paris, Minsk", "Browse the menu by category, with portion sizes and published prices in Belarusian rubles."],
  },
  brunch: {
    component: Brunch,
    ru: ["Бранчи в Минске по выходным — Café de Paris", "Суббота и воскресенье с 10:00 до 16:00. Крок-мадам, крок-месье и блюда бранча на Карла Маркса, 8."],
    en: ["Weekend Brunch in Minsk | Café de Paris", "Saturday and Sunday from 10:00 to 16:00. Croque madame, croque monsieur and more at 8 Karla Marksa Street."],
  },
  "rendez-vous": {
    component: RendezVous,
    ru: ["Ужин для двоих и предложение руки и сердца — Café de Paris", "Камерный вечер в Минске. Выберите стол для двоих и заранее обсудите с администратором детали предложения руки и сердца."],
    en: ["Dinner for Two and Proposals | Café de Paris, Minsk", "Book a table for two and discuss the details of your proposal with the restaurant in advance."],
  },
  visit: {
    component: Visit,
    ru: ["Контакты и маршрут — Café de Paris на Карла Маркса, 8", "Адрес, телефон, часы работы и маршрут к ресторану в центре Минска от метро Площадь Ленина."],
    en: ["Directions and Opening Hours | Café de Paris, Minsk", "Find the restaurant at 8 Karla Marksa Street. See the entrance, opening hours and directions from Ploshcha Lienina metro station."],
  },
};

const previews = homePreviews.map(route => route.slice(1, -1));
export const sections = [...Object.keys(pages).filter(section => section !== "home"), ...previews];

export function metadataFor(section, lang) {
  if (previews.includes(section)) {
    return { ...pageMeta(...translateCopy(lang, pages.home[lang === "ru" ? "ru" : "en"]), "/", lang), robots: { index: false, follow: false } };
  }
  const route = section === "home" ? "/" : "/" + section + "/";
  return pageMeta(...translateCopy(lang, pages[section][lang === "ru" ? "ru" : "en"]), route, lang);
}

export function RestaurantPage({ section, lang }) {
  if (previews.includes(section)) return <HomePreview lang={lang} variant={section} />;
  const Page = pages[section].component;
  return <Page lang={lang} />;
}
