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
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#cfa246]/50 bg-gradient-to-br from-[#f7ecd2] to-[#e5c98b] text-[#8c6214] shadow-sm">
              <Crown className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-black uppercase tracking-wide text-[#9b6f1c]">
                MotoAdmin
              </div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#7a6855]">
                EXECUTIVE CONSOLE
              </div>
            </div>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2">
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

        <div className="flex items-center gap-2.5">
          <span className="hidden text-xs font-medium text-[#7a6855] sm:inline">
            {userEmail}
          </span>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 rounded-full border border-[#e3d4b7] bg-white px-3 py-1.5 text-xs font-bold text-[#4a3b2c] transition hover:border-[#cfa246] hover:text-[#9b6f1c]"
          >
            <span>Storefront</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e3d4b7] bg-[#f5efe2] px-3.5 py-1.5 text-xs font-bold text-[#4a3b2c] transition hover:bg-[#eadfc9]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
