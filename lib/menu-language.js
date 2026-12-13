import menu from "../data/menu.json" with { type: "json" };
import english from "../data/menu-en.json" with { type: "json" };

import french from "../data/menu-fr.json" with { type: "json" };
import chinese from "../data/menu-zh.json" with { type: "json" };

const dictionaries = { en: english, fr: french, zh: chinese };

// Keep the restaurant's source, price, weights and images in just one place.
// The original names double as keys so reordering either file changes nothing.
export const menuCategoryOrder = [
  "Закуски", "К столу", "Салаты", "Супы", "Паста", "Ризотто", "Рыба и морепродукты",
  "Мясо", "Выдержанное мясо", "Гарниры", "Десерты", "Бизнес-ланч", "Бранчи",
];
const ribbonCategories = ["Закуски", "Паста", "Салаты", "Мясо", "Десерты", "Ризотто", "Супы"];

function translate(dictionary, value) {
  if (value == null) return value;
  if (!Object.hasOwn(dictionary, value)) throw new Error("Missing menu translation for " + value);
  return dictionary[value];
}

export function dishName(name, lang = "ru") {
  return dictionaries[lang] ? (dictionaries[lang].dishes[name] ?? name) : name;
}

export function categoryName(category, lang = "ru") {
  if (lang === "ru" && category === "Мясо") return "Горячие блюда из мяса";
  if (lang === "ru" && category === "Рыба и морепродукты") return "Горячие блюда из рыбы";
  return dictionaries[lang] ? translate(dictionaries[lang].categories, category) : category;
}

const minskClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Minsk", weekday: "short", hour: "2-digit", hourCycle: "h23",
});

export function isLunchTime(date = new Date()) {
  const parts = Object.fromEntries(minskClock.formatToParts(date).map(({ type, value }) => [type, value]));
  return parts.weekday !== "Sat" && parts.weekday !== "Sun" && parts.hour >= 12 && parts.hour < 16;
}

const makeMenu = (lang) => menu.map((item) => ({
  ...item,
  nameKey: item.name,
  detail: lang === "ru" ? item.detail : item.detailEn && (dictionaries[lang].details?.[item.detailEn] ?? item.detailEn),
  categoryKey: item.category,
  deliveryPrice: item.priceContext === "Доставка",
  ...(dictionaries[lang] && {
    name: translate(dictionaries[lang].dishes, item.name),
    category: categoryName(item.category, lang),
    priceContext: translate(dictionaries[lang].priceContexts, item.priceContext),
    ...(item.portion && { portion: translate(dictionaries[lang].portions, item.portion) }),
  }),
}));

const menus = { ru: makeMenu("ru"), en: makeMenu("en"), fr: makeMenu("fr"), zh: makeMenu("zh") };
export const getMenu = (lang = "ru") => menus[lang] ?? menus.ru;
export const getRibbonDishes = (lang = "ru") => ribbonCategories
  .map((key) => getMenu(lang).find((dish) => dish.categoryKey === key)?.name)
  .filter(Boolean);

function normalize(value) {
  return value.toLowerCase().replaceAll("ё", "е")
    .normalize("NFD").replace(/(\p{Script=Latin})\p{M}+/gu, "$1").normalize("NFC")
    .replace(/[’'-]/g, " ").trim();
}

// Basic vocabulary aliases let visitors search in either language, without accents.
const aliases = [
  [/prawn/g, "shrimp"], [/escargot/g, "snail"], [/rocket/g, "arugula"],
  [/courgette/g, "zucchini"], [/omelette/g, "omelet"], [/yoghurt/g, "yogurt"],
  [/mushroom/g, "mushrooms"], [/porcini/g, "porcini mushrooms"], [/starters/g, "appetizers"],
];
const searchIndex = new Map(menus.en.map((dish, i) => {
  const en = normalize([dish.name, dish.category, dish.detail].join(" "));
  const extra = aliases.filter(([a]) => en.search(a) !== -1).map(([pattern, alias]) => en.replace(pattern, alias));
  const localized = [menus.fr[i], menus.zh[i]].map(item => normalize([item.name, item.category, item.detail].join(" ")));
  return [dish.nameKey, [en, ...localized, normalize([dish.nameKey, dish.categoryKey, menus.ru[i].detail].join(" ")), ...extra].join(" ")];
}));

export function menuMatchesQuery(dish, query) {
  const haystack = searchIndex.get(dish.nameKey);
  return normalize(query).split(/\s+/).filter(Boolean).every((part) => haystack.includes(part));
}

const prices = {
  fr: new Intl.NumberFormat("fr-FR"),
  zh: new Intl.NumberFormat("zh-CN"),
  en: new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 }),
  ru: new Intl.NumberFormat("ru-BY", { maximumFractionDigits: 2 }),
};
export const formatMenuPrice = (price, lang = "ru") => (prices[lang] ?? prices.ru).format(price);
