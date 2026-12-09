import Home from "./Home";
import Menu from "./Menu";
import Brunch from "./Brunch";
import RendezVous from "./RendezVous";
import Visit from "./Visit";
import { pageMeta } from "../../lib/metadata";

const pages = {
  home: {
    component: Home,
    ru: ["Café de Paris — французский ресторан в Минске", "Меню, бранчи по выходным и столик для двоих на Карла Маркса, 8. Смотрите блюда и бронируйте стол онлайн."],
    en: ["Café de Paris | French Restaurant in Minsk", "Explore the menu, weekend brunch and dinner for two at 8 Karla Marksa Street in Minsk. Book a table online."],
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

export const sections = Object.keys(pages).filter(section => section !== "home");

export function metadataFor(section, lang) {
  const route = section === "home" ? "/" : "/" + section + "/";
  return pageMeta(...pages[section][lang], route, lang);
}

export function RestaurantPage({ section, lang }) {
  const Page = pages[section].component;
  return <Page lang={lang} />;
}
