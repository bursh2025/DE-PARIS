"use client";
import { tr } from "../lib/messages";
import { useLocale } from "./Locale";

// Vector outline follows the supplied Belarusian ruble mark at any font size.
export default function Ruble({ lang } = {}) {
  const locale = useLocale();
  return (
    <svg
      className="ruble"
      role="img"
      aria-label={(lang ?? locale) !== "ru" ? tr(lang ?? locale, "Belarusian rubles") : "белорусских рублей"}
      viewBox="0 0 64 78"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M12 2h41v9H21v22h19c15 0 24 9 24 22S55 77 40 77H12V59H2v-9h10V2Zm9 40v8h21v9H21v9h19c9 0 15-5 15-13S49 42 40 42H21Z"
      />
    </svg>
  );
}
