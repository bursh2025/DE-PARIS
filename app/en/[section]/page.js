import { metadataFor, RestaurantPage, sections } from "../../_pages/page-data";

export const dynamicParams = false;
export const generateStaticParams = () => sections.map(section => ({ section }));

export async function generateMetadata({ params }) {
  return metadataFor((await params).section, "en");
}

export default async function EnglishPage({ params }) {
  return <RestaurantPage section={(await params).section} lang="en" />;
}
