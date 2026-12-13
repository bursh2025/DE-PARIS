export function minskDate() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Minsk" }).format(new Date());
}

const occasion = [
  ["corporate", "Корпоратив", "Corporate event"],
  ["coffee", "Кофе-брейк", "Coffee break"],
  ["birthday", "День рождения или частный праздник", "Birthday or private party"],
  ["wedding", "Свадьба", "Wedding"],
  ["other", "Другое", "Other"],
];
const format = [
  ["buffet", "Фуршет", "Standing reception"],
  ["banquet", "Банкет", "Seated dinner"],
  ["coffee", "Кофе-брейк", "Coffee break"],
  ["custom", "Нужна помощь с выбором", "Help me choose"],
];

export function orderFields(section, en = false) {
  const name = { key: "name", label: en ? "Your name" : "Ваше имя", autoComplete: "name", maxLength: 80 };
  const phone = { key: "phone", label: en ? "Phone" : "Телефон", type: "tel", autoComplete: "tel", placeholder: "+375 29…", maxLength: 30 };
  const date = { key: "date", label: en ? "Event date" : "Дата события", type: "date", min: minskDate() };
  const guests = { key: "guests", label: en ? "Guests" : "Число гостей", type: "number", min: 1 };
  const comments = { key: "comments", label: en ? "Additional details" : "Пожелания", type: "textarea", optional: true, wide: true, maxLength: 1000 };
  const event = { key: "occasion", label: en ? "Occasion" : "Событие", options: occasion };
  const contact = [name, phone, comments];
  switch (section) {
    case "rendez-vous":
      return [
        name, phone,
        { ...date, label: en ? "Dinner date" : "Дата ужина" },
        { key: "time", label: en ? "Minsk time" : "Время в Минске", type: "time" },
        { key: "wishes", type: "multiple", label: en ? "Preferences" : "Пожелания", optional: true, options: [
          ["window", "У окна", "Window table"],
          ["quiet", "В тихом месте", "Quiet spot"],
          ["flowers", "Букет заранее", "Flowers in advance"],
          ["dessert", "Десерт по знаку", "Dessert on cue"],
          ["surprise", "Сохранить сюрприз", "Keep it a surprise"],
        ] },
        { ...comments, label: en ? "Other requests" : "Другие пожелания" },
      ];
    case "gift":
      return [
        { key: "amount", label: en ? "Value, BYN" : "Номинал, BYN", type: "number", min: 100, step: 0.01, placeholder: en ? "From 100" : "От 100" },
        { key: "method", label: en ? "Delivery method" : "Способ получения", compact: en ? "Delivery" : "Получение", options: [
          ["email", "Электронный на почту", "Digital · email"],
          ["pickup", "Заберу в ресторане", "Printed · collection"],
          ["courier", "Доставка курьером", "Printed · courier"],
        ] },
        name, phone,
        { key: "email", label: "Email", type: "email", autoComplete: "email", wide: true, maxLength: 254 },
        comments,
      ];
    case "bankets":
      return [
        date, { key: "time", label: en ? "Start time" : "Время начала", type: "time" },
        { ...guests, max: 200 },
        { key: "room", label: en ? "Dining room" : "Зал", options: [
          ["choose", "Помогите выбрать", "Help me choose"],
          ["lounge", "Лаунж", "Lounge"],
          ["columns", "Колонны", "Columns"],
          ["main", "Основной зал", "Main dining room"],
          ["exclusive", "Весь ресторан", "Exclusive hire"],
        ] },
        { ...event, optional: true, wide: true },
        ...contact,
      ];
    case "catering":
      return [
        event, { key: "format", label: en ? "Service style" : "Формат", options: format },
        { key: "when", label: en ? "When" : "Когда", options: [
          ["exact", "Знаю точную дату", "Specific date"],
          ["week", "В ближайшую неделю", "Within a week"],
          ["month", "В ближайший месяц", "Within a month"],
          ["quarter", "Через 1–3 месяца", "In 1–3 months"],
          ["later", "Позже трёх месяцев", "Later than 3 months"],
          ["unknown", "Пока не определились", "Undecided"],
        ] },
        date,
        { ...guests, optional: true },
        { key: "budget", label: en ? "Budget, BYN" : "Бюджет, BYN", options: [
          ["under2", "До 2 000", "Under 2,000"],
          ["2to5", "2 000–5 000", "2,000–5,000"],
          ["5to10", "5 000–10 000", "5,000–10,000"],
          ["over10", "Больше 10 000", "Over 10,000"],
          ["unknown", "Нужен расчёт", "Please advise"],
        ] },
        { key: "hookah", label: en ? "Hookah service" : "Кальянный сервис", compact: en ? "Hookah" : "Кальян", options: [
          ["no", "Нет", "No"], ["yes", "Да", "Yes"], ["unknown", "Обсудим", "To discuss"],
        ] },
        { key: "venue", label: en ? "Venue" : "Площадка", optional: true, maxLength: 160 },
        ...contact,
      ];
    default: return [];
  }
}

export function visibleFields(section, values, en) {
  return orderFields(section, en).filter(field =>
    section !== "catering" || field.key !== "date" || values.when === "exact")
    .map(field => section === "catering" && values.when !== "exact" && field.key === "venue"
      ? { ...field, wide: true } : field);
}

export function validateOrder(section, values, en = false) {
  const errors = {};
  const data = {};
  for (const field of visibleFields(section, values, en)) {
    const { key, options, type, min, max } = field;
    if (type === "multiple") {
      const selected = values[key] ?? [];
      if (!Array.isArray(selected) || selected.some(id => !options.some(([code]) => code === id))) {
        errors[key] = en ? "Check your preferences" : "Проверьте пожелания";
      } else if (selected.length) {
        data[key] = options.map(([id]) => id).filter(id => selected.includes(id));
      }
      continue;
    }
    const value = typeof values[key] === "string" ? values[key].trim() : "";
    if (!value) {
      if (!field.optional) errors[key] = en ? "Required field" : "Заполните поле";
      continue;
    }
    if (value.length > (field.maxLength || 40) || (options && !options.some(([id]) => id === value))) {
      errors[key] = en ? "Check this value" : "Проверьте значение";
    } else if (type === "tel" && (!/^\+?[\d\s()–-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, "")))) {
      errors[key] = en ? "Enter a phone number with 7–15 digits" : "Введите номер из 7–15 цифр";
    } else if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors[key] = en ? "Check your email address" : "Проверьте адрес почты";
    } else if (type === "date" && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < min ||
      !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10) !== value)) {
      errors[key] = en ? "Choose today or a later date" : "Укажите сегодняшнюю или будущую дату";
    } else if (type === "time" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
      errors[key] = en ? "Check the time" : "Проверьте время";
    } else if (type === "number") {
      const valid = key === "amount" ? /^\d+(\.\d{1,2})?$/.test(value) : /^\d+$/.test(value);
      if (!valid || Number(value) < min || Number(value) > (max ?? Number.MAX_SAFE_INTEGER)) {
        errors[key] = key === "amount" ? (en ? "Minimum value is BYN 100" : "Минимальный номинал — 100 BYN")
          : (en ? "Enter a whole number" : "Укажите целое число") + (max ? " (1–200)" : " (≥ 1)");
      }
    }
    data[key] = value;
  }
  if (section === "rendez-vous" && !errors.date && !errors.time) {
    const weekday = new Date(data.date).getUTCDay();
    const opening = weekday === 0 || weekday === 6 ? "10:00" : "12:00";
    const now = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Minsk", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).format(new Date());
    if (data.time < opening) {
      errors.time = en ? "We open at " + opening : "В этот день открываемся в " + opening;
    } else if (data.date === minskDate() && data.time <= now) {
      errors.time = en ? "Choose a later time" : "Выберите более позднее время";
    }
  }
  return { data, errors };
}
