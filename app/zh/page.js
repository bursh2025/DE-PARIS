import { metadataFor, RestaurantPage } from "../_pages/page-data";

export const metadata = metadataFor("home", "zh");
export default function ChineseHome() {
  return <RestaurantPage section="home" lang="zh" />;
}
