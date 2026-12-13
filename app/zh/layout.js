import RestaurantLayout, { icons } from "../_pages/RestaurantLayout";

export const metadata = { icons };
export default function ChineseLayout({ children }) {
  return <RestaurantLayout lang="zh">{children}</RestaurantLayout>;
}
