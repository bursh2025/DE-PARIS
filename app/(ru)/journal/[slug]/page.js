import { articlePath, issueDate, Story } from "../../../../components/Journal";
import { absolute, indexable } from "../../../../lib/metadata";
import articles from "../../../../data/journal.json";

export const dynamicParams = false;
export const generateStaticParams = () => articles.map(({ slug }) => ({ slug }));
async function articleFor(params) {
  const { slug } = await params;
  return articles.find(item => item.slug === slug);
}

export async function generateMetadata({ params }) {
  const a = await articleFor(params);
  const title = a.title + " — Café de Paris";
  const url = absolute(articlePath(a));
  const images = [{ url: absolute(a.image), alt: a.alt }];
  return {
    title, description: a.description, alternates: { canonical: url },
    robots: { index: indexable, follow: indexable, "max-image-preview": "large" },
    openGraph: { type: "article", url, title, description: a.description, publishedTime: issueDate, images, locale: "ru_BY", siteName: "Café de Paris" },
    twitter: { card: "summary_large_image", title, description: a.description, images },
  };
}

export default async function ArticlePage({ params }) {
  const a = await articleFor(params);
  const organization = { "@type": "Organization", name: "Café de Paris", url: absolute("/") };
  const schema = {
    "@context": "https://schema.org", "@type": "BlogPosting", inLanguage: "ru",
    headline: a.title, description: a.description, image: absolute(a.image),
    mainEntityOfPage: absolute(articlePath(a)), datePublished: issueDate, dateModified: issueDate,
    author: organization, publisher: organization, articleSection: a.category,
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <Story article={a} />
  </>;
}
