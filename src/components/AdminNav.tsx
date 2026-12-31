"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bike, Crown, ExternalLink, Layers, LogOut, Settings, Users } from "lucide-react";

export function AdminNav({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const navItems = [
    { href: "/admin", label: "Motorcycles", icon: Bike },
    { href: "/admin/brands-categories", label: "Brands & Categories", icon: Layers },
    { href: "/admin/settings", label: "Shop & Banners", icon: Settings },
    { href: "/admin/users", label: "Staff & Security", icon: Users },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#eadfc9] bg-[#fdfbf7]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/admin" className="flex items-center gap-2 sm:gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#cfa246]/50 bg-gradient-to-br from-[#f7ecd2] to-[#e5c98b] text-[#8c6214] shadow-sm sm:h-9 sm:w-9">
              <Crown className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-black uppercase tracking-wide text-[#9b6f1c] sm:text-sm">
                MotoAdmin
              </div>
              <div className="hidden text-[9px] font-semibold uppercase tracking-[0.18em] text-[#7a6855] sm:block">
                EXECUTIVE CONSOLE
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex lg:gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin" || pathname?.startsWith("/admin/bikes")
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    active
                      ? "btn-gold shadow-sm"
                      : "text-[#5c4a38] hover:bg-[#f2ead9] hover:text-[#2b2118]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <span className="hidden text-xs font-medium text-[#7a6855] sm:inline">
            {userEmail}
          </span>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 rounded-full border border-[#e3d4b7] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#4a3b2c] transition hover:border-[#cfa246] hover:text-[#9b6f1c] sm:px-3 sm:text-xs"
          >
            <span>Storefront</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 rounded-full border border-[#e3d4b7] bg-[#f5efe2] px-2.5 py-1.5 text-[11px] font-bold text-[#4a3b2c] transition hover:bg-[#eadfc9] sm:gap-1.5 sm:px-3.5 sm:text-xs"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile horizontal scrollable admin tabs */}
      <nav className="flex gap-1.5 overflow-x-auto border-t border-[#efe4ce] px-3 py-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin" || pathname?.startsWith("/admin/bikes")
              : pathname?.startsWith(item.href);
          return (
            <Link
              key={`mob-${item.href}`}
              href={item.href}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                active
                  ? "btn-gold shadow-sm"
                  : "border border-[#e3d4b7]/70 bg-white/80 text-[#5c4a38]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
