"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  ChevronRight,
  Clock,
  CreditCard,
  Gift,
  Headphones,
  RefreshCw,
  Send,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { getContactTelegramUrl } from "@/lib/i18n";
import { BikeCard } from "./BikeCard";
import type { Brand, Category, Motorcycle, ShopSettings } from "@/lib/types";

const CATEGORY_PHOTOS: Record<string, string> = {
  scooter:
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80",
  underbone:
    "https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=600&q=80",
  "big-bike":
    "https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=600&q=80",
  electric:
    "https://images.unsplash.com/photo-1558980664-2506fca6bfc2?auto=format&fit=crop&w=600&q=80",
  "second-hand":
    "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80",
};

const CATEGORY_SUBTITLES: Record<string, { km: string; en: string }> = {
  scooter: { km: "ផាសុកភាព • ទាន់សម័យ", en: "Stylish • Comfortable" },
  underbone: { km: "សន្សំសំចៃ • ធន់ល្អ", en: "Durable • Economical" },
  "big-bike": { km: "កម្លាំងខ្លាំង • ស្ព័រ", en: "Powerful • Sporty" },
  electric: { km: "ទំនើប • មិនប៉ះពាល់បរិស្ថាន", en: "Modern • Eco-Friendly" },
  "second-hand": { km: "គុណភាពខ្ពស់ • តម្លៃល្អ", en: "Inspected • Best Value" },
};

function BrandLogoMark({ brand }: { brand: Brand }) {
  if (brand.logo_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={brand.logo_url}
        alt={brand.name}
        className="h-9 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
      />
    );
  }

  switch (brand.slug) {
    case "honda":
      return (
        <span className="inline-flex items-center gap-2">
          <svg viewBox="0 0 36 28" className="h-7 w-9" aria-hidden="true">
            <path
              d="M4 21C10 15 21 9 33 5c-4 6-10 10-17 13l14 3H4z"
              fill="#CC0000"
            />
          </svg>
          <span className="text-xl font-black tracking-wider text-[#CC0000]">
            HONDA
          </span>
        </span>
      );
    case "yamaha":
      return (
        <span className="inline-flex items-center gap-2">
          <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
            <circle cx="16" cy="16" r="14" fill="#0B3B8C" />
            <path
              d="M16 5v22M7 21l18-10M25 21L7 11"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-xl font-black tracking-wider text-[#0B3B8C]">
            YAMAHA
          </span>
        </span>
      );
    case "suzuki":
      return (
        <span className="inline-flex items-center gap-2">
          <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
            <path
              d="M6 12l10-7 10 5-8 5 8 5-10 7-10-5 8-5-8-5z"
              fill="#E30613"
            />
          </svg>
          <span className="text-xl font-black tracking-wider text-[#003399]">
            SUZUKI
          </span>
        </span>
      );
    case "vespa":
      return (
        <span className="inline-flex items-center gap-2">
          <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
            <circle cx="16" cy="16" r="13" fill="#006B68" />
            <path
              d="M10 12h12v3c0 4-3 7-6 8-3-1-6-4-6-8v-3z"
              fill="#FFFFFF"
            />
          </svg>
          <span className="text-xl font-extrabold italic tracking-wide text-[#006B68]">
            Vespa
          </span>
        </span>
      );
    case "gpx":
      return (
        <span className="inline-flex items-center gap-1.5">
          <span className="rounded bg-[#D71920] px-2 py-0.5 text-lg font-black italic tracking-tight text-white">
            GPX
          </span>
        </span>
      );
    case "ktm":
      return (
        <span className="inline-flex items-center">
          <span className="rounded bg-[#FF6600] px-2.5 py-0.5 text-xl font-black italic tracking-wider text-white">
            KTM
          </span>
        </span>
      );
    default:
      return (
        <span className="text-lg font-black uppercase tracking-widest text-[#4a3b2c]">
          {brand.name}
        </span>
      );
  }
}

export function HomeClient({
  featuredBikes,
  allBikes,
  categories,
  brands,
  settings,
}: {
  featuredBikes: Motorcycle[];
  allBikes: Motorcycle[];
  categories: Category[];
  brands: Brand[];
  settings: ShopSettings;
}) {
  const { locale, t } = useLocale();
  const contactTgUrl = getContactTelegramUrl(settings);

  const heroSlides = [
    {
      id: "showroom-main",
      image: settings.hero_image_url || "/images/hero-showroom.jpg",
      eyebrow: locale === "km" ? "ប្រណិតភាព & គុណភាព" : "LUXURY & STYLE",
      titleTop:
        (locale === "km" ? settings.hero_title_km : settings.hero_title_en) ||
        (locale === "km" ? "បង្ហាញពី" : "DEFINE YOUR"),
      titleBottom:
        (locale === "km" ? settings.hero_title_km : settings.hero_title_en)
          ? ""
          : locale === "km"
          ? "ស្ទីលរបស់អ្នក"
          : "OWN RIDE",
      sub:
        (locale === "km"
          ? settings.hero_subtitle_km
          : settings.hero_subtitle_en) ||
        (locale === "km"
          ? "ជម្រើសដ៏ល្អឥតខ្ចោះសម្រាប់គ្រប់ដំណើរ"
          : "THE PERFECT CHOICE FOR EVERY JOURNEY"),
      href: "/bikes",
      cta: t.exploreCatalog,
    },
    ...featuredBikes.slice(0, 3).map((b) => ({
      id: b.id,
      image: b.primary_image_url || "/images/hero-showroom.jpg",
      eyebrow: `${b.brand_name || ""} • ${b.model_year}`,
      titleTop: b.title,
      titleBottom: t.contactForPrice,
      sub:
        (locale === "km" ? b.notes_km || b.notes_en : b.notes_en || b.notes_km) ||
        t.heroSubtitle,
      href: `/bikes/${b.slug}`,
      cta: t.viewDetails,
    })),
  ];

  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  useEffect(() => {
    if (heroPaused || heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [heroPaused, heroSlides.length]);

  const currentSlide = heroSlides[heroIndex] || heroSlides[0];

  const promoBike = featuredBikes[1] || featuredBikes[0];

  const trustItems = [
    {
      icon: BadgeCheck,
      title: locale === "km" ? "ម៉ូតូសុទ្ធ ១០០%" : "100% Genuine",
      sub: locale === "km" ? "គុណភាពត្រឹមត្រូវ" : "Verified Quality",
    },
    {
      icon: CreditCard,
      title: locale === "km" ? "បង់រំលស់ងាយស្រួល" : "Easy Installment",
      sub: locale === "km" ? "ការប្រាក់ទាបបំផុត" : "Low Monthly Rate",
    },
    {
      icon: Wrench,
      title: t.trustWarranty,
      sub: locale === "km" ? "សេវាថែទាំទៀងទាត់" : "Full Engine Care",
    },
    {
      icon: Headphones,
      title: locale === "km" ? "ឆ្លើយតប ២៤/៧" : "24/7 Support",
      sub: locale === "km" ? "តាម Telegram ផ្ទាល់" : "Direct Telegram",
    },
    {
      icon: RefreshCw,
      title: locale === "km" ? "ឯកសារស្របច្បាប់" : "Legal Paperwork",
      sub: locale === "km" ? "ក្រដាសពន្ធ & ផ្លាកលេខ" : "Tax & Plate Ready",
    },
  ];

  return (
    <div className="relative overflow-hidden pb-16">
      {/* Ambient glowing gold orbs on desktop only so mobile stays fast and crisp */}
      <div className="pointer-events-none absolute left-[-8%] top-[560px] hidden h-[420px] w-[420px] rounded-full bg-[#cfa246]/25 blur-[90px] md:block" />
      <div className="pointer-events-none absolute right-[-6%] top-[900px] hidden h-[460px] w-[460px] rounded-full bg-[#b48327]/20 blur-[100px] md:block" />
      <div className="pointer-events-none absolute left-[25%] top-[1450px] hidden h-[380px] w-[520px] rounded-full bg-[#e5c98b]/30 blur-[90px] md:block" />
      {/* 1. Full-Width Sunlit Showroom Auto-Carousel Hero */}
      <section
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        className="font-hero relative min-h-[430px] overflow-hidden bg-[#f6efe2] pb-12 pt-6 sm:min-h-[450px] sm:pb-12 sm:pt-8"
      >
        {/* Crossfading slides: full-bleed showroom on slide 0, crisp framed bike showcase on slides 1-3 */}
        {heroSlides.map((slide, idx) =>
          idx === 0 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={slide.id}
              src={slide.image}
              alt={slide.titleTop}
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-[78%_center] sm:object-right transition-opacity duration-700 ${
                idx === heroIndex ? "opacity-100" : "opacity-0"
              }`}
            />
          ) : (
            <div
              key={slide.id}
              className={`pointer-events-none absolute inset-0 transition-opacity duration-700 sm:inset-y-6 sm:left-auto sm:right-6 sm:w-[48%] sm:overflow-hidden sm:rounded-3xl sm:border sm:border-[#cfa246]/35 sm:bg-white sm:shadow-xl lg:right-10 lg:w-[44%] ${
                idx === heroIndex ? "opacity-100" : "opacity-0"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.image}
                alt={slide.titleTop}
                className="h-full w-full object-cover object-center sm:object-contain sm:p-2"
              />
            </div>
          )
        )}
        <div
          className={`pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-[#fdfbf7]/96 via-[#fdfbf7]/84 to-[#fdfbf7]/25 transition-opacity duration-500 sm:w-[58%] sm:from-[#fdfbf7]/95 sm:via-[#fdfbf7]/75 sm:to-transparent ${
            heroIndex === 0 ? "opacity-100" : "opacity-100 sm:opacity-0"
          }`}
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#f6efe2] to-transparent sm:h-24" />

        <div className="relative mx-auto flex min-h-[360px] max-w-[1560px] flex-col justify-between px-4 sm:min-h-[410px] sm:px-6 lg:px-10">
          <div className="my-auto max-w-[290px] py-4 sm:max-w-lg sm:py-6">
            <div className="space-y-2.5 sm:space-y-3">
              <div className="text-xs font-light uppercase italic tracking-[0.18em] text-[#9b6f1c] sm:text-xl">
                {currentSlide.eyebrow}
              </div>
              <h1 className="text-3xl font-black uppercase leading-[1.1] tracking-tight sm:text-5xl">
                <span className="text-gold-gradient block">
                  {currentSlide.titleTop}
                </span>
                {currentSlide.titleBottom && (
                  <span className="text-[#2b2118] block">
                    {currentSlide.titleBottom}
                  </span>
                )}
              </h1>
              <p className="pt-1 text-xs font-bold uppercase tracking-[0.08em] text-[#2b2118] sm:text-sm line-clamp-2">
                {currentSlide.sub}
              </p>
              <p className="max-w-md text-xs font-medium leading-relaxed text-[#3d2e1e] sm:text-sm">
                {t.heroSubtitle}
              </p>
              <div className="pt-3">
                <Link
                  href={currentSlide.href}
                  className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-2.5 text-xs font-bold uppercase tracking-wider shadow-md"
                >
                  <span>{currentSlide.cta}</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Centered Pagination Dots inside Frosted Glass Pill */}
          {heroSlides.length > 1 && (
            <div className="flex justify-center pt-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/55 px-3.5 py-2 shadow-sm backdrop-blur-md">
                {heroSlides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setHeroIndex(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === heroIndex
                        ? "w-7 bg-[#9b6f1c] ring-2 ring-[#cfa246]/40"
                        : "w-2.5 bg-[#9b6f1c]/30 hover:bg-[#cfa246]"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Floating 5-Item Frosted Glass Trust Bar (Clean 2-col + centered 5th on mobile, 5-col grid on desktop) */}
      <section className="relative z-10 mx-auto -mt-5 max-w-[1440px] px-3 sm:-mt-6 sm:px-6 lg:-mt-7 lg:px-10">
        <div className="glass-panel grid grid-cols-2 gap-x-3 gap-y-2.5 rounded-2xl px-3.5 py-3 sm:grid-cols-3 sm:gap-4 sm:px-5 sm:py-5 lg:grid-cols-5">
          {trustItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`flex items-center gap-2 sm:gap-3 ${
                  idx === 4 ? "col-span-2 justify-center border-t border-[#e5d4b3]/50 pt-2 sm:col-span-1 sm:justify-start sm:border-t-0 sm:pt-0" : ""
                }`}
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#e5d4b3] bg-[#fdfbf7] text-[#9b6f1c] sm:h-10 sm:w-10">
                  <Icon className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[11px] font-extrabold text-[#2b2118] sm:text-xs">
                    {item.title}
                  </div>
                  <div className="truncate text-[10px] text-[#7a6855] sm:text-[11px]">{item.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Browse by Category — Centered Gold Divider + 5 Portrait Cards */}
      <section className="mx-auto max-w-[1560px] px-3.5 pt-9 sm:px-6 sm:pt-16 lg:px-10">
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <span className="h-[1.5px] flex-1 max-w-[64px] bg-gradient-to-r from-transparent to-[#cfa246] sm:max-w-[120px]" />
          <h2 className="text-center text-lg font-black uppercase tracking-wide text-[#2b2118] sm:text-2xl">
            {t.browseByCategory}
          </h2>
          <span className="h-[1.5px] flex-1 max-w-[64px] bg-gradient-to-l from-transparent to-[#cfa246] sm:max-w-[120px]" />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 lg:items-end">
          {categories.map((cat, idx) => {
            const photo =
              cat.icon_url ||
              CATEGORY_PHOTOS[cat.slug] ||
              CATEGORY_PHOTOS.scooter;
            const sub = CATEGORY_SUBTITLES[cat.slug]?.[locale] || "";
            const peakHeight =
              idx === 2
                ? "lg:h-[320px] lg:ring-1 lg:ring-[#cfa246]/55"
                : idx === 1 || idx === 3
                ? "lg:h-[296px]"
                : "lg:h-[276px]";
            const isFifth = idx === 4;
            return (
              <Link
                key={cat.id}
                href={`/bikes?category=${cat.slug}`}
                className={`group relative flex items-end overflow-hidden rounded-2xl border border-[#cfa246]/35 bg-[#24180c] shadow-md shadow-[#9b6f1c]/10 transition duration-300 hover:-translate-y-1 hover:border-[#cfa246] hover:shadow-xl ${
                  isFifth
                    ? "col-span-2 h-[130px] sm:col-span-1 sm:h-[220px]"
                    : "h-[175px] sm:h-[220px]"
                } ${peakHeight}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo}
                  alt={cat.name_en}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a1108]/90 via-[#1a1108]/35 to-transparent" />

                {/* Subtle top gold tag */}
                <div className="absolute left-3 top-3 rounded-full border border-[#f5dba0]/40 bg-black/35 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#f5dba0]">
                  {cat.name_en}
                </div>

                {/* Bottom title + subtitle + gold action circle */}
                <div className="relative z-10 flex w-full items-end justify-between gap-2 p-3 sm:p-4">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-extrabold tracking-wide text-white sm:text-base">
                      {locale === "km" ? cat.name_km : cat.name_en}
                    </div>
                    {sub && (
                      <div className="mt-0.5 truncate text-[10px] font-medium text-[#f5dba0] sm:text-[11px]">
                        {sub}
                      </div>
                    )}
                  </div>
                  <div className="btn-gold flex h-7 w-7 shrink-0 items-center justify-center rounded-full shadow-md transition group-hover:scale-110">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Luxury Showroom Offer Banner */}
      <section className="mx-auto max-w-[1560px] px-4 pt-14 sm:px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-3xl border border-[#cfa246]/40 bg-[#1e1309] text-white shadow-2xl shadow-[#9b6f1c]/20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.promo_image_url || "/images/promo-banner.jpg"}
            alt="Monthly Showroom Offer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45 sm:opacity-100 lg:object-contain lg:object-[62%_center] lg:[mask-image:linear-gradient(to_right,transparent,black_18%,black_86%,transparent)]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1e1309]/95 via-[#1e1309]/55 via-45% to-transparent" />

          <div className="relative grid items-center gap-5 px-5 py-6 sm:gap-8 sm:px-10 sm:py-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#f5dba0]">
                {locale === "km" ? "ប្រូម៉ូសិនពិសេសប្រចាំខែ" : "MONTHLY SHOWROOM OFFER"}
              </div>
              <h2 className="text-xl font-black uppercase leading-tight tracking-tight sm:text-3xl">
                {(locale === "km"
                  ? settings.promo_title_km
                  : settings.promo_title_en) ||
                  (locale === "km"
                    ? "ទិញម៉ូតូថ្ងៃនេះ ទទួលបានកាដូជាច្រើន"
                    : "Ride Today with Easy Installments & Freebies")}
              </h2>

              <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-[#f8eedc] sm:flex sm:flex-wrap sm:gap-4 sm:text-xs">
                <div className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 p-2 text-center sm:flex-row sm:gap-2 sm:border-0 sm:bg-transparent sm:p-0 sm:text-left">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#f5dba0]/50 bg-[#9b6f1c]/30 text-[#f5dba0] sm:h-8 sm:w-8">
                    <CreditCard className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                  <span className="font-semibold leading-tight">
                    {locale === "km" ? "ការប្រាក់ទាប" : "Low Interest"}
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 p-2 text-center sm:flex-row sm:gap-2 sm:border-0 sm:bg-transparent sm:p-0 sm:text-left">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#f5dba0]/50 bg-[#9b6f1c]/30 text-[#f5dba0] sm:h-8 sm:w-8">
                    <Gift className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                  <span className="font-semibold leading-tight">
                    {locale === "km" ? "ថែមមួក & ផ្លាកលេខ" : "Free Helmet & Plate"}
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 p-2 text-center sm:flex-row sm:gap-2 sm:border-0 sm:bg-transparent sm:p-0 sm:text-left">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#f5dba0]/50 bg-[#9b6f1c]/30 text-[#f5dba0] sm:h-8 sm:w-8">
                    <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                  <span className="font-semibold leading-tight">{t.trustWarranty}</span>
                </div>
              </div>

              <div className="pt-1 sm:pt-2">
                <a
                  href={contactTgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#f5dba0]/40 px-6 py-2.5 text-xs font-bold uppercase tracking-wider shadow-lg sm:w-auto"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{t.chatTelegram}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="hidden lg:col-span-4 lg:block" />

            {/* Clean Frosted Glass Highlight Card */}
            <div className="flex justify-center lg:col-span-3 lg:justify-end">
              <div className="w-full rounded-2xl border border-white/40 bg-white/15 p-4 text-center shadow-2xl backdrop-blur-xl sm:max-w-[260px] sm:p-5">
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#fce8b2]">
                  {locale === "km" ? "កក់ទុកត្រឹមតែ" : "DOWN PAYMENT FROM"}
                </div>
                <div className="mt-1 text-4xl font-black tracking-tight text-white">
                  {settings.promo_badge_value || "10%"}
                </div>
                <div className="mt-1 text-xs font-medium text-[#f5ead6]">
                  {locale === "km" ? "អនុម័តរហ័សក្នុង ១ ថ្ងៃ" : "Fast 1-Day Approval"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured Motorcycles ("SẢN PHẨM NỔI BẬT") */}
      <section className="mx-auto max-w-[1560px] px-4 pt-14 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-black uppercase tracking-wide text-[#2b2118] sm:text-2xl">
              {t.featuredArrivals}
            </h2>
            <span className="hidden h-px w-24 bg-[#cfa246] sm:block" />
          </div>
          <Link
            href="/bikes"
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#9b6f1c] hover:underline"
          >
            <span>{t.viewAll}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {[
            ...featuredBikes,
            ...allBikes.filter(
              (b) => !featuredBikes.some((fb) => fb.id === b.id)
            ),
          ]
            .slice(0, 10)
            .map((bike) => (
              <BikeCard key={bike.id} bike={bike} settings={settings} />
            ))}
        </div>
      </section>

      {/* 6. Brand Logos Strip (No Card) */}
      <section className="mx-auto max-w-[1560px] px-4 pt-12 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-around gap-8 py-4">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/bikes?brand=${brand.slug}`}
              className="group inline-flex items-center opacity-90 transition hover:scale-105 hover:opacity-100"
            >
              <BrandLogoMark brand={brand} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
