import { metadataFor, RestaurantPage } from "../_pages/page-data";

export const metadata = metadataFor("home", "fr");
export default function FrenchHome() {
  return <RestaurantPage section="home" lang="fr" />;
}
