"use client";

import Link from "next/link";
import { ChevronRight, Heart, Send } from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { useSavedBikes } from "./SavedBikesProvider";
import {
  buildTelegramUrl,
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
    <div className="glass-card group flex flex-col overflow-hidden rounded-xl p-2 text-center transition-transform duration-150 active:scale-[0.98] hover:border-[#cfa246] hover:shadow-md sm:rounded-2xl sm:p-3.5 sm:hover:-translate-y-1">
      {/* Clickable Image + Top-Right Favorite Heart */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#faf7f2] sm:rounded-xl">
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
          className={`absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-white/60 backdrop-blur-md transition sm:right-2.5 sm:top-2.5 sm:h-8 sm:w-8 ${
            saved
              ? "bg-white/90 text-red-500 shadow-sm"
              : "bg-black/30 text-white hover:bg-white/85 hover:text-red-500"
          }`}
        >
          <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill={saved ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Title, Condition, Gold Price & 2 Action Buttons */}
      <div className="mt-2 flex flex-1 flex-col items-center sm:mt-3">
        <Link href={`/bikes/${bike.slug}`} className="w-full">
          <h3 className="line-clamp-1 text-xs font-bold text-[#2b2118] hover:text-[#9b6f1c] sm:text-sm">
            {bike.title} ({bike.model_year})
          </h3>
        </Link>

        <p className="mt-0.5 line-clamp-1 text-[10px] text-[#7a6855] sm:mt-1 sm:text-[11px]">
          {getConditionLabel(bike.condition, locale)} •{" "}
          {getPaperworkLabel(bike.paperwork, locale)}
          {bike.specs?.displacement_cc ? ` • ${bike.specs.displacement_cc}cc` : ""}
        </p>

        <div className="mt-1 text-[11px] font-extrabold text-[#9b6f1c] sm:mt-2 sm:text-xs">
          {locale === "km" ? "តម្លៃផ្ញើតាម Telegram" : "Price via Telegram"}
        </div>

        <div className="mt-auto grid w-full grid-cols-2 gap-1 pt-2 sm:gap-2 sm:pt-3">
          <Link
            href={`/bikes/${bike.slug}`}
            className="inline-flex min-w-0 items-center justify-center gap-0.5 overflow-hidden rounded-full border border-[#dfd0b3] bg-white/80 px-1.5 py-1 text-[10px] font-bold text-[#4a3b2c] transition hover:border-[#cfa246] hover:text-[#9b6f1c] sm:py-1.5 sm:text-[11px] sm:uppercase sm:tracking-wide"
          >
            <span className="truncate">{t.viewDetails}</span>
            <ChevronRight className="hidden h-3 w-3 shrink-0 sm:inline" />
          </Link>

          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleTelegramClick}
            title={locale === "km" ? "ទទួលតម្លៃ និងព័ត៌មានតាម Telegram" : "Get price & details on Telegram"}
            className="btn-gold inline-flex min-w-0 items-center justify-center gap-1 overflow-hidden rounded-full px-1.5 py-1 text-[10px] font-bold shadow-sm sm:py-1.5 sm:text-[11px] sm:uppercase sm:tracking-wide"
          >
            <Send className="hidden h-3 w-3 shrink-0 sm:inline" />
            <span className="truncate">{locale === "km" ? "ទទួលតម្លៃ" : "Get Price"}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
