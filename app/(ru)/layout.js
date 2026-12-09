import RestaurantLayout, { icons } from "../_pages/RestaurantLayout";

export const metadata = { icons };
export default function RussianLayout({ children }) {
  return <RestaurantLayout lang="ru">{children}</RestaurantLayout>;
}
