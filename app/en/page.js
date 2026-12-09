import { metadataFor, RestaurantPage } from "../_pages/page-data";

export const metadata = metadataFor("home", "en");
export default function EnglishHome() {
  return <RestaurantPage section="home" lang="en" />;
}
