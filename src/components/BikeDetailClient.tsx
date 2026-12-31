"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  Maximize2,
  Send,
  X,
} from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { useSavedBikes } from "./SavedBikesProvider";
import { BikeCard } from "./BikeCard";
import {
  buildTelegramUrl,
  calculateMonthlyInstallment,
  formatBikePrice,
  getConditionLabel,
  getPaperworkLabel,
  getStockLabel,
} from "@/lib/i18n";
import type { Motorcycle, MotorcycleVariant, ShopSettings } from "@/lib/types";

export function BikeDetailClient({
  bike,
  relatedBikes,
  settings,
  canonicalUrl,
}: {
  bike: Motorcycle;
  relatedBikes: Motorcycle[];
  settings: ShopSettings;
  canonicalUrl: string;
}) {
  const { locale, t } = useLocale();
  const { isSaved, toggleSaved, recentBikes, addRecent } = useSavedBikes();
  const saved = isSaved(bike.id);
  const otherRecentBikes = recentBikes.filter((b) => b.id !== bike.id).slice(0, 4);
  const images = bike.images || [];
  const variants = bike.variants || [];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<MotorcycleVariant | null>(
    variants[0] || null
  );
  const [copied, setCopied] = useState(false);

  // Installment estimator state
  const [downPct, setDownPct] = useState(20);
  const [months, setMonths] = useState(12);
  const [includeInstallment, setIncludeInstallment] = useState(false);

  useEffect(() => {
    addRecent(bike);
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "view", motorcycleId: bike.id }),
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bike.id]);

  const handleSelectVariant = (v: MotorcycleVariant, vIdx: number) => {
    setSelectedVariant(v);
    if (images.length === 0) return;
    const matchedIdx = images.findIndex((img) => img.variant_id === v.id);
    if (matchedIdx !== -1) {
      setActiveImageIdx(matchedIdx);
    } else if (images.length > 1) {
      setActiveImageIdx(vIdx % images.length);
    }
  };
  const effectivePrice =
    selectedVariant?.price_override_usd ?? bike.price_usd ?? null;
  const priceDisplay = formatBikePrice(
    effectivePrice,
    bike.show_price,
    bike.price_label,
    locale
  );

  const selectedColorLabel = selectedVariant
    ? locale === "km"
      ? selectedVariant.color_name_km || selectedVariant.color_name_en
      : selectedVariant.color_name_en
    : "Default";

  const monthlyEst =
    effectivePrice && bike.show_price
      ? calculateMonthlyInstallment(
          effectivePrice,
          downPct,
          months,
          settings.default_interest_rate_pct
        )
      : 0;

  const installmentSummary =
    includeInstallment && monthlyEst > 0
      ? `• បង់រំលស់ប៉ាន់ស្មាន: កក់ ${downPct}% × ${months} ខែ (~$${monthlyEst}/ខែ)`
      : undefined;

  const telegramHref = buildTelegramUrl({
    settings,
    bike: { ...bike, price_usd: effectivePrice },
    selectedColorName: selectedColorLabel,
    bikeUrl: canonicalUrl,
    installmentSummary,
  });

  const trackInquiry = (
    channel: "telegram" | "copy_link" | "phone",
    sourcePage: string
  ) => {
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "inquiry",
        motorcycleId: bike.id,
        variantId: selectedVariant?.id || null,
        channel,
        sourcePage,
      }),
    }).catch(() => {});
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      trackInquiry("copy_link", "detail");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const specRows = [
    {
      label: t.specDisplacement,
      value: bike.specs.displacement_cc ? `${bike.specs.displacement_cc} cc` : null,
    },
    { label: t.specEngine, value: bike.specs.engine_type },
    { label: t.specCooling, value: bike.specs.cooling },
    { label: t.specTransmission, value: bike.specs.transmission },
    { label: t.specFuelSystem, value: bike.specs.fuel_system },
    { label: t.specFuelTank, value: bike.specs.fuel_tank_l },
    { label: t.specBrakes, value: bike.specs.brakes },
    { label: t.specKey, value: bike.specs.key_type },
    { label: t.specDashboard, value: bike.specs.dashboard },
    { label: t.specLighting, value: bike.specs.lighting },
    { label: t.specSeatHeight, value: bike.specs.seat_height_mm },
    { label: t.specWeight, value: bike.specs.weight_kg },
  ].filter((r) => Boolean(r.value));

  const notes =
    locale === "km"
      ? bike.notes_km || bike.notes_en
      : bike.notes_en || bike.notes_km;

  const activeImage = images[activeImageIdx]?.image_url || bike.primary_image_url;

  return (
    <div className="mx-auto max-w-[1560px] px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-16">
      <Link
        href="/bikes"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{t.backToCatalog}</span>
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-12">
        {/* Left: Image Gallery */}
        <div className="space-y-3 lg:col-span-7">
          <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
            {activeImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeImage}
                alt={bike.title}
                onClick={() => setLightboxOpen(true)}
                className="h-full w-full cursor-zoom-in object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">
                No Image
              </div>
            )}
            {activeImage && (
              <>
                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIdx((prev) =>
                          prev === 0 ? images.length - 1 : prev - 1
                        )
                      }
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/70"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIdx((prev) => (prev + 1) % images.length)
                      }
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/70"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <span className="absolute bottom-4 left-4 rounded-full border border-white/50 bg-black/55 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                      {activeImageIdx + 1} / {images.length}
                    </span>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/75"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Zoom</span>
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onMouseEnter={() => setActiveImageIdx(idx)}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition sm:h-20 sm:w-24 ${
                    idx === activeImageIdx
                      ? "border-[#cfa246] ring-2 ring-[#cfa246]/30"
                      : "border-white/80 opacity-75 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.image_url}
                    alt={img.alt_text || bike.title}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Summary & Actions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9b6f1c]">
                <span>{bike.brand_name}</span>
                <span className="text-[#cbb68e]">•</span>
                <span className="text-[#6b5844]">
                  {getConditionLabel(bike.condition, locale)} · {getPaperworkLabel(bike.paperwork, locale)}
                </span>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-bold backdrop-blur-md ${
                  bike.stock_status === "in_stock"
                    ? "border-emerald-200/80 bg-emerald-50/80 text-emerald-700"
                    : bike.stock_status === "coming_soon"
                    ? "border-[#e5c98b] bg-[#fdf6e4]/90 text-[#9b6f1c]"
                    : "border-[#dfd4be] bg-[#f5efe2]/90 text-[#6b5844]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    bike.stock_status === "in_stock"
                      ? "bg-emerald-500"
                      : bike.stock_status === "coming_soon"
                      ? "bg-[#cfa246]"
                      : "bg-slate-400"
                  }`}
                />
                {getStockLabel(bike.stock_status, locale)}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {bike.title} ({bike.model_year})
            </h1>

            <div className="mt-3 text-3xl font-black text-[#9b6f1c]">
              {priceDisplay}
            </div>

            {/* Color Variants */}
            {variants.length > 0 && (
              <div className="mt-5 border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>{t.colorVariants}</span>
                  <span className="text-slate-900">{selectedColorLabel}</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {variants.map((v, vIdx) => {
                    const active = selectedVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => handleSelectVariant(v, vIdx)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          active
                            ? "border-[#cfa246] bg-[#fdf6e4] text-[#9b6f1c] ring-1 ring-[#cfa246]"
                            : "border-[#e5d8bf] bg-white/70 text-[#4a3b2c] hover:bg-white"
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-slate-300"
                          style={{ backgroundColor: v.hex_code || "#CBD5E1" }}
                        />
                        <span>
                          {locale === "km"
                            ? v.color_name_km || v.color_name_en
                            : v.color_name_en}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Notes */}
            {notes && (
              <div className="mt-5 rounded-2xl border border-white/70 bg-white/55 p-4 text-sm leading-relaxed text-[#4a3b2c] backdrop-blur-md">
                <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[#9b6f1c]">
                  {t.shopNotes}
                </div>
                {notes}
              </div>
            )}

            {/* Primary CTA + Copy Link */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackInquiry("telegram", "detail")}
                className="btn-gold inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3.5 text-xs font-bold uppercase tracking-wider shadow-sm"
              >
                <Send className="h-4 w-4" />
                <span>{t.sendToTelegram}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#e3d4b7] bg-[#f5efe2] px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-[#2b2118] transition hover:bg-[#eadfc9]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span className="text-emerald-600">{t.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>{t.copyLink}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleSaved(bike)}
                aria-label={saved ? "Remove from favorites" : "Save to favorites"}
                className={`inline-flex items-center justify-center rounded-full border px-3.5 py-3.5 transition ${
                  saved
                    ? "border-red-200 bg-red-50 text-red-500"
                    : "border-[#e3d4b7] bg-white text-[#6b5844] hover:text-red-500"
                }`}
              >
                <Heart className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
              </button>
            </div>
          </div>

          {/* Optional Installment Estimator */}
          {settings.installment_widget_enabled &&
            effectivePrice !== null &&
            bike.show_price && (
              <div className="glass-panel rounded-3xl p-6">
                <div className="flex items-center gap-2 text-sm font-bold text-[#2b2118]">
                  <Calculator className="h-4 w-4 text-[#9b6f1c]" />
                  <span>{t.installmentTitle}</span>
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-medium text-[#6b5844]">
                      <span>{t.downPayment}</span>
                      <span className="font-bold text-[#2b2118]">
                        {downPct}% (${Math.round((effectivePrice * downPct) / 100).toLocaleString()})
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={50}
                      step={5}
                      value={downPct}
                      onChange={(e) => setDownPct(Number(e.target.value))}
                      className="mt-2 w-full accent-[#9b6f1c]"
                    />
                  </div>

                  <div>
                    <div className="text-xs font-medium text-[#6b5844]">
                      {t.months}
                    </div>
                    <div className="mt-2 grid grid-cols-5 gap-1.5">
                      {[6, 12, 18, 24, 36].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setMonths(m)}
                          className={`rounded-full py-1.5 text-xs font-bold transition ${
                            months === m
                              ? "btn-gold shadow-sm"
                              : "border border-[#e5d8bf] bg-white/70 text-[#4a3b2c] hover:bg-white"
                          }`}
                        >
                          {m}m
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-white/80 bg-white/60 px-4 py-3 backdrop-blur-md">
                    <span className="text-xs font-semibold text-[#5c4a38]">
                      {t.estMonthly}
                    </span>
                    <span className="text-xl font-black text-[#9b6f1c]">
                      ~${monthlyEst.toLocaleString()}
                      <span className="text-xs font-medium text-[#7a6855]">
                        /{locale === "km" ? "ខែ" : "mo"}
                      </span>
                    </span>
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#5c4a38]">
                    <input
                      type="checkbox"
                      checked={includeInstallment}
                      onChange={(e) => setIncludeInstallment(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#9b6f1c]"
                    />
                    <span>{t.includeInTelegram}</span>
                  </label>
                </div>
              </div>
            )}
        </div>
      </div>

      {/* Technical Specifications Table */}
      {specRows.length > 0 && (
        <section className="glass-panel mt-12 rounded-3xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">{t.techSpecs}</h2>
          <div className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {specRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between border-b border-slate-100 py-2.5 text-sm"
              >
                <span className="font-medium text-slate-500">{row.label}</span>
                <span className="font-semibold text-slate-900">{row.value}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related Motorcycles */}
      {relatedBikes.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-[#2b2118]">{t.relatedBikes}</h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {relatedBikes.map((rb) => (
              <BikeCard key={rb.id} bike={rb} settings={settings} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Motorcycles */}
      {otherRecentBikes.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-[#2b2118]">
            {locale === "km" ? "ម៉ូតូដែលទើបតែបានមើល" : "Recently Viewed"}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {otherRecentBikes.map((rb) => (
              <BikeCard key={rb.id} bike={rb} settings={settings} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e8decb] bg-[#fdfbf7]/95 px-4 py-2.5 shadow-[0_-6px_24px_rgba(155,111,28,0.12)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold text-[#5c4a38]">
              {bike.title}
            </div>
            <div className="text-base font-black text-[#9b6f1c]">{priceDisplay}</div>
          </div>
          <button
            type="button"
            onClick={() => toggleSaved(bike)}
            aria-label={saved ? "Remove from favorites" : "Save to favorites"}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
              saved
                ? "border-red-200 bg-red-50 text-red-500"
                : "border-[#e3d4b7] bg-white text-[#6b5844]"
            }`}
          >
            <Heart className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
          </button>
          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackInquiry("telegram", "sticky_bar")}
            className="btn-gold inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold uppercase tracking-wider shadow-sm"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{t.sendToTelegram}</span>
          </a>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Close lightbox"
          >
            <X className="h-6 w-6" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeImage}
            alt={bike.title}
            className="max-h-[90vh] max-w-full rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
