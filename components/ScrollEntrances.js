"use client";

import { animate, frame, stagger } from "motion";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const ease = [0.19, 0.81, 0.24, 1];
const entrances = {
  heading: {
    selector: "h1, h2, .foot-brand",
    frames: {
      opacity: [0.32, 1],
      transform: ["translateY(.32em) rotate(1.2deg)", "translateY(0) rotate(0deg)"],
      clipPath: ["inset(-18% -5% 29% -5%)", "inset(-18% -5% -20% -5%)"],
    },
    duration: 0.86,
  },
  label: {
    selector: ".kicker, .facts small, .visit-hours h3, .menu-fold summary > span",
    frames: { opacity: [0.4, 1], transform: ["translateX(-11px)", "translateX(0)"] },
    duration: 0.59,
  },
  copy: {
    selector: ".story-sub, .lead-text, .prose p, .facts > div > :last-child, .visit-copy .street, .visit-hours dl, .foot-top > div",
    frames: { opacity: [0.43, 1], transform: ["translateY(15px)", "translateY(0)"] },
    duration: 0.69,
    delay: 0.085,
  },
  photograph: {
    selector: ".people-grid picture, .card-image picture, .moment > picture, .dish-preview img",
    frames: {
      opacity: [0.55, 1],
      clipPath: ["inset(0 13% 10% 0)", "inset(0 0% 0% 0)"],
    },
    duration: 0.91,
  },
  rule: {
    selector: ".rail-controls .rule",
    frames: { transform: ["scaleX(.18)", "scaleX(1)"] },
    duration: 0.82,
  },
  dissolve: {
    // Interactive tracks, maps and controls keep their geometry throughout.
    selector: ".story-stage, .visit-map, .menu-strip-rail, .ribbon-window, .menu-filters, .story-content .actions, .mini-book .btn, .map-links, .demo-note",
    frames: { opacity: [0.46, 1] },
    duration: 0.74,
  },
};

const beat = stagger(0.07);

export default function ScrollEntrances() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const targets = new WeakMap();
    const active = new Set();
    const blocks = document.querySelectorAll(
      "#content > :is(section, aside, .facts):not(.restaurant-cover, .hero, #specials), .service-section, .service-inquiry, body > footer",
    );

    function play(elements, name) {
      const { frames, duration, delay = 0 } = entrances[name];
      const properties = Object.keys(frames);
      const originalStyles = elements.map((el) => properties.map((key) => el.style[key]));
      elements.forEach((el) => { el.dataset.sectionEntrance = name; });
      const playback = animate(elements, frames, {
        duration,
        ease,
        delay: (index, total) => delay + beat(Math.min(index, 3), total),
      });

      function release() {
        if (!active.delete(finish)) return;
        elements.forEach((el, i) => {
          properties.forEach((key, j) => { el.style[key] = originalStyles[i][j]; });
          delete el.dataset.sectionEntrance;
        });
      }
      function finish() {
        playback.complete();
        frame.postRender(release);
      }
      active.add(finish);
      playback.then(() => frame.postRender(release));
    }

    const observer = new IntersectionObserver((entries) => {
      const batches = new Map();
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (preference.matches || target.matches(":focus-within") || target.closest(":target")) continue;
        const group = targets.get(target);
        if (!batches.has(group)) batches.set(group, []);
        batches.get(group).push(target);
      }
      batches.forEach((elements, group) => play(elements, group.name));
    });

    blocks.forEach((block) => {
      Object.entries(entrances).forEach(([name, { selector }]) => {
        const group = { name };
        block.querySelectorAll(selector).forEach((el) => {
          targets.set(el, group);
          observer.observe(el);
        });
      });
    });

    function finishAll() { active.forEach((finish) => finish()); }
    preference.addEventListener("change", finishAll);
    window.addEventListener("beforeprint", finishAll);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", finishAll);
      window.removeEventListener("beforeprint", finishAll);
      finishAll();
    };
  }, [pathname]);

  return null;
}
