import { tr } from "../../lib/messages";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/cyrillic-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/cormorant-garamond/cyrillic-500-italic.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/cyrillic-400.css";
import "../site.css";
import "../revisions.css";
import "../restaurant-theme.css";
import "../../components/entrances.css";
import { Header, Footer } from "../../components/Shell";
import FocusInput from "../../components/FocusInput";
import ScrollEntrances from "../../components/ScrollEntrances";
import { LocaleProvider } from "../../components/Locale";
import { absolute, indexable } from "../../lib/metadata";
import { bookingUrl, localeRoute, preferredLocaleScript } from "../../lib/locale";
import { instagram, path } from "../../lib/site";

export const icons = { icon: path("/brand-icon.png") };

export default function RestaurantLayout({ children, lang, notFound = false }) {
  const en = lang !== "ru";
  const restaurant = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: "Café de Paris",
    url: absolute(localeRoute("/", lang)),
    inLanguage: lang,
    address: {
      "@type": "PostalAddress",
      streetAddress: en ? tr(lang, "8 Karla Marksa Street") : "ул. Карла Маркса, 8",
      addressLocality: en ? tr(lang, "Minsk") : "Минск",
      addressCountry: "BY",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 53.896121,
      longitude: 27.553948,
    },
    telephone: "+375291291111",
    servesCuisine: en ? [lang === "zh" ? "法国菜" : lang === "fr" ? "Française" : "French", tr(lang, "Italian")] : ["Французская", "Итальянская"],
    openingHours: ["Mo-Fr 12:00-00:00", "Sa-Su 10:00-00:00"],
    hasMenu: absolute(localeRoute("/menu/", lang)),
    acceptsReservations: bookingUrl(lang),
    sameAs: [instagram],
  };
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        {!en && <link rel="stylesheet" href={path("/journal.css")} />}
        <FocusInput />
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('cafe-de-paris-theme')==='light')document.documentElement.dataset.theme='light'}catch{}" }} />
        {!notFound && <script dangerouslySetInnerHTML={{ __html: preferredLocaleScript }} />}
      </head>
      <body>
        <LocaleProvider lang={lang}>
          <a className="skip" href="#content">
            {en ? tr(lang, "Skip to content") : "Перейти к содержанию"}
          </a>
          {indexable && !notFound && (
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
          <Footer />
          <ScrollEntrances />
        </LocaleProvider>
      </body>
    </html>
  );
}
