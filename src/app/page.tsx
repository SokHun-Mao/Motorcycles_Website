import { HomeClient } from "@/components/HomeClient";
import {
  getActiveBrands,
  getActiveCategories,
  getFeaturedMotorcycles,
  getShopSettings,
  queryCatalogMotorcycles,
} from "@/lib/queries";

export const revalidate = 60;

export default async function HomePage() {
  const [featuredBikes, catalogResult, categories, brands, settings] =
    await Promise.all([
      getFeaturedMotorcycles(8),
      queryCatalogMotorcycles({ limit: 48, offset: 0 }),
      getActiveCategories(),
      getActiveBrands(),
      getShopSettings(),
    ]);

  return (
    <HomeClient
      featuredBikes={featuredBikes}
      allBikes={catalogResult.items}
      categories={categories}
      brands={brands}
      settings={settings}
    />
  );
}
