import { metadataFor, RestaurantPage } from "../_pages/page-data";

export const metadata = metadataFor("home", "ru");
export default function RussianHome() {
  return <RestaurantPage section="home" lang="ru" />;
}
