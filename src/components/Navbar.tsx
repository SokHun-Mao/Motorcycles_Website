"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Home, LayoutGrid, Phone, Search, Send, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useLocale } from "./LocaleProvider";
import { getContactTelegramUrl } from "@/lib/i18n";
import { useSavedBikes } from "./SavedBikesProvider";
import type { ShopSettings } from "@/lib/types";

export function Navbar({ settings }: { settings: ShopSettings }) {
  const { locale, setLocale, t } = useLocale();
  const { savedBikes, toggleSaved, clearSaved } = useSavedBikes();
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isDetailPage = pathname?.startsWith("/bikes/") && pathname !== "/bikes";
  const contactTgUrl = getContactTelegramUrl(settings);

  const navLinks = [
    { href: "/", label: t.navHome },
    { href: "/bikes", label: t.navCatalog },
    { href: "/bikes?category=scooter", label: locale === "km" ? "អូតូ" : "SCOOTER" },
    { href: "/bikes?category=underbone", label: locale === "km" ? "លេខ" : "UNDERBONE" },
    { href: "/bikes?category=big-bike", label: locale === "km" ? "ម៉ូតូធំ" : "BIG BIKE" },
    { href: "/bikes?category=electric", label: locale === "km" ? "អគ្គិសនី" : "ELECTRIC" },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    const q = searchQuery.trim();
    router.push(q ? `/bikes?q=${encodeURIComponent(q)}` : "/bikes");
  };

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-white/70 bg-[#fdfbf7]/95 shadow-sm shadow-[#9b6f1c]/5 md:bg-white/80 md:backdrop-blur-md">
      <div className="mx-auto flex max-w-[1560px] items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3 lg:px-10">
        {/* Left MotoShop Brand Logo */}
        <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <div className="flex h-8 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#cfa246]/45 bg-white p-0.5 shadow-sm sm:h-10 sm:w-16">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-motoshop.png"
              alt={settings.shop_name}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[11px] font-black uppercase tracking-normal text-[#9b6f1c] sm:text-base sm:tracking-wide">
              {settings.shop_name}
            </div>
            <div className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7a6855] sm:block">
              LUXURY MOTO SHOWROOM
            </div>
          </div>
        </Link>

        {/* Center Horizontal Nav */}
        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1 text-xs font-bold uppercase tracking-[0.07em] transition-colors focus:outline-none ${
                  active
                    ? "text-[#9b6f1c] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-[#b48327]"
                    : "text-[#4a3b2c] hover:text-[#9b6f1c]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {/* Mobile: compact language toggle + optional quick call */}
          <button
            type="button"
            onClick={() => setLocale(locale === "km" ? "en" : "km")}
            title={locale === "km" ? "Switch to English" : "ប្តូរទៅភាសាខ្មែរ"}
            aria-label="Toggle language"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5d4b3]/80 bg-white shadow-sm transition hover:border-[#cfa246] sm:hidden"
          >
            {locale === "km" ? (
              <svg viewBox="0 0 36 24" className="block h-3 w-4.5 rounded-[2px]">
                <rect width="36" height="24" fill="#032EA1" />
                <rect y="6" width="36" height="12" fill="#E00025" />
                <path
                  d="M12 16.5h12v-1.2h-1.2v-2.6h-1.2V10.5l-1.2 1.2v1h-1.1V8.8L18 7.3l-1.3 1.5v3.9h-1.1v-1l-1.2-1.2v2.2h-1.2v2.6H12v1.2z"
                  fill="#FFFFFF"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 36 24" className="block h-3 w-4.5 rounded-[2px]">
                <rect width="36" height="24" fill="#012169" />
                <path d="M0 0L36 24M36 0L0 24" stroke="#FFFFFF" strokeWidth="4.5" />
                <path d="M0 0L36 24M36 0L0 24" stroke="#C8102E" strokeWidth="2.2" />
                <path d="M18 0V24M0 12H36" stroke="#FFFFFF" strokeWidth="7" />
                <path d="M18 0V24M0 12H36" stroke="#C8102E" strokeWidth="4" />
              </svg>
            )}
          </button>

          {settings.phone_primary && (
            <a
              href={`tel:${settings.phone_primary}`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5d4b3]/80 bg-white text-[#9b6f1c] shadow-sm transition hover:border-[#cfa246] lg:hidden"
              aria-label={`Call ${settings.phone_primary}`}
              title={settings.phone_primary}
            >
              <Phone className="h-3.5 w-3.5" />
            </a>
          )}

          {/* Desktop: both flags + saved + search + telegram + phone */}
          <div className="hidden items-center gap-1.5 pr-1 sm:flex">
            <button
              type="button"
              onClick={() => setLocale("km")}
              title="ភាសាខ្មែរ"
              aria-label="Switch to Khmer"
              className={`overflow-hidden rounded-[3px] border transition ${
                locale === "km"
                  ? "border-[#9b6f1c] ring-1 ring-[#cfa246]/50"
                  : "border-slate-200 opacity-65 hover:opacity-100"
              }`}
            >
              <svg viewBox="0 0 36 24" className="h-3.5 w-5 block">
                <rect width="36" height="24" fill="#032EA1" />
                <rect y="6" width="36" height="12" fill="#E00025" />
                <path
                  d="M12 16.5h12v-1.2h-1.2v-2.6h-1.2V10.5l-1.2 1.2v1h-1.1V8.8L18 7.3l-1.3 1.5v3.9h-1.1v-1l-1.2-1.2v2.2h-1.2v2.6H12v1.2z"
                  fill="#FFFFFF"
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => setLocale("en")}
              title="English"
              aria-label="Switch to English"
              className={`overflow-hidden rounded-[3px] border transition ${
                locale === "en"
                  ? "border-[#9b6f1c] ring-1 ring-[#cfa246]/50"
                  : "border-slate-200 opacity-65 hover:opacity-100"
              }`}
            >
              <svg viewBox="0 0 36 24" className="h-3.5 w-5 block">
                <rect width="36" height="24" fill="#012169" />
                <path d="M0 0L36 24M36 0L0 24" stroke="#FFFFFF" strokeWidth="4.5" />
                <path d="M0 0L36 24M36 0L0 24" stroke="#C8102E" strokeWidth="2.2" />
                <path d="M18 0V24M0 12H36" stroke="#FFFFFF" strokeWidth="7" />
                <path d="M18 0V24M0 12H36" stroke="#C8102E" strokeWidth="4" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSavedOpen(true)}
            className="relative hidden h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/75 text-[#6b5844] shadow-sm backdrop-blur-md transition hover:border-[#cfa246] hover:bg-white hover:text-red-500 lg:flex"
            aria-label="Saved motorcycles"
            title={locale === "km" ? "ម៉ូតូដែលចូលចិត្ត" : "Saved Bikes"}
          >
            <Heart
              className="h-4 w-4"
              fill={savedBikes.length > 0 ? "#ef4444" : "none"}
              color={savedBikes.length > 0 ? "#ef4444" : "currentColor"}
            />
            {savedBikes.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#9b6f1c] px-1 text-[10px] font-bold text-white">
                {savedBikes.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/75 text-[#6b5844] shadow-sm backdrop-blur-md transition hover:border-[#b48327] hover:bg-white hover:text-[#9b6f1c] lg:flex"
            aria-label="Search motorcycles"
          >
            <Search className="h-4 w-4" />
          </button>

          <a
            href={contactTgUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold hidden h-9 w-9 items-center justify-center rounded-full shadow-sm lg:flex"
            aria-label="Chat on Telegram"
            title="Telegram"
          >
            <Send className="h-4 w-4" />
          </a>

          {settings.phone_primary && (
            <a
              href={`tel:${settings.phone_primary}`}
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/75 text-[#9b6f1c] shadow-sm backdrop-blur-md transition hover:border-[#cfa246] hover:bg-[#fdf6e4] lg:flex"
              aria-label={`Call ${settings.phone_primary}`}
              title={settings.phone_primary}
            >
              <Phone className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#eadfc9] bg-[#fdfbf7]/95 px-4 py-3 backdrop-blur-md">
          <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl items-center gap-2">
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="flex-1 rounded-full border border-[#dfcda9] bg-white px-4 py-2 text-sm text-[#2b2118] focus:border-[#9b6f1c] focus:outline-none"
            />
            <button
              type="submit"
              className="btn-gold rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider"
            >
              {locale === "km" ? "ស្វែងរក" : "Search"}
            </button>
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setSearchQuery("");
              }}
              aria-label="Close search"
              title="Close"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e3d4b7] bg-white text-[#6b5844] transition hover:border-[#cfa246] hover:text-[#9b6f1c]"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (hidden on desktop & bike detail pages which have their own sticky CTA) */}
      {!isDetailPage && (
        <nav
          aria-label="Mobile bottom navigation"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e5d4b3]/90 bg-[#fdfbf7]/95 shadow-[0_-4px_20px_rgba(155,111,28,0.08)] pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          <div className="mx-auto grid max-w-md grid-cols-5 items-center py-1.5">
            <Link
              href="/"
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold transition focus:outline-none ${
                pathname === "/" ? "text-[#9b6f1c]" : "text-[#6b5844]"
              }`}
            >
              <Home className="h-5 w-5" />
              <span>{t.navHome}</span>
            </Link>

            <Link
              href="/bikes"
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold transition focus:outline-none ${
                pathname === "/bikes" ? "text-[#9b6f1c]" : "text-[#6b5844]"
              }`}
            >
              <LayoutGrid className="h-5 w-5" />
              <span>{locale === "km" ? "ម៉ូតូ" : "Bikes"}</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold transition ${
                searchOpen ? "text-[#9b6f1c]" : "text-[#6b5844]"
              }`}
            >
              <Search className="h-5 w-5" />
              <span>{locale === "km" ? "ស្វែងរក" : "Search"}</span>
            </button>

            <button
              type="button"
              onClick={() => setSavedOpen(true)}
              className="relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold text-[#6b5844] transition"
            >
              <div className="relative">
                <Heart
                  className="h-5 w-5"
                  fill={savedBikes.length > 0 ? "#ef4444" : "none"}
                  color={savedBikes.length > 0 ? "#ef4444" : "currentColor"}
                />
                {savedBikes.length > 0 && (
                  <span className="absolute -right-2 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#9b6f1c] px-1 text-[9px] font-bold text-white">
                    {savedBikes.length}
                  </span>
                )}
              </div>
              <span>{locale === "km" ? "ចូលចិត្ត" : "Saved"}</span>
            </button>

            <a
              href={contactTgUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold text-[#9b6f1c]"
            >
              <span className="btn-gold flex h-6 w-6 items-center justify-center rounded-full shadow-sm">
                <Send className="h-3.5 w-3.5" />
              </span>
              <span>Telegram</span>
            </a>
          </div>
        </nav>
      )}
    </header>

      {/* Saved / Favorites Modal (rendered outside <header> stacking context) */}
      {savedOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-end bg-black/45 p-4 backdrop-blur-sm"
          onClick={() => setSavedOpen(false)}
        >
          <div
            className="mt-16 flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-[#e3d4b7] bg-[#fdfbf7]/95 shadow-2xl backdrop-blur-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#e8decb] px-5 py-4">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#2b2118]">
                  {locale === "km" ? "ម៉ូតូដែលចូលចិត្ត" : "Saved Motorcycles"} ({savedBikes.length})
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {savedBikes.length > 0 && (
                  <button
                    type="button"
                    onClick={clearSaved}
                    className="text-xs font-semibold text-[#7a6855] hover:text-red-600"
                  >
                    {locale === "km" ? "សម្អាត" : "Clear"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSavedOpen(false)}
                  className="rounded-full p-1 text-[#6b5844] hover:bg-[#f2ead9]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {savedBikes.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#7a6855]">
                  {locale === "km"
                    ? "មិនទាន់មានម៉ូតូដែលបានរក្សាទុកទេ។ ចុច ❤️ លើម៉ូតូណាមួយដើម្បីរក្សាទុក!"
                    : "No saved motorcycles yet. Tap ❤️ on any bike to save it here."}
                </div>
              ) : (
                savedBikes.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center gap-3 rounded-2xl border border-[#eadfc9] bg-white/80 p-2.5"
                  >
                    <Link
                      href={`/bikes/${b.slug}`}
                      onClick={() => setSavedOpen(false)}
                      className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-[#faf7f2]"
                    >
                      {b.primary_image_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={b.primary_image_url}
                          alt={b.title}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/bikes/${b.slug}`}
                        onClick={() => setSavedOpen(false)}
                        className="line-clamp-1 text-xs font-bold text-[#2b2118] hover:text-[#9b6f1c]"
                      >
                        {b.title} ({b.model_year})
                      </Link>
                      <div className="mt-0.5 text-xs font-extrabold text-[#9b6f1c]">
                        {t.contactForPrice}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSaved(b)}
                      className="rounded-full p-1.5 text-[#7a6855] hover:bg-red-50 hover:text-red-600"
                      title="Remove"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
