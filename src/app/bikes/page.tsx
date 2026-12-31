import { CatalogClient } from "@/components/CatalogClient";
import {
  getActiveBrands,
  getActiveCategories,
  getShopSettings,
  queryCatalogMotorcycles,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const pick = (k: string) => {
    const v = sp[k];
    return typeof v === "string" ? v : "";
  };

  const initialFilters = {
    q: pick("q"),
    brand: pick("brand"),
    category: pick("category"),
    condition: pick("condition"),
    paperwork: pick("paperwork"),
    year: pick("year"),
    minPrice: pick("minPrice"),
    maxPrice: pick("maxPrice"),
    sort: pick("sort") || "newest",
  };

  const [catalog, brands, categories, settings] = await Promise.all([
    queryCatalogMotorcycles({ ...initialFilters, limit: 12, offset: 0 }),
    getActiveBrands(),
    getActiveCategories(),
    getShopSettings(),
  ]);

  return (
    <CatalogClient
      initialItems={catalog.items}
      initialTotal={catalog.total}
      brands={brands}
      categories={categories}
      initialFilters={initialFilters}
      settings={settings}
    />
  );
}
