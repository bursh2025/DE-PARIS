import { rm, writeFile } from "node:fs/promises";
await writeFile("out/.nojekyll", "");
if (process.env.INDEX_SITE !== "1") await rm("out/sitemap.xml", { force: true });
