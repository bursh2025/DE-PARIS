export const indexable = process.env.INDEX_SITE === "1";
const demo = new URL("https://bursh2025.github.io/cafe-de-paris-minsk/");
const publication = new URL(process.env.SITE_URL || demo.href);
// Local asset paths may follow the private repository name. Shares point to the public site.
const basePath = publication.origin === demo.origin && !indexable
  ? demo.pathname.slice(0, -1)
  : process.env.NEXT_PUBLIC_BASE_PATH || publication.pathname.replace(/\/$/, "");
export const absolute = (route) =>
  new URL(basePath + route, publication.origin).href;
const image = {
  url: absolute("/social/cafe-de-paris.jpg"),
  alt: "Café de Paris — французский ресторан в Минске",
};

export function pageMeta(title, description, route) {
  const url = absolute(route);
  return {
    title,
    description,
    robots: { index: indexable, follow: indexable },
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: "website",
      locale: "ru_BY",
      siteName: "Café de Paris",
      url,
      images: [{ ...image, type: "image/jpeg", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
