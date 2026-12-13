import messages from "../data/translations.json";

// Keep the original English copy as the key. Never translate guest-entered values.
export function tr(lang, text, extras) {
  if (lang !== "fr" && lang !== "zh") return text;
  const pair = extras?.[text] ?? messages[text];
  return pair?.[lang === "fr" ? 0 : 1] ?? text;
}

export function translateCopy(lang, copy, extras) {
  if (lang !== "fr" && lang !== "zh") return copy;
  if (typeof copy === "string") return tr(lang, copy, extras);
  if (Array.isArray(copy)) return copy.map(value => translateCopy(lang, value, extras));
  if (!copy || typeof copy !== "object") return copy;
  return Object.fromEntries(Object.entries(copy).map(([key, value]) => [key, translateCopy(lang, value, extras)]));
}
