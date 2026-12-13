import { tr, translateCopy } from "./messages";
const englishPhotos = {
  salon: ["The dining room at dusk", "Lanterns above tables set for dinner in a bright room with tall arched windows"],
  bar: ["At the bar", "Dark wood and glassware under the warm lights of the bar"],
  escargots: ["Burgundy escargots", "Snail shells filled with herb butter on a silver platter"],
  octopus: ["Octopus", "Golden seared octopus served with purée and herbs"],
  champagne: ["Champagne on ice", "A chilled bottle in a silver ice bucket"],
  occasion: ["A table for two", "An intimate table setting for two in the evening light"],
  brunch: ["Croque-madame", "A toasted French sandwich topped with a fried egg"],
  steak: ["Dry-aged beef", "Cuts of beef on the shelves of a dry-aging cabinet"],
  couple: ["An evening for two", "A couple at a table in the warm evening light of the restaurant"],
  oysters: ["Oysters on ice", "Freshly shucked oysters with lemon wedges on a bed of ice"],
  ravioli: ["Shrimp ravioli", "Wild shrimp and ricotta ravioli on a white plate"],
  ribeye: ["Ribeye steak", "A ribeye steak with a seared crust"],
  risotto: ["Porcini risotto", "Risotto with porcini mushrooms and truffle oil"],
  "creme-brulee": ["Crème brûlée", "A crème brûlée with a caramelized sugar crust and berries"],
  "day-salon": ["The dining room in daylight", "Sunlight falls across the parquet floor and pale chairs beneath glass lanterns by arched windows"],
  banquette: ["The banquette", "A row of set tables and bentwood chairs alongside an upholstered banquette"],
  "portrait-wall": ["The portrait wall", "A clock and black-and-white portraits at the entrance to the bar"],
  "late-dinner": ["Dinner for two", "Two guests talking at a table in the warm light of the dining room"],
};

const englishNotes = {
  "Французская классика": "French classics",
  "Морепродукты": "Seafood",
  "Мясо": "Meat",
  "Паста": "Pasta",
  "Горячие блюда": "Main courses",
  "Ризотто": "Risotto",
  "Десерты": "Desserts",
  "Бранчи по выходным": "Weekend brunch",
  "Винная карта": "Wine list",
  "Сервировка": "Table setting",
  "Детали вечера": "Evening details",
  "Интерьер": "Interior",
  "Бар": "Bar",
};

export const galleryLabels = {
  ru: {
    viewer: "Просмотр фотографий", fit: "Уместить", zoom: "Увеличить", close: "Закрыть",
    enlarge: "Увеличить фото: ", previous: "Назад", next: "Далее",
    previousFrame: "Предыдущий кадр", nextFrame: "Следующий кадр",
  },
  en: {
    viewer: "Photo viewer", fit: "Fit to screen", zoom: "Zoom in", close: "Close",
    enlarge: "Enlarge photo: ", previous: "Previous", next: "Next",
    previousFrame: "Previous photo", nextFrame: "Next photo",
  },
};

galleryLabels.fr = translateCopy("fr", galleryLabels.en);
galleryLabels.zh = translateCopy("zh", galleryLabels.en);

export function localizePhoto(photo, lang) {
  if (lang === "ru") return photo;
  const translation = englishPhotos[photo.file];
  const title = tr(lang, photo.titleEn ?? translation?.[0] ?? photo.title);
  const alt = tr(lang, photo.altEn ?? translation?.[1] ?? photo.alt);
  const note = tr(lang, photo.noteEn ?? englishNotes[photo.note] ?? photo.note);
  if (title === photo.title && alt === photo.alt && note === photo.note) return photo;
  return { ...photo, title, alt, note };
}
