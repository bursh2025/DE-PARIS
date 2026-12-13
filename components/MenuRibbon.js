"use client";
import { tr } from "../lib/messages";
import { localPath } from "../lib/locale";
import { dishName, getRibbonDishes } from "../lib/menu-language";
import { useLocale } from "./Locale";
export default function MenuRibbon({ dishes }) {
  const lang = useLocale();
  const en = lang !== "ru";
  const names = dishes ? dishes.map(name => dishName(name, lang)) : getRibbonDishes(lang);
  return <aside className="dish-ribbon" aria-label={en ? tr(lang, "Dishes on the menu") : "Блюда меню"}>
    <div className="ribbon-window"><div className="ribbon-track">
      {[0,1].map(copy => <div className="ribbon-copy" aria-hidden={!!copy} key={copy}>
        {names.map(name => <a tabIndex={copy ? -1 : 0} key={name} href={localPath("/menu/", lang)+"?dish="+encodeURIComponent(name)+"#carte"}>{name}</a>)}
      </div>)}
    </div></div>
  </aside>;
}
