import menu from "../data/menu.json" with { type: "json" };
import english from "../data/menu-en.json" with { type: "json" };

// Keep the restaurant's source, price, weights and images in just one place.
// The original names double as keys so reordering either file changes nothing.
export const menuCategoryOrder = [
  "Закуски", "К столу", "Салаты", "Супы", "Паста", "Ризотто", "Рыба и морепродукты",
  "Мясо", "Выдержанное мясо", "Гарниры", "Десерты", "Бизнес-ланч", "Бранчи",
];
const ribbonCategories = ["Закуски", "Паста", "Салаты", "Мясо", "Десерты", "Ризотто", "Супы"];

function translate(dictionary, value) {
  if (value == null) return value;
  if (!Object.hasOwn(dictionary, value)) throw new Error("Missing English menu translation for " + value);
  return dictionary[value];
}

export function dishName(name, lang = "ru") {
  return lang === "en" ? (english.dishes[name] ?? name) : name;
}

export function categoryName(category, lang = "ru") {
  return lang === "en" ? translate(english.categories, category) : category;
}

const makeMenu = (lang) => menu.map((item) => ({
  ...item,
  nameKey: item.name,
  detail: lang === "en" ? item.detailEn : item.detail,
  categoryKey: item.category,
  deliveryPrice: item.priceContext === "Доставка",
  ...(lang === "en" && {
    name: translate(english.dishes, item.name),
    category: categoryName(item.category, lang),
    priceContext: translate(english.priceContexts, item.priceContext),
    ...(item.portion && { portion: translate(english.portions, item.portion) }),
  }),
}));

const menus = { ru: makeMenu("ru"), en: makeMenu("en") };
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
  return [dish.nameKey, [en, normalize([dish.nameKey, dish.categoryKey, menus.ru[i].detail].join(" ")), ...extra].join(" ")];
}));

export function menuMatchesQuery(dish, query) {
  const haystack = searchIndex.get(dish.nameKey);
  return normalize(query).split(/\s+/).filter(Boolean).every((part) => haystack.includes(part));
}

const prices = {
  en: new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 }),
  ru: new Intl.NumberFormat("ru-BY", { maximumFractionDigits: 2 }),
};
export const formatMenuPrice = (price, lang = "ru") => (prices[lang] ?? prices.ru).format(price);
