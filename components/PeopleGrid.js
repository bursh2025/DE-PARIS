"use client";
import { tr } from "../lib/messages";

import { useState } from "react";
import { GalleryDialog } from "./Gallery";
import Photo from "./Photo";
import "./people.css";

export default function PeopleGrid({ id, title, items, lang }) {
  const [active, setActive] = useState(null);
  return (
    <section className="people-grid-section section-pad" id={id} aria-labelledby={id + "-name"}>
      <h2 id={id + "-name"}>{title}</h2>
      <div className="people-grid">
        {items.map((shot, index) => (
          <button key={shot.file} type="button" aria-haspopup="dialog" aria-label={(lang !== "ru" ? tr(lang, "Enlarge photo: ") : "Увеличить фото: ") + shot.alt} onClick={() => setActive(index)}>
            <Photo shot={shot} thumbnail />
          </button>
        ))}
      </div>
      {active !== null && <GalleryDialog items={items} initial={active} onClose={() => setActive(null)} />}
    </section>
  );
}
