"use client";
import { useState } from "react";
import { localPath } from "../lib/locale";
import { dishName, getRibbonDishes } from "../lib/menu-language";
import { useLocale } from "./Locale";
export default function MenuRibbon({ dishes }) {
  const lang = useLocale();
  const en = lang === "en";
  const names = dishes ? dishes.map(name => dishName(name, lang)) : getRibbonDishes(lang);
  const [paused,setPaused] = useState(false);
  return <aside className="dish-ribbon" aria-label={en ? "Dishes on the menu" : "Блюда меню"}>
    <div className="ribbon-window"><div className={"ribbon-track" + (paused ? " paused" : "")}>
      {[0,1].map(copy => <div className="ribbon-copy" aria-hidden={!!copy} key={copy}>
        {names.map(name => <a tabIndex={copy ? -1 : 0} key={name} href={localPath("/menu/", lang)+"?dish="+encodeURIComponent(name)+"#carte"}>{name}</a>)}
      </div>)}
    </div></div>
    <button type="button" aria-label={en ? (paused ? "Resume the menu ticker" : "Pause the menu ticker") : (paused ? "Продолжить движение строки" : "Приостановить движение строки")} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "▶" : "Ⅱ"}</button>
  </aside>;
}
