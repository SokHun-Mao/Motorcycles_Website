import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BikeDetailClient } from "@/components/BikeDetailClient";
import { formatBikePrice } from "@/lib/i18n";
import {
  getMotorcycleDetailBySlug,
  getShopSettings,
} from "@/lib/queries";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [detail, settings] = await Promise.all([
    getMotorcycleDetailBySlug(slug).catch(() => null),
    getShopSettings(),
  ]);

  if (!detail) {
    return { title: "Motorcycle Not Found" };
  }

  const { bike } = detail;
  const price = formatBikePrice(
    bike.price_usd,
    bike.show_price,
    bike.price_label,
    "en"
  );
  const title = `${bike.title} (${bike.model_year}) — ${price}`;
  const description =
    bike.notes_en ||
    bike.notes_km ||
    `${bike.brand_name} ${bike.title} (${bike.model_year}) available at ${settings.shop_name}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: bike.primary_image_url ? [{ url: bike.primary_image_url }] : [],
    },
  };
}

export default async function BikeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [detail, settings] = await Promise.all([
    getMotorcycleDetailBySlug(slug),
    getShopSettings(),
  ]);

  if (!detail) {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const canonicalUrl = `${baseUrl.replace(/\/$/, "")}/bikes/${detail.bike.slug}`;

  return (
    <BikeDetailClient
      bike={detail.bike}
      relatedBikes={detail.related}
      settings={settings}
      canonicalUrl={canonicalUrl}
    />
  );
}
