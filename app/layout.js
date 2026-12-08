import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/cyrillic-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/cormorant-garamond/cyrillic-500-italic.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/cyrillic-400.css";
import "./site.css";
import "./revisions.css";
import "../components/entrances.css";
import { Header, Footer } from "../components/Shell";
import FocusInput from "../components/FocusInput";
import ScrollEntrances from "../components/ScrollEntrances";
import { absolute, indexable } from "../lib/metadata";
import { book, instagram, path } from "../lib/site";
export const metadata = { icons: { icon: path("/monogram.svg") } };
export default function Layout({ children }) {
  const restaurant = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: "Café de Paris",
    url: absolute("/"),
    address: {
      "@type": "PostalAddress",
      streetAddress: "ул. Карла Маркса, 8",
      addressLocality: "Минск",
      addressCountry: "BY",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 53.896121,
      longitude: 27.553948,
    },
    telephone: "+375291291111",
    servesCuisine: ["Французская", "Итальянская"],
    openingHours: ["Mo-Fr 12:00-00:00", "Sa-Su 10:00-00:00"],
    hasMenu: absolute("/menu/"),
    acceptsReservations: book,
    sameAs: [instagram],
  };
  return (
    <html lang="ru">
      <body>
        <FocusInput />
        <a className="skip" href="#content">
          Перейти к содержанию
        </a>
        {indexable && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(restaurant).replace(/</g, "\\u003c"),
            }}
          />
        )}
        <Header />
        <main id="content" tabIndex="-1">
          {children}
        </main>
        <Footer demo={!indexable} />
        <ScrollEntrances />
      </body>
    </html>
  );
}
