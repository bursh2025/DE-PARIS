"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useAnimate, useInView, useReducedMotion } from "motion/react";
import { path, tel } from "../lib/site";
import { useLocale } from "./Locale";
import Ruble from "./Ruble";
import "./french-specials.css";

const plates = [
  {
    title: "Бургундские улитки",
    short: "Эскарго",
    image: "cut-escargots",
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
    method: "В этой подаче сочетаются три текстуры: подрумяненные щупальца, воздушный мусс из сыра Грана Падано и гладкое пюре из батата. Ресторан представил её как блюдо недели.",
    sourceLabel: "Оригинальная публикация ресторана",
    methodHeading: "О подаче",
    en: {
      title: "Octopus with sweet potato",
      short: "Octopus",
      method: "Seared octopus, airy Grana Padano mousse and smooth sweet potato purée bring three distinct textures to the plate. The restaurant featured it as a dish of the week.",
      sourceLabel: "Original post from the restaurant",
      methodHeading: "On the plate",
    },
  },
];

function PortionPrice({ dish, lang }) {
  const en = lang === "en";
  if (dish.price == null) return <span className="special-price">{en ? "Dish of the week" : "Блюдо недели"}</span>;
  const portion = dish.portion
    ? (en ? dish.portion.replace(/шт\./g, "pieces") : dish.portion)
    : dish.grams + (en ? " g" : " г");
  return <span className="special-price">
    {portion}<span aria-hidden="true"> · </span>
    <strong>{dish.price} <Ruble lang={lang} /></strong>
  </span>;
}

export default function FrenchSpecials({ escargots }) {
  const lang = useLocale();
  const en = lang === "en";
  const menuPlates = en ? plates.map((p) => ({ ...p, ...p.en })) : plates;
  const dishes = [en ? { ...escargots, name: menuPlates[0].title } : escargots, {
    name: en ? "Octopus with Grana Padano mousse and sweet potato purée" : "Осьминог с муссом Грана Падано и пюре из батата",
    source: "https://t.me/CafeDeParis_by/840",
    price: null,
  }];
  const [selected, setSelected] = useState(0);
  const dialog = useRef(null);
  const [section, animate] = useAnimate();
  const visible = useInView(section, { once: true, amount: .16 });
  const reduced = useReducedMotion();
  const plate = menuPlates[selected], dish = dishes[selected];

  useEffect(() => {
    if (!visible || reduced) return;
    const reveal = animate([
      [".special-heading-line > span", { y: ["95%", "0%"] }, { at: 0, delay: i => i * .1 }],
      [".specials-copy p", { y: [18, 0], opacity: [.15, 1] }, { at: .18, duration: .65 }],
      [".plate-arrival", { y: [60, 0], scale: [.85, 1], opacity: [.1, 1] }, { at: .08, delay: i => i * .17 }],
      [".plate-rule", { scaleX: [0, 1] }, { at: .28, delay: i => i * .17 }],
      [".plate-line", { y: [14, 0], opacity: [.1, 1] }, { at: .35, delay: i => i * .17, duration: .6 }],
    ], { defaultTransition: { duration: .95, ease: [.18, .8, .18, 1] } });
    return () => reveal.cancel();
  }, [animate, reduced, visible]);

  function open(index) {
    setSelected(index);
    dialog.current.showModal();
  }

  return <section ref={section} className="french-specials" id="specials" aria-labelledby="essay-title">
    <div className="specials-copy">
      <h2 id="essay-title"><span className="special-heading-line"><span>{en ? "French" : "Французский"}</span></span>{" "}<span className="special-heading-line"><span><em>{en ? "specialities" : "эксклюзив"}</em></span></span></h2>
      <p>{en ? "Start with escargots, served hot in garlic and parsley butter. The chef pairs octopus with Grana Padano mousse and sweet potato purée." : "Начните с горячих эскарго в зелёном масле. Для осьминога шеф выбрал другой акцент — мусс из Грана Падано и сладкое пюре из батата."}</p>
      <button type="button" className="btn btn-line" aria-haspopup="dialog" onClick={() => open(0)}>{en ? "How we prepare them" : "Как готовят блюда"}</button>
    </div>
    {menuPlates.map((p, index) => <motion.button key={p.image} type="button" className="special-plate" aria-haspopup="dialog"
      initial={false} whileHover={reduced ? undefined : "hover"} whileTap={reduced ? undefined : "press"}
      aria-label={en ? "How we prepare " + dishes[index].name : "Как готовят блюдо «" + dishes[index].name + "»"} onClick={() => open(index)}>
      <span className="plate-arrival">
        <motion.img variants={{ hover: { y: -7, scale: 1.035, rotate: index ? 1 : -2 }, press: { scale: .98 } }}
          transition={{ type: "spring", stiffness: 200, damping: 23 }}
          src={path("/images/" + p.image + ".webp")} alt="" loading="lazy" decoding="async" />
      </span>
      <span className="plate-rule" aria-hidden="true" />
      <span className="plate-line"><span className="plate-name">{p.title}</span><PortionPrice dish={dishes[index]} lang={lang} /></span>
    </motion.button>)}
    <dialog className="special-dialog" ref={dialog} aria-labelledby="recipe-heading"
      onClick={e => { if (e.target === e.currentTarget) dialog.current.close(); }}>
      <div className="special-dialog-inner">
        <button className="special-close" type="button" aria-label={en ? "Close dialog" : "Закрыть окно"} onClick={() => dialog.current.close()}>×</button>
        <div className="recipe-image"><motion.img key={plate.image}
          initial={reduced ? false : { opacity: .2, scale: .92, rotate: -2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: .45, ease: [.2,.8,.2,1] }}
          src={path("/images/" + plate.image + ".webp")} alt="" /></div>
        <div className="recipe-info">
          <div className="recipe-switch" role="group" aria-label={en ? "Choose a dish" : "Выбрать блюдо"}>
            {menuPlates.map((p, index) => <button type="button" key={p.image} aria-pressed={selected === index}
              onClick={() => setSelected(index)}>{p.short}</button>)}
          </div>
          <div aria-live="polite">
            <h3 id="recipe-heading">{dish.name}</h3>
            <PortionPrice dish={dish} lang={lang} />
            <h4>{plate.methodHeading || (en ? "Preparation" : "Как готовят")}</h4>
            <p>{plate.method}</p>
            {dish.price == null && <p><a className="recipe-source" href={tel}>{en ? "Call for availability and price" : "Уточнить наличие и цену"}</a></p>}
            <a className="recipe-source" href={dish.source} target="_blank" rel="noreferrer">{plate.sourceLabel || (en ? "Restaurant menu, 14 June 2026" : "По меню ресторана от 14 июня 2026")}</a>
          </div>
        </div>
      </div>
    </dialog>
  </section>;
}
