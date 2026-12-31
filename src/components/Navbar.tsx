"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, Crown, Heart, Home, LayoutGrid, Menu, Phone, Search, Send, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useLocale } from "./LocaleProvider";
import { getContactTelegramUrl } from "@/lib/i18n";
import { useSavedBikes } from "./SavedBikesProvider";
import { formatBikePrice } from "@/lib/i18n";
import type { ShopSettings } from "@/lib/types";

export function Navbar({ settings }: { settings: ShopSettings }) {
  const { locale, setLocale, t } = useLocale();
  const { savedBikes, toggleSaved, clearSaved } = useSavedBikes();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  if (pathname?.startsWith("/admin")) {
    return null;
  }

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
        {/* Left Gold Emblem Logo */}
        <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#cfa246]/50 bg-gradient-to-br from-[#f7ecd2] to-[#e5c98b] text-[#8c6214] shadow-sm sm:h-10 sm:w-10">
            <Crown className="h-4 w-4 sm:h-5 sm:w-5" />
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
          {/* Mobile: single compact language toggle button */}
          <button
            type="button"
            onClick={() => setLocale(locale === "km" ? "en" : "km")}
            title={locale === "km" ? "Switch to English" : "ប្តូរទៅភាសាខ្មែរ"}
            aria-label="Toggle language"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/80 bg-white/75 shadow-sm backdrop-blur-md transition hover:border-[#cfa246] sm:hidden"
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

          {/* Desktop: both flags */}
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
            className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/80 bg-white/75 text-[#6b5844] shadow-sm backdrop-blur-md transition hover:border-[#cfa246] hover:bg-white hover:text-red-500 sm:h-9 sm:w-9"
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
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/80 bg-white/75 text-[#6b5844] shadow-sm backdrop-blur-md transition hover:border-[#b48327] hover:bg-white hover:text-[#9b6f1c] sm:h-9 sm:w-9"
            aria-label="Search motorcycles"
          >
            <Search className="h-4 w-4" />
          </button>

          <a
            href={contactTgUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold hidden h-9 w-9 items-center justify-center rounded-full shadow-sm sm:flex"
            aria-label="Chat on Telegram"
            title="Telegram"
          >
            <Send className="h-4 w-4" />
          </a>

          {settings.phone_primary && (
            <a
              href={`tel:${settings.phone_primary}`}
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/75 text-[#9b6f1c] shadow-sm backdrop-blur-md transition hover:border-[#cfa246] hover:bg-[#fdf6e4] sm:flex"
              aria-label={`Call ${settings.phone_primary}`}
              title={settings.phone_primary}
            >
              <Phone className="h-4 w-4" />
            </a>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className={`flex h-8 w-8 items-center justify-center rounded-full border shadow-sm backdrop-blur-md transition lg:hidden ${
              mobileOpen
                ? "border-[#cfa246] bg-[#fdf6e4] text-[#9b6f1c]"
                : "border-white/80 bg-white/75 text-[#4a3b2c] hover:border-[#b48327] hover:text-[#9b6f1c]"
            }`}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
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

      {mobileOpen && (
        <div className="border-t border-[#e5d4b3]/70 bg-[#fdfbf7]/95 px-4 py-4 shadow-xl shadow-[#9b6f1c]/10 backdrop-blur-xl lg:hidden">
          <div className="space-y-3.5">
            {/* Primary 2-col links */}
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                  pathname === "/"
                    ? "border-[#cfa246]/60 bg-[#fdf6e4] text-[#9b6f1c] shadow-sm"
                    : "border-[#eadfc9] bg-white/80 text-[#4a3b2c] hover:border-[#cfa246]/50"
                }`}
              >
                <Home className="h-4 w-4 shrink-0 text-[#9b6f1c]" />
                <span className="truncate">{t.navHome}</span>
              </Link>
              <Link
                href="/bikes"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                  pathname === "/bikes"
                    ? "border-[#cfa246]/60 bg-[#fdf6e4] text-[#9b6f1c] shadow-sm"
                    : "border-[#eadfc9] bg-white/80 text-[#4a3b2c] hover:border-[#cfa246]/50"
                }`}
              >
                <LayoutGrid className="h-4 w-4 shrink-0 text-[#9b6f1c]" />
                <span className="truncate">{t.navCatalog}</span>
              </Link>
            </div>

            {/* Categories 2x2 Grid */}
            <div>
              <div className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a7967]">
                {locale === "km" ? "ប្រភេទម៉ូតូ" : "Categories"}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {navLinks.slice(2).map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-[#eadfc9] bg-white/75 px-3 py-2 text-xs font-bold text-[#4a3b2c] transition hover:border-[#cfa246] hover:bg-[#fdf6e4] hover:text-[#9b6f1c]"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#cfa246]" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#b48327]" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Direct Contact Actions */}
            <div className={`grid gap-2 pt-1 ${settings.phone_primary ? "grid-cols-2" : "grid-cols-1"}`}>
              <a
                href={contactTgUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="btn-gold inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold shadow-sm"
              >
                <Send className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t.chatTelegram}</span>
              </a>
              {settings.phone_primary && (
                <a
                  href={`tel:${settings.phone_primary}`}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#cfa246]/60 bg-white px-4 py-2.5 text-xs font-bold text-[#9b6f1c] shadow-sm transition hover:bg-[#fdf6e4]"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{locale === "km" ? "តេសាកសួរ" : "Call Shop"}</span>
                </a>
              )}
            </div>
          </div>
        </div>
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
                        {formatBikePrice(b.price_usd, b.show_price, b.price_label, locale)}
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
