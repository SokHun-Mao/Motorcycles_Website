"use client";

import { usePathname } from "next/navigation";
import { Send } from "lucide-react";
import { useLocale } from "./LocaleProvider";
import type { ShopSettings } from "@/lib/types";

export function FloatingTelegram({ settings }: { settings: ShopSettings }) {
  const { locale } = useLocale();
  const pathname = usePathname();

  if (pathname?.startsWith("/admin") || pathname?.startsWith("/login")) {
    return null;
  }

  const botUsername = (settings.telegram_username || "MotoCambodia_bot")
    .replace(/^https?:\/\/t\.me\//i, "")
    .replace(/^@/, "")
    .split(/[/?#]/)[0];
  const botUrl = `https://t.me/${botUsername || "MotoCambodia_bot"}`;
  const isDetailPage = pathname?.startsWith("/bikes/") && pathname !== "/bikes";

  return (
    <a
      href={botUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on Telegram"
      title={locale === "km" ? "សាកសួរព័ត៌មានតាម Telegram" : "Chat on Telegram"}
      className={`btn-gold fixed right-3.5 z-30 hidden h-12 w-12 items-center justify-center rounded-full border border-[#f5dba0]/70 shadow-xl shadow-[#9b6f1c]/30 transition hover:scale-105 lg:flex ${
        isDetailPage ? "bottom-20 lg:bottom-6" : "bottom-6"
      }`}
    >
      <Send className="h-4 w-4 sm:h-5 sm:w-5" />
    </a>
  );
}
