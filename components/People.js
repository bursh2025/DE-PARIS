import { tr } from "../lib/messages";
import people from "../data/people.json";
import PeopleGrid from "./PeopleGrid";

const englishCaptions = {
  "people/team": "The restaurant team gathered beneath a red bow",
  "people/chef": "The chef plates a dish",
  "people/service": "Morning service in the dining room",
  "people/747-2": "A member of the team beside the portrait wall",
  "people/641-3": "A waiter sets the table",
  "people/703-0": "The kitchen team after dinner service",
  "people/562-1": "A chef prepares a hot dish",
  "people/326-0": "The team lays a table",
  "people/641-1": "Sparkling wine being poured",
  "people/626-4": "A chef at work in the kitchen",
  "people/626-9": "The team before the evening begins",
  "people/747-1": "The sommelier opens a bottle",
  "people/portraits": "A guest beside the portrait wall",
  "people/726-1": "Dancing in the dining room",
  "people/687-5": "Friends at an evening celebration",
  "people/bar-guest": "A guest at the bar",
  "people/475-2": "A guest on the summer terrace",
  "people/726-0": "A bride in the dining room",
  "people/395-2": "Guests on an evening out",
  "people/guests": "Tables in the dining room in the evening",
  "people/822-2": "A guest wearing sunglasses",
  "people/429-2": "Dinner on the open terrace",
  "people/579-5": "Guests at a celebration",
  "people/770-5": "Guests gathered around a festive table",
};

function photosFor(items, lang) {
  if (lang === "ru") return items;
  return items.map((shot) => {
    const caption = tr(lang, englishCaptions[shot.file] ?? shot.alt);
    return { ...shot, alt: caption, title: caption };
  });
}

export function peopleAlbums(lang) {
  return [people.team, people.guests].map(items =>
    photosFor(items, lang).map(shot => ({ ...shot, title: shot.alt })));
}

export function Team({ lang = "ru" }) {
  return <PeopleGrid id="team" lang={lang} title={<>{lang !== "ru" ? tr(lang, "The team at ") : "Люди "}<em>Café de Paris</em></>}
    items={photosFor(people.team, lang)} />;
}

export function Guests({ lang = "ru" }) {
  const en = lang !== "ru";
  return <PeopleGrid id="guests" lang={lang} title={<>{en ? tr(lang, "Our guests ") : "Гости "}<em>{en ? tr(lang, "on Karla Marksa") : "на Маркса"}</em></>}
    items={photosFor(people.guests, lang)} />;
}
