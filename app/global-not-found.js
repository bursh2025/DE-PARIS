import RestaurantLayout from "./_pages/RestaurantLayout";
import { localPath } from "../lib/locale";

export const metadata = { title: "Страница не найдена · Café de Paris", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <RestaurantLayout lang="ru" notFound>
      <section className="error-page">
        <p className="kicker">404</p>
        <h1>Страница не найдена</h1>
        <p lang="en">Page not found</p>
        <div className="actions">
          <a className="btn btn-cream" href={localPath("/", "ru") + "?lang=ru"}>На главную</a>
          <a className="btn btn-glass" href={localPath("/", "en")} lang="en">English home</a>
          <a className="btn btn-glass" href={localPath("/", "fr")} lang="fr">Accueil</a>
          <a className="btn btn-glass" href={localPath("/", "zh")} lang="zh">中文首页</a>
        </div>
      </section>
    </RestaurantLayout>
  );
}
