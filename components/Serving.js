"use client";
import { tr } from "../lib/messages";

import { useEffect, useRef, useState } from "react";
import { path } from "../lib/site";
import "./serving.css";

function Layer({ file, alt }) {
  const base = path("/images/hero/" + file);
  return (
    <picture className={"layer-" + file}>
      <source media="(max-width: 760px)" srcSet={base + "-sm.webp"} type="image/webp" />
      <source srcSet={base + ".webp"} type="image/webp" />
      <img src={base + ".png"} width="1536" height="1024" fetchPriority="high" alt={alt} />
    </picture>
  );
}

function FinishingTouch() {
  return (
    <div className="serving-finish" aria-hidden="true">
      <svg className="serving-steam" viewBox="0 0 160 120" fill="none">
        <path d="M37 118 C78 86 5 78 46 45 Q74 23 48 4" />
        <path d="M86 118 C37 86 124 66 84 34 Q66 19 88 0" />
        <path d="M110 118 C160 87 88 60 126 36 Q149 21 135 3" />
      </svg>
      {/* Bon appétit ! Each pen stroke follows the direction of handwriting. */}
      <svg className="serving-note" viewBox="0 0 345 106" fill="none">
        <path pathLength="1" d="M9 34 C-3 15 74 -1 68 18 C63 34 31 37 31 35 C36 29 73 35 57 51 C44 63 8 68 15 53 M44 16 Q32 35 23 64" />
        <path pathLength="1" d="M58 50 C63 44 74 34 80 38 C72 32 56 60 68 60 C80 60 90 34 82 35 C74 36 83 54 99 37 L88 59 Q117 25 112 40 C110 47 94 72 124 49" />
        <path pathLength="1" d="M159 42 C162 24 126 57 139 60 Q145 62 160 38 C150 56 151 70 177 38 L151 83 C158 66 185 28 191 38 C196 46 169 68 169 57 C181 60 195 47 205 38 L179 83 C185 67 212 28 219 38 C225 46 198 68 197 57 C206 59 221 52 228 46 C247 27 214 42 222 57 Q229 67 257 34 Q270 13 266 17 C254 27 234 88 277 38 C260 65 270 70 301 29 L307 17 C291 36 270 83 310 47" />
        <path pathLength="1" d="M230 29 L242 19 M243 33 L272 30 M282 27 L284 24 M284 33 L315 29 M337 11 Q323 31 317 48 M313 57 L312 59" />
        <path pathLength="1" d="M44 94 Q159 70 293 79 Q241 83 226 91" />
      </svg>
    </div>
  );
}

export default function Serving({ lang, en }) {
  const scene = useRef(null);
  const [phase, setPhase] = useState("loading");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const element = scene.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let active = true;
    function onScroll() {
      if (window.scrollY < 16) return;
      setScrolled(true);
      if (element.dataset.phase === "entering") {
        for (const animation of element.getAnimations({ subtree: true })) {
          animation.updatePlaybackRate(2);
        }
      }
      window.removeEventListener("scroll", onScroll);
    }
    function finish() {
      if (reduced.matches) setPhase("served");
    }
    finish();
    onScroll();
    if (window.scrollY < 16) window.addEventListener("scroll", onScroll, { passive: true });
    reduced.addEventListener("change", finish);

    // Keep the two layers in sync even when the network delivers one late.
    const layers = Array.from(element.querySelectorAll("img"));
    Promise.all(layers.map(img => img.decode())).then(() => {
      if (active) setPhase(reduced.matches || window.scrollY > 16 ? "served" : "entering");
    }).catch(() => {
      if (active) setPhase("fallback");
    });
    return () => {
      active = false;
      window.removeEventListener("scroll", onScroll);
      reduced.removeEventListener("change", finish);
    };
  }, []);

  if (phase === "fallback") {
    return (
      <picture className="dish-in-hand">
        <img className="serving-fallback" src={path("/images/tilda/plate.webp")}
          alt={en ? tr(lang, "A waiter presenting a plate of fish") : "Официант подаёт тарелку с рыбой"} />
      </picture>
    );
  }
  return (
    <div ref={scene} className="dish-in-hand" data-phase={phase} data-scrolled={scrolled}>
      <div className="serving-stage" onAnimationEnd={event => {
        if (event.animationName === "serving-weight") setPhase("served");
      }}>
        <Layer file="plate-hand" alt={en ? tr(lang, "A white-gloved hand holding a porcelain plate") : "Рука в белой перчатке держит фарфоровую тарелку"} />
        <div className="serving-shadow" />
        <Layer file="dish" alt={en ? tr(lang, "Seared fish with purée, asparagus and pea shoots") : "Рыба с золотистой корочкой, пюре, спаржей и побегами гороха"} />
        <FinishingTouch />
      </div>
    </div>
  );
}
