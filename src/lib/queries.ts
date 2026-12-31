import { cache } from "react";
import type {
  Brand,
  Category,
  Motorcycle,
  ShopSettings,
} from "./types";

export function getBackendUrl(): string {
  const envBackend = process.env.BACKEND_URL?.trim();
  const isLocalBackend =
    envBackend?.includes("127.0.0.1") || envBackend?.includes("localhost");

  if (envBackend && !(process.env.VERCEL && isLocalBackend)) {
    return envBackend.replace(/\/$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://127.0.0.1:8000";
}

function getCandidateBackendUrls(): string[] {
  const urls: string[] = [];
  const envBackend = process.env.BACKEND_URL?.trim();
  const isLocalBackend =
    envBackend?.includes("127.0.0.1") || envBackend?.includes("localhost");

  if (envBackend && !(process.env.VERCEL && isLocalBackend)) {
    urls.push(envBackend.replace(/\/$/, ""));
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    urls.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    urls.push(process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, ""));
  }
  if (process.env.VERCEL_URL) {
    urls.push(`https://${process.env.VERCEL_URL}`);
  }
  if (!process.env.VERCEL) {
    urls.push("http://127.0.0.1:8000");
  }
  return Array.from(new Set(urls));
}

async function fetchBackend<T>(path: string, revalidateSeconds = 60): Promise<T> {
  const candidates = getCandidateBackendUrls();
  let lastError: unknown = null;

  for (const baseUrl of candidates) {
    try {
      const res = await fetch(`${baseUrl}${path}`, {
        next: revalidateSeconds > 0 ? { revalidate: revalidateSeconds } : undefined,
        cache: revalidateSeconds === 0 ? "no-store" : undefined,
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        return (await res.json()) as Promise<T>;
      }
      lastError = new Error(`Backend error ${res.status} for ${baseUrl}${path}`);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`All backend URLs failed for ${path}`);
}

export interface StorefrontBootstrap {
  settings: ShopSettings;
  brands: Brand[];
  categories: Category[];
  featured: Motorcycle[];
  catalog: { items: Motorcycle[]; total: number };
}

const DEFAULT_SETTINGS: ShopSettings = {
  id: 1,
  shop_name: "Phnom Penh Moto Hub",
  telegram_username: "MotoCambodia_bot",
  telegram_contact_username: "sokhun_MSH",
  phone_primary: "+855 12 345 678",
  facebook_url: null,
  tiktok_url: null,
  google_maps_url: null,
  address_km: "ភ្នំពេញ",
  address_en: "Phnom Penh, Cambodia",
  telegram_template:
    "សួស្តីបង! ខ្ញុំចាប់អារម្មណ៍ម៉ូតូនេះ៖\n• ម៉ូដែល: {title} ({year})\n• ពណ៌: {color}\n• តម្លៃ: {price}\n• Link: {url}",
  installment_widget_enabled: true,
  default_interest_rate_pct: 1.35,
  updated_at: "",
};

/**
 * Single consolidated backend request per render pass (deduped via React cache).
 * Eliminates multiple roundtrips for settings, brands, categories, featured, and catalog.
 */
export const getStorefrontBootstrap = cache(
  async (): Promise<StorefrontBootstrap | null> => {
    try {
      return await fetchBackend<StorefrontBootstrap>("/api/bootstrap", 60);
    } catch {
      return null;
    }
  }
);

export async function getShopSettings(): Promise<ShopSettings> {
  const boot = await getStorefrontBootstrap();
  if (boot?.settings) return boot.settings;
  try {
    return await fetchBackend<ShopSettings>("/api/settings", 60);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getActiveBrands(): Promise<Brand[]> {
  const boot = await getStorefrontBootstrap();
  if (boot?.brands) return boot.brands;
  return fetchBackend<Brand[]>("/api/brands", 60);
}

export async function getActiveCategories(): Promise<Category[]> {
  const boot = await getStorefrontBootstrap();
  if (boot?.categories) return boot.categories;
  return fetchBackend<Category[]>("/api/categories", 60);
}

export async function getFeaturedMotorcycles(limit = 8): Promise<Motorcycle[]> {
  const boot = await getStorefrontBootstrap();
  if (boot?.featured) return boot.featured.slice(0, limit);
  return fetchBackend<Motorcycle[]>(`/api/bikes/featured?limit=${limit}`, 60);
}

export interface CatalogFilterParams {
  q?: string;
  brand?: string;
  category?: string;
  condition?: string;
  paperwork?: string;
  year?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  limit?: number;
  offset?: number;
}

export async function queryCatalogMotorcycles(
  params: CatalogFilterParams
): Promise<{ items: Motorcycle[]; total: number }> {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.brand) sp.set("brand", params.brand);
  if (params.category) sp.set("category", params.category);
  if (params.condition) sp.set("condition", params.condition);
  if (params.paperwork) sp.set("paperwork", params.paperwork);
  if (params.year) sp.set("year", params.year);
  if (params.minPrice) sp.set("minPrice", params.minPrice);
  if (params.maxPrice) sp.set("maxPrice", params.maxPrice);
  if (params.sort) sp.set("sort", params.sort);
  sp.set("limit", String(params.limit ?? 12));
  sp.set("offset", String(params.offset ?? 0));

  return fetchBackend<{ items: Motorcycle[]; total: number }>(
    `/api/bikes?${sp.toString()}`,
    30
  );
}

export const getMotorcycleDetailBySlug = cache(
  async (
    slug: string
  ): Promise<{ bike: Motorcycle; related: Motorcycle[] } | null> => {
    const baseUrl = getBackendUrl();
    const res = await fetch(`${baseUrl}/api/bikes/${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (res.status === 404) return null;
    if (!res.ok) {
      throw new Error(`Backend error ${res.status} for /api/bikes/${slug}`);
    }
    return res.json() as Promise<{ bike: Motorcycle; related: Motorcycle[] }>;
  }
);
