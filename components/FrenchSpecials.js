"use client";
import { tr, translateCopy } from "../lib/messages";

import { useEffect, useRef, useState } from "react";
import { useAnimate, useInView, useReducedMotion } from "motion/react";
import { path, tel } from "../lib/site";
import { useLocale } from "./Locale";
import useRailImages from "./useRailImages";
import Ruble from "./Ruble";
import "./french-specials.css";

const plates = [
  {
    title: "Бургундские улитки",
    short: "Эскарго",
    image: "cut-escargots",
    cover: "escargots",
    method: "Для эскарго по-бургундски мягкое сливочное масло смешивают с чесноком и рубленой петрушкой. Улиток укладывают в раковины, закрывают маслом и запекают. Подают горячими, пока масло ещё шипит.",
    en: {
      title: "Burgundy escargots",
      short: "Escargots",
      method: "Soft butter is mixed with garlic and chopped parsley. The snails are tucked into their shells, topped with the butter and baked. They come to the table hot, while the butter is still sizzling.",
    },
  },
  {
    title: "Осьминог с бататом",
    short: "Осьминог",
    image: "octopus-batata",
    cover: "octopus",
    method: "В этой подаче сочетаются три текстуры: подрумяненные щупальца, воздушный мусс из сыра Грана Падано и гладкое пюре из батата.",
    methodHeading: "О подаче",
    en: {
      title: "Octopus with sweet potato",
      short: "Octopus",
      method: "Seared octopus, airy Grana Padano mousse and smooth sweet potato purée bring three distinct textures to the plate.",
      methodHeading: "On the plate",
    },
  },
  {
    title: "Устрицы на льду",
    short: "Устрицы",
    image: "oysters",
    methodHeading: "За штуку",
    en: { title: "Oysters on ice", short: "Oysters", methodHeading: "Per oyster" },
  },
];

function PortionPrice({ dish, lang }) {
  const en = lang !== "ru";
  if (dish.price == null) return <span className="special-price">{en ? tr(lang, "Dish of the week") : "Блюдо недели"}</span>;
  const portion = dish.portion
    ? (en ? dish.portion.replace(/шт\./g, tr(lang, "pieces")) : dish.portion)
    : dish.grams + (en ? tr(lang, " g") : " г");
  return <span className="special-price">
    {portion}<span aria-hidden="true"> · </span>
    <strong>{dish.from && (en ? tr(lang, "from ") : "от ")}{dish.price} <Ruble lang={lang} /></strong>
  </span>;
}

export default function FrenchSpecials({ escargots, octopus, oysters }) {
  const lang = useLocale();
  const en = lang !== "ru";
  const menuPlates = en ? plates.map((p) => ({ ...p, ...translateCopy(lang, p.en) })) : plates;
  const dishes = [en ? { ...escargots, name: menuPlates[0].title } : escargots, {
    name: en ? tr(lang, "Octopus with Grana Padano mousse and sweet potato purée") : "Осьминог с муссом Грана Падано и пюре из батата",
    price: octopus.price,
    grams: octopus.grams,
  }, {
    name: menuPlates[2].title, portion: en ? tr(lang, "1 piece") : "1 шт.",
    price: Math.min(...oysters.map(item => item.price)), from: true,
  }];
  const [selected, setSelected] = useState(0);
  const dialog = useRef(null);
  const [section, animate] = useAnimate();
  const imagesReady = useRailImages(section);
  const visible = useInView(section, { once: true, amount: .16 });
  const reduced = useReducedMotion();
  const plate = menuPlates[selected], dish = dishes[selected];

  useEffect(() => {
    if (!visible || reduced) return;
    const reveal = animate([
      [".special-heading-line > span", { y: ["95%", "0%"] }, { at: 0, delay: i => i * .1 }],
      [".plate-arrival", { y: [60, 0], scale: [.85, 1], opacity: [.1, 1] }, { at: .08, delay: i => i * .17 }],
      [".plate-line", { y: [14, 0], opacity: [.1, 1] }, { at: .35, delay: i => i * .17, duration: .6 }],
    ], { defaultTransition: { duration: .95, ease: [.18, .8, .18, 1] } });
    return () => reveal.cancel();
  }, [animate, reduced, visible]);

  function open(index) {
    dialog.current.scrollTop = 0;
    setSelected(index);
    dialog.current.showModal();
  }

  return <section ref={section} className="french-specials" id="specials" aria-labelledby="essay-title">
    <div className="specials-copy">
      <h2 id="essay-title"><span className="special-heading-line"><span>{en ? tr(lang, "French") : "Французский"}</span></span>{" "}<span className="special-heading-line"><span><em>{en ? tr(lang, "specialities") : "эксклюзив"}</em></span></span></h2>
      <button type="button" className="btn btn-line" aria-haspopup="dialog" onClick={() => open(0)}>{en ? tr(lang, "How we prepare them") : "Как готовят блюда"}<span aria-hidden="true">↗</span></button>
    </div>
    {[2, 0, 1].map(index => {
      const p = menuPlates[index];
      const photo = p.cover || p.image;
      const cover = (
        <picture>
          <source media="(max-width:650px)" srcSet={path("/images/" + photo + "-sm.webp")} />
          <img src={path("/images/" + photo + ".webp")} alt="" loading="lazy" decoding="async" />
        </picture>
      );
      return <button key={p.image} type="button" className="special-plate" aria-haspopup="dialog"
      title={index === 2 ? (en ? tr(lang, "Oyster varieties and prices") : "Сорта и цены устриц") : en ? tr(lang, "How we prepare ") + dishes[index].name : "Как готовят блюдо «" + dishes[index].name + "»"} onClick={() => open(index)}>
      <span className="plate-arrival">
        {imagesReady ? cover : <noscript>{cover}</noscript>}
      </span>

      <span className="plate-line"><span className="plate-name">{p.title}</span><PortionPrice dish={dishes[index]} lang={lang} /></span>
    </button>;
    })}
    <dialog className="special-dialog" ref={dialog} aria-labelledby="recipe-heading"
      onClick={e => { if (e.target === e.currentTarget) dialog.current.close(); }}>
      <div className="special-dialog-inner">
        <button className="special-close" type="button" aria-label={en ? tr(lang, "Close dialog") : "Закрыть окно"} onClick={() => dialog.current.close()}>×</button>
        <div className="recipe-image" data-dish={plate.image}><img key={plate.image} loading="lazy" src={path("/images/" + plate.image + ".webp")} alt="" /></div>
        <div className="recipe-info">
          <div className="recipe-switch" role="group" aria-label={en ? tr(lang, "Choose a dish") : "Выбрать блюдо"}>
            {menuPlates.map((p, index) => <button type="button" key={p.image} aria-pressed={selected === index}
              onClick={() => setSelected(index)}>{p.short}</button>)}
          </div>
          <div aria-live="polite">
            <h3 id="recipe-heading">{dish.name}</h3>
            <PortionPrice dish={dish} lang={lang} />
            <h4>{plate.methodHeading || (en ? tr(lang, "Preparation") : "Как готовят")}</h4>
            {selected === 2 ? oysters.map(item => (
              <p className="oyster-price" key={item.name}>
                {en ? item.name.includes("Хасанская") ? tr(lang, "Khasanskaya No. 2") : tr(lang, "Fine de Claire No. 2") : item.name.replace("Устрица ", "")}
                <strong>{item.price} <Ruble lang={lang} /></strong>
              </p>
            )) : <p>{plate.method}</p>}
            {dish.price == null && <p><a className="recipe-source" href={tel}>{en ? tr(lang, "Call for availability and price") : "Уточнить наличие и цену"}</a></p>}
          </div>
        </div>
      </div>
    </dialog>
  </section>;
}
