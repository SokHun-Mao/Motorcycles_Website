"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, Clock, MapPin, Phone, Send } from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { getContactTelegramUrl } from "@/lib/i18n";
import type { ShopSettings } from "@/lib/types";

export function Footer({ settings }: { settings: ShopSettings }) {
  const { locale, t } = useLocale();
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const contactTgUrl = getContactTelegramUrl(settings);

  const address =
    locale === "km"
      ? settings.address_km || settings.address_en
      : settings.address_en || settings.address_km;

  return (
    <footer className="relative border-t border-white/70 bg-[#fdfbf7]/90 pb-16 text-[#4a3b2c] md:bg-white/65 md:backdrop-blur-md lg:pb-0">
      <div className="mx-auto max-w-[1560px] px-5 py-8 sm:px-6 sm:py-12 lg:px-10">
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-8">
          {/* Row 1 on mobile: Brand & Icon-Only Social Links */}
          <div className="col-span-2 space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-16 shrink-0 items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo-motoshop.png"
                  alt={settings.shop_name}
                  width={64}
                  height={36}
                  className="h-full w-full object-contain drop-shadow-xs"
                />
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-wide text-[#9b6f1c]">
                  {settings.shop_name}
                </h3>
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7a6855]">
                  LUXURY SHOWROOM
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#6b5844]">
              {t.siteTagline}
            </p>

            {/* Icon-Only Socials: Telegram, Facebook, TikTok */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={contactTgUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram"
                title="Telegram"
                className="btn-gold flex h-9 w-9 items-center justify-center rounded-full shadow-sm"
              >
                <Send className="h-4 w-4" />
              </a>

              <a
                href={settings.facebook_url || "https://facebook.com"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e3d4b7] bg-white/80 text-[#4a3b2c] shadow-sm transition hover:border-[#cfa246] hover:text-[#9b6f1c]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.5v3h2.8v8h3.2z" />
                </svg>
              </a>

              <a
                href={settings.tiktok_url || "https://www.tiktok.com"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                title="TikTok"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e3d4b7] bg-white/80 text-[#4a3b2c] shadow-sm transition hover:border-[#cfa246] hover:text-[#9b6f1c]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.16z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-2.5 text-xs">
            <h4 className="font-extrabold uppercase tracking-wider text-[#2b2118]">
              {t.browseByCategory}
            </h4>
            <ul className="space-y-2 text-[#6b5844]">
              <li>
                <Link href="/bikes?category=scooter" className="hover:text-[#9b6f1c]">
                  {locale === "km" ? "ម៉ូតូអូតូ (Scooter)" : "Scooter"}
                </Link>
              </li>
              <li>
                <Link href="/bikes?category=underbone" className="hover:text-[#9b6f1c]">
                  {locale === "km" ? "ម៉ូតូលេខ (Underbone)" : "Underbone"}
                </Link>
              </li>
              <li>
                <Link href="/bikes?category=big-bike" className="hover:text-[#9b6f1c]">
                  {locale === "km" ? "ម៉ូតូធំ (Big Bike)" : "Big Bike"}
                </Link>
              </li>
              <li>
                <Link href="/bikes?category=electric" className="hover:text-[#9b6f1c]">
                  {locale === "km" ? "ម៉ូតូអគ្គិសនី (Electric)" : "Electric"}
                </Link>
              </li>
              <li>
                <Link href="/bikes?condition=used" className="hover:text-[#9b6f1c]">
                  {locale === "km" ? "ម៉ូតូមួយទឹក (Used)" : "Second-Hand"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Brands */}
          <div className="space-y-2.5 justify-self-end text-right text-xs md:justify-self-start md:text-left">
            <h4 className="font-extrabold uppercase tracking-wider text-[#2b2118]">
              {t.browseByBrand}
            </h4>
            <ul className="space-y-2 text-[#6b5844]">
              {[
                { name: "Honda", slug: "honda" },
                { name: "Yamaha", slug: "yamaha" },
                { name: "Suzuki", slug: "suzuki" },
                { name: "Vespa", slug: "vespa" },
                { name: "GPX", slug: "gpx" },
                { name: "KTM", slug: "ktm" },
              ].map((b) => (
                <li key={b.slug}>
                  <Link
                    href={`/bikes?brand=${b.slug}`}
                    className="font-semibold hover:text-[#9b6f1c]"
                  >
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Row 3 on mobile: Location & Contact */}
          <div className="col-span-2 space-y-2.5 text-xs md:col-span-1">
            <h4 className="font-extrabold uppercase tracking-wider text-[#2b2118]">
              {t.shopLocation}
            </h4>
            {address && (
              <div className="flex items-start gap-2 text-[#6b5844]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9b6f1c]" />
                <span>{address}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-[#6b5844]">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#9b6f1c]" />
              <span>{t.openHours}</span>
            </div>
            {settings.phone_primary && (
              <div className="flex items-center gap-2 text-[#6b5844]">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#9b6f1c]" />
                <a href={`tel:${settings.phone_primary}`} className="font-bold hover:text-[#9b6f1c]">
                  {settings.phone_primary}
                </a>
              </div>
            )}
            {settings.google_maps_url && (
              <div className="pt-0.5">
                <a
                  href={settings.google_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 whitespace-nowrap font-bold text-[#9b6f1c] hover:underline"
                >
                  <span>{t.openMaps}</span>
                  <span>&rarr;</span>
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="mt-7 flex items-center justify-between border-t border-[#e3d6be]/80 pt-5 text-xs text-[#7a6855] sm:mt-10">
          <span>
            &copy; {new Date().getFullYear()} {settings.shop_name}. All rights reserved.
          </span>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="btn-gold flex h-9 w-9 items-center justify-center rounded-full shadow-md"
            aria-label="Scroll to top"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
