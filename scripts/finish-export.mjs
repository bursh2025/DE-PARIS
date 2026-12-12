import { writeFile } from "node:fs/promises";
await writeFile("out/.nojekyll", "");
if (process.env.INDEX_SITE === "1") {
  const root =
    new URL(process.env.SITE_URL).origin +
    (process.env.NEXT_PUBLIC_BASE_PATH || "");
  const routes = ["/", "/menu/", "/brunch/", "/rendez-vous/", "/visit/", "/gift/", "/catering/", "/bankets/", "/delivery/"];
  await writeFile(
    "out/sitemap.xml",
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      [...routes, ...routes.map(route => "/en" + route)]
        .map((route) => "<url><loc>" + root + route + "</loc></url>")
        .join("") +
      "</urlset>",
  );
}
