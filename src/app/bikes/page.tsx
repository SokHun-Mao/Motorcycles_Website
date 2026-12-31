import { CatalogClient } from "@/components/CatalogClient";
import {
  getActiveBrands,
  getActiveCategories,
  getShopSettings,
  getStorefrontBootstrap,
  queryCatalogMotorcycles,
} from "@/lib/queries";

export const revalidate = 30;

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

  const hasFilters = Boolean(
    initialFilters.q ||
      initialFilters.brand ||
      initialFilters.category ||
      initialFilters.condition ||
      initialFilters.paperwork ||
      initialFilters.year ||
      initialFilters.minPrice ||
      initialFilters.maxPrice ||
      initialFilters.sort !== "newest"
  );

  const boot = await getStorefrontBootstrap();

  const [catalog, brands, categories, settings] = await Promise.all([
    !hasFilters && boot?.catalog
      ? Promise.resolve({
          items: boot.catalog.items.slice(0, 12),
          total: boot.catalog.total,
        })
      : queryCatalogMotorcycles({ ...initialFilters, limit: 12, offset: 0 }),
    boot?.brands ? Promise.resolve(boot.brands) : getActiveBrands(),
    boot?.categories ? Promise.resolve(boot.categories) : getActiveCategories(),
    boot?.settings ? Promise.resolve(boot.settings) : getShopSettings(),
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
