import type { Metadata } from "next";
import { Kantumruy_Pro, Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getServerLocale } from "@/lib/locale";
import { LocaleProvider } from "@/components/LocaleProvider";
import { SavedBikesProvider } from "@/components/SavedBikesProvider";
import { FloatingTelegram } from "@/components/FloatingTelegram";
import { getShopSettings } from "@/lib/queries";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const kantumruy = Kantumruy_Pro({
  subsets: ["khmer", "latin"],
  variable: "--font-kantumruy",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getShopSettings().catch(() => null);
  const shopName = settings?.shop_name || "Phnom Penh Moto Hub";
  return {
    title: {
      default: `${shopName} | Motorcycle Catalog`,
      template: `%s | ${shopName}`,
    },
    description:
      "Browse new and used motorcycles in Cambodia. Inspect full technical specs, colors, and inquire directly via Telegram.",
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [locale, settings] = await Promise.all([
    getServerLocale(),
    getShopSettings(),
  ]);

  return (
    <html
      lang={locale}
      className={`${jakarta.variable} ${outfit.variable} ${kantumruy.variable}`}
    >
      <body className="min-h-screen flex flex-col antialiased bg-[#f6efe2] text-[#2b2118]">
        <LocaleProvider initialLocale={locale}>
          <SavedBikesProvider>
            <Navbar settings={settings} />
            <main className="flex-1">{children}</main>
            <Footer settings={settings} />
            <FloatingTelegram settings={settings} />
          </SavedBikesProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
