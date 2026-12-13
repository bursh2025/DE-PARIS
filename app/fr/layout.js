import RestaurantLayout, { icons } from "../_pages/RestaurantLayout";

export const metadata = { icons };
export default function FrenchLayout({ children }) {
  return <RestaurantLayout lang="fr">{children}</RestaurantLayout>;
}
