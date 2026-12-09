import RestaurantLayout, { icons } from "../_pages/RestaurantLayout";

export const metadata = { icons };
export default function EnglishLayout({ children }) {
  return <RestaurantLayout lang="en">{children}</RestaurantLayout>;
}
