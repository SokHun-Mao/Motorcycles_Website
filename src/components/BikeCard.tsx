"use client";

import Link from "next/link";
import { ChevronRight, Heart, Send } from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { useSavedBikes } from "./SavedBikesProvider";
import {
  buildTelegramUrl,
  formatBikePrice,
  getConditionLabel,
  getPaperworkLabel,
} from "@/lib/i18n";
import type { Motorcycle, ShopSettings } from "@/lib/types";

const FALLBACK_SETTINGS: ShopSettings = {
  id: 1,
  shop_name: "Phnom Penh Moto Hub",
  telegram_username: "MotoCambodia_bot",
  phone_primary: null,
  facebook_url: null,
  google_maps_url: null,
  address_km: null,
  address_en: null,
  telegram_template:
    "សួស្តីបង! ខ្ញុំចាប់អារម្មណ៍ម៉ូតូនេះ៖\n• ម៉ូដែល: {title} ({year})\n• ស្ថានភាព: {condition} ({paperwork})\n• ពណ៌: {color}\n• តម្លៃ: {price}\n• Link: {url}",
  installment_widget_enabled: true,
  default_interest_rate_pct: 1.35,
  updated_at: "",
};

export function BikeCard({
  bike,
  settings = FALLBACK_SETTINGS,
}: {
  bike: Motorcycle;
  settings?: ShopSettings;
}) {
  const { locale, t } = useLocale();
  const { isSaved, toggleSaved } = useSavedBikes();
  const saved = isSaved(bike.id);

  const priceDisplay = formatBikePrice(
    bike.price_usd,
    bike.show_price,
    bike.price_label,
    locale
  );

  const siteBase =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const telegramHref = buildTelegramUrl({
    settings,
    bike,
    selectedColorName: "Default",
    bikeUrl: `${siteBase.replace(/\/$/, "")}/bikes/${bike.slug}`,
  });

  const handleTelegramClick = () => {
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "inquiry",
        motorcycleId: bike.id,
        channel: "telegram",
        sourcePage: "card",
      }),
    }).catch(() => {});
  };

  return (
    <div className="glass-card group flex flex-col overflow-hidden rounded-2xl p-3.5 text-center transition-all duration-200 hover:-translate-y-1 hover:border-[#cfa246] hover:shadow-md">
      {/* Clickable Image + Top-Right Favorite Heart */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#faf7f2]">
        <Link href={`/bikes/${bike.slug}`} className="block h-full w-full">
          {bike.primary_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={bike.primary_image_url}
              alt={bike.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-[#8a7967]">
              No Photo
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => toggleSaved(bike)}
          aria-label={saved ? "Remove from favorites" : "Save to favorites"}
          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/60 backdrop-blur-md transition ${
            saved
              ? "bg-white/90 text-red-500 shadow-sm"
              : "bg-black/30 text-white hover:bg-white/85 hover:text-red-500"
          }`}
        >
          <Heart className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Title, Condition, Gold Price & 2 Action Buttons */}
      <div className="mt-3 flex flex-1 flex-col items-center">
        <Link href={`/bikes/${bike.slug}`} className="w-full">
          <h3 className="line-clamp-1 text-sm font-bold text-[#2b2118] hover:text-[#9b6f1c]">
            {bike.title} ({bike.model_year})
          </h3>
        </Link>

        <p className="mt-1 text-[11px] text-[#7a6855]">
          {getConditionLabel(bike.condition, locale)} •{" "}
          {getPaperworkLabel(bike.paperwork, locale)}
          {bike.specs?.displacement_cc ? ` • ${bike.specs.displacement_cc}cc` : ""}
        </p>

        <div className="mt-2 text-base font-extrabold text-[#9b6f1c]">
          {priceDisplay}
        </div>

        <div className="mt-auto grid w-full grid-cols-2 gap-2 pt-3">
          <Link
            href={`/bikes/${bike.slug}`}
            className="inline-flex items-center justify-center gap-0.5 rounded-full border border-[#dfd0b3] bg-white/80 py-1.5 text-[11px] font-bold uppercase tracking-wide text-[#4a3b2c] transition hover:border-[#cfa246] hover:text-[#9b6f1c]"
          >
            <span>{t.viewDetails}</span>
            <ChevronRight className="h-3 w-3" />
          </Link>

          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleTelegramClick}
            className="btn-gold inline-flex items-center justify-center gap-1 rounded-full py-1.5 text-[11px] font-bold uppercase tracking-wide shadow-sm"
          >
            <Send className="h-3 w-3" />
            <span>Telegram</span>
          </a>
        </div>
      </div>
    </div>
  );
}
