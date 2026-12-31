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

  const tgUsername = settings.telegram_username
    .replace(/^https?:\/\/t\.me\//i, "")
    .replace(/^@/, "")
    .split(/[/?#]/)[0];

  const isDetailPage = pathname?.startsWith("/bikes/") && pathname !== "/bikes";

  return (
    <a
      href={`https://t.me/${tgUsername}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on Telegram"
      title={locale === "km" ? "សួរតាម Telegram" : "Chat on Telegram"}
      className={`btn-gold fixed right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-[#f5dba0]/70 shadow-xl shadow-[#9b6f1c]/30 transition hover:scale-105 ${
        isDetailPage ? "bottom-20 lg:bottom-6" : "bottom-6"
      }`}
    >
      <Send className="h-5 w-5" />
    </a>
  );
}
