import { languages, localeRoute } from "../lib/locale";
import { absolute, indexable } from "../lib/metadata";
import { nav } from "../lib/site";
import articles from "../data/journal.json";

export const dynamic = "force-static";

export default function sitemap() {
  if (!indexable) return [];
  const routes = ["/", ...nav.map(([route]) => route)];
  return Object.keys(languages).flatMap(lang =>
    routes.map(route => ({ url: absolute(localeRoute(route, lang)) })),
  ).concat(["/journal/", ...articles.map(a => "/journal/" + a.slug + "/")].map(route => ({ url: absolute(route) })));
}
