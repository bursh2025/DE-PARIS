import { path } from "../lib/site";
export default function NotFound() {
  return (
    <section className="error-page">
      <p className="kicker">404</p>
      <h1>Страница не найдена</h1>
      <a className="btn btn-cream" href={path("/")}>
        На главную
      </a>
    </section>
  );
}
