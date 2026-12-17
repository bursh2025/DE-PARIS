import articles from "../data/journal.json";
import links from "../data/journal-links.json";
import { path, book } from "../lib/site";

export const articlePath = a => "/journal/" + a.slug + "/";
export const issueDate = "2026-12-17";
const date = new Intl.DateTimeFormat("ru-RU", { dateStyle: "long", timeZone: "Europe/Minsk" }).format(new Date(issueDate));

function Cover({ article, large = false }) {
  const { image, alt } = article;
  return <picture className="jr-photo">
    <source media="(max-width: 640px)" srcSet={path(image.replace(".webp", "-sm.webp")) + " 1x, " + path(image) + " 2x"} />
    <img src={path(image)} alt={alt} loading={large ? "eager" : "lazy"} fetchPriority={large ? "high" : "auto"} />
  </picture>;
}

export function Stories({ items = articles }) {
  return <div className="jr-grid">
    {items.map(a => <a className="jr-card" href={path(articlePath(a))} key={a.slug} data-action="article_click">
      <Cover article={a} />
      <span className="jr-meta">{a.category} · <time dateTime={issueDate}>{date}</time></span>
      <h2>{a.title}</h2>
      <p>{a.description}</p>
    </a>)}
  </div>;
}

export function HomeJournal() {
  return <section className="jr jr-home" aria-label="Журнал">
    <div className="jr-head"><h2>Журнал</h2><a href={path("/journal/")}>Все статьи ↗</a></div>
    <Stories />
  </section>;
}

function inline(line) {
  return line.split(/(\*\*[^*\n]+\*\*|\[[^\]\n]+\]\(\/[a-z0-9/-]*\))/g).map((token, i) => {
    if (token.startsWith("**") && token.endsWith("**")) return <strong key={i}>{token.slice(2, -2)}</strong>;
    const link = token.match(/^\[(.+)\]\((\/[a-z0-9/-]*)\)$/);
    if (link && !link[2].startsWith("//")) return <a key={i} href={path(link[2])}>{link[1]}</a>;
    return token;
  });
}

export function Story({ article: a }) {
  const others = articles.filter(item => item.slug !== a.slug);
  return <div className="jr jr-page">
    <article>
      <header className="jr-intro">
        <a className="jr-meta" href={path("/journal/")}>← Журнал · {a.category}</a>
        <h1>{a.title}</h1>
        <p>{a.description}</p>
        <div className="jr-by">Команда Café de Paris · <time dateTime={issueDate}>{date}</time></div>
      </header>
      <Cover article={a} large />
      <div className="jr-text">
        {a.body.trim().split(/\n\s*\n/).map((line, i) => line.startsWith("## ")
          ? <h2 key={i}>{line.slice(3)}</h2> : <p key={i}>{inline(line)}</p>)}
        <div className="jr-actions">
          <a href={path(a.cta)}>{links[a.cta]}</a>
          <a href={book} data-action="booking_click">Забронировать стол</a>
        </div>
      </div>
    </article>
    <div className="jr-head"><h2>Читайте также</h2></div>
    <Stories items={others} />
  </div>;
}
