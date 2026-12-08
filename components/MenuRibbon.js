"use client";
import { useState } from "react";
import { path } from "../lib/site";
export default function MenuRibbon({ dishes }) {
  const [paused,setPaused] = useState(false);
  return <aside className="dish-ribbon" aria-label="Блюда меню">
    <div className="ribbon-window"><div className={"ribbon-track" + (paused ? " paused" : "")}>
      {[0,1].map(copy => <div className="ribbon-copy" aria-hidden={!!copy} key={copy}>
        {dishes.map(name => <a tabIndex={copy ? -1 : 0} key={name} href={path("/menu/")+"?dish="+encodeURIComponent(name)+"#carte"}>{name}</a>)}
      </div>)}
    </div></div>
    <button type="button" aria-label={paused ? "Продолжить движение строки" : "Приостановить движение строки"} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "▶" : "Ⅱ"}</button>
  </aside>;
}
