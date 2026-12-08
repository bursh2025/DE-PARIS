"use client";
import { useState } from "react";
import { GalleryDialog } from "./Gallery";
import Photo from "./Photo";
import people from "../data/people.json";
import "./people.css";

function PeopleGrid({ id, title, items }) {
  const [active, setActive] = useState(null);
  return (
    <section className="people-grid-section section-pad" id={id} aria-labelledby={id + "-name"}>
      <h2 id={id + "-name"}>{title}</h2>
      <div className="people-grid">
        {items.map((shot, index) => (
          <button key={shot.file} type="button" aria-label={"Увеличить фото: " + shot.alt} onClick={() => setActive(index)}>
            <Photo shot={shot} />
          </button>
        ))}
      </div>
      {active !== null && <GalleryDialog items={items} initial={active} onClose={() => setActive(null)} />}
    </section>
  );
}

export function Team() {
  return <PeopleGrid id="team" title={<>Люди <em>Café de Paris</em></>} items={people.team} />;
}

export function Guests() {
  return <PeopleGrid id="guests" title={<>Гости <em>на Маркса</em></>} items={people.guests} />;
}
