"use client";
import { tr } from "../lib/messages";
import { useEffect, useState } from "react";

const storageKey = "cafe-de-paris-theme";

export default function ThemeSwitch({ lang, en }) {
  const [light, setLight] = useState(false);
  useEffect(() => {
    const sync = () => setLight(document.documentElement.dataset.theme === "light");
    sync();
    const onStorage = ({ key, newValue }) => {
      if (key !== storageKey) return;
      document.documentElement.dataset.theme = newValue === "light" ? "light" : "dark";
      sync();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  function toggle() {
    const theme = light ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    setLight(!light);
    try { localStorage.setItem(storageKey, theme); } catch {}
  }
  const label = en ? tr(lang, "Light theme") : "Светлая тема";
  return (
    <button className="theme-switch" type="button" aria-pressed={light} aria-label={label}
      title={label} onClick={toggle}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        {light ? <path d="M20 14.4A8.6 8.6 0 0 1 9.6 4a8.6 8.6 0 1 0 10.4 10.4Z"/> :
          <><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.2 2.2m11.2 11.2 2.2 2.2M4.2 19.8l2.2-2.2M17.6 6.4l2.2-2.2"/></>}
      </svg>
    </button>
  );
}
