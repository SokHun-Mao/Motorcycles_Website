"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bike,
  Check,
  ChevronDown,
  Edit,
  Eye,
  EyeOff,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type { Motorcycle, StockStatus } from "@/lib/types";

const STOCK_OPTIONS: {
  value: StockStatus;
  label: string;
  dot: string;
  pill: string;
}[] = [
  {
    value: "in_stock",
    label: "In Stock",
    dot: "bg-emerald-500",
    pill: "border-emerald-200 bg-emerald-50/90 text-emerald-700",
  },
  {
    value: "coming_soon",
    label: "Coming Soon",
    dot: "bg-[#cfa246]",
    pill: "border-[#e5c98b] bg-[#fdf6e4]/90 text-[#9b6f1c]",
  },
  {
    value: "sold_out",
    label: "Sold Out",
    dot: "bg-slate-400",
    pill: "border-[#dfd4be] bg-[#f5efe2]/90 text-[#6b5844]",
  },
];

function StockStatusDropdown({
  value,
  onChange,
}: {
  value: StockStatus;
  onChange: (next: StockStatus) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const current =
    STOCK_OPTIONS.find((o) => o.value === value) || STOCK_OPTIONS[0];

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition focus:outline-none ${current.pill}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${current.dot}`} />
        <span>{current.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="glass-panel absolute left-0 z-40 mt-1.5 w-40 overflow-hidden rounded-2xl p-1.5 shadow-xl shadow-[#9b6f1c]/15">
          {STOCK_OPTIONS.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                  active
                    ? "bg-[#fdf6e4] text-[#9b6f1c]"
                    : "text-[#4a3b2c] hover:bg-white/75"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${opt.dot}`} />
                  <span>{opt.label}</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 text-[#9b6f1c]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AdminDashboardClient({
  initialBikes,
}: {
  initialBikes: Motorcycle[];
}) {
  const [bikes, setBikes] = useState<Motorcycle[]>(initialBikes);
  const [searchQ, setSearchQ] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [stockFilter, setStockFilter] = useState("");

  const brandNames = Array.from(
    new Set(bikes.map((b) => b.brand_name).filter(Boolean))
  ) as string[];
  const categoryNames = Array.from(
    new Set(bikes.map((b) => b.category_name_en).filter(Boolean))
  ) as string[];

  const filteredBikes = bikes.filter((b) => {
    if (searchQ.trim()) {
      const q = searchQ.trim().toLowerCase();
      const match =
        b.title.toLowerCase().includes(q) ||
        (b.brand_name || "").toLowerCase().includes(q) ||
        String(b.model_year).includes(q);
      if (!match) return false;
    }
    if (brandFilter && b.brand_name !== brandFilter) return false;
    if (categoryFilter && b.category_name_en !== categoryFilter) return false;
    if (stockFilter && b.stock_status !== stockFilter) return false;
    return true;
  });

  const totalViews = bikes.reduce((sum, b) => sum + b.view_count, 0);
  const inStockCount = bikes.filter((b) => b.stock_status === "in_stock").length;
  const featuredCount = bikes.filter((b) => b.is_featured).length;

  const handleStockChange = async (id: string, stock_status: StockStatus) => {
    setBikes((prev) =>
      prev.map((b) => (b.id === id ? { ...b, stock_status } : b))
    );
    await fetch(`/api/admin/bikes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock_status }),
    });
  };

  const handleToggleFeatured = async (id: string, current: boolean) => {
    const next = !current;
    setBikes((prev) =>
      prev.map((b) => (b.id === id ? { ...b, is_featured: next } : b))
    );
    await fetch(`/api/admin/bikes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_featured: next }),
    });
  };

  const handleTogglePublished = async (id: string, current: boolean) => {
    const next = !current;
    setBikes((prev) =>
      prev.map((b) => (b.id === id ? { ...b, is_published: next } : b))
    );
    await fetch(`/api/admin/bikes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: next }),
    });
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setBikes((prev) => prev.filter((b) => b.id !== id));
    await fetch(`/api/admin/bikes/${id}`, { method: "DELETE" });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-3 pb-24 pt-5 sm:space-y-8 sm:px-6 sm:pt-8 lg:px-8 lg:pb-8">
      {/* Analytics Summary */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="glass-card rounded-2xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7a6855] sm:text-xs">
              Total Bikes
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5d4b3] bg-[#fdfbf7] text-[#9b6f1c] sm:h-9 sm:w-9">
              <Bike className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-1.5 text-2xl font-black text-[#2b2118] sm:mt-2 sm:text-3xl">
            {bikes.length}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7a6855] sm:text-xs">
              Total Views
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5d4b3] bg-[#fdfbf7] text-[#9b6f1c] sm:h-9 sm:w-9">
              <Eye className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-1.5 text-2xl font-black text-[#2b2118] sm:mt-2 sm:text-3xl">
            {totalViews.toLocaleString()}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7a6855] sm:text-xs">
              In Stock
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 sm:h-9 sm:w-9">
              <Check className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-1.5 text-2xl font-black text-emerald-700 sm:mt-2 sm:text-3xl">
            {inStockCount}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7a6855] sm:text-xs">
              Featured
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5d4b3] bg-[#fdfbf7] text-[#cfa246] sm:h-9 sm:w-9">
              <Star className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-1.5 text-2xl font-black text-[#9b6f1c] sm:mt-2 sm:text-3xl">
            {featuredCount}
          </div>
        </div>
      </div>

      {/* Motorcycles Inventory */}
      <div className="glass-panel rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl border-b border-[#eadfc9] bg-[#fdfbf7]/80 px-4 py-3.5 sm:px-6 sm:py-4">
          <div>
            <h1 className="text-base font-black uppercase tracking-wide text-[#2b2118] sm:text-lg">
              Motorcycle Inventory
            </h1>
            <p className="text-[11px] text-[#7a6855] sm:text-xs">
              Manage showroom stock, featured highlights, and prices
            </p>
          </div>
          <Link
            href="/admin/bikes/new"
            className="btn-gold inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider shadow-sm sm:px-5"
          >
            <Plus className="h-4 w-4" />
            <span>Add Motorcycle</span>
          </Link>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#eadfc9] bg-white/60 px-4 py-3 sm:gap-2.5 sm:px-6">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9b6f1c]" />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search model, brand, or year..."
              className="w-full rounded-full border border-[#e3d4b7] bg-white py-1.5 pl-9 pr-8 text-xs text-[#2b2118] placeholder:text-[#8a7967] focus:border-[#cfa246] focus:outline-none"
            />
            {searchQ && (
              <button
                type="button"
                onClick={() => setSearchQ("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7a6855] hover:text-[#2b2118]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="rounded-full border border-[#e3d4b7] bg-white px-3 py-1.5 text-xs font-semibold text-[#4a3b2c] focus:border-[#cfa246] focus:outline-none"
          >
            <option value="">All Brands</option>
            {brandNames.map((bn) => (
              <option key={bn} value={bn}>
                {bn}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-full border border-[#e3d4b7] bg-white px-3 py-1.5 text-xs font-semibold text-[#4a3b2c] focus:border-[#cfa246] focus:outline-none"
          >
            <option value="">All Categories</option>
            {categoryNames.map((cn) => (
              <option key={cn} value={cn}>
                {cn}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="rounded-full border border-[#e3d4b7] bg-white px-3 py-1.5 text-xs font-semibold text-[#4a3b2c] focus:border-[#cfa246] focus:outline-none"
          >
            <option value="">All Stock</option>
            <option value="in_stock">In Stock</option>
            <option value="coming_soon">Coming Soon</option>
            <option value="sold_out">Sold Out</option>
          </select>

          {(searchQ || brandFilter || categoryFilter || stockFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearchQ("");
                setBrandFilter("");
                setCategoryFilter("");
                setStockFilter("");
              }}
              className="text-xs font-bold text-[#9b6f1c] hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        {/* Mobile Card List (zero horizontal scrolling) */}
        <div className="divide-y divide-[#f1e8d7] pb-6 md:hidden">
          {filteredBikes.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-[#7a6855]">
              No motorcycles match your search or filter.
            </div>
          ) : (
            filteredBikes.map((bike) => (
              <div key={`mob-${bike.id}`} className="space-y-2.5 p-3.5">
                <div className="flex items-start gap-3">
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-[#eadfc9] bg-[#faf7f2]">
                    {bike.primary_image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={bike.primary_image_url}
                        alt={bike.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-[#2b2118]">
                      {bike.title} ({bike.model_year})
                    </div>
                    <div className="text-[11px] text-[#7a6855]">
                      {bike.brand_name} • {bike.category_name_en} • {bike.view_count} views
                    </div>
                    <div className="mt-1 text-sm font-extrabold text-[#9b6f1c]">
                      {bike.show_price && bike.price_usd !== null
                        ? `$${bike.price_usd.toLocaleString()}`
                        : bike.price_label || "Contact"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <StockStatusDropdown
                    value={bike.stock_status}
                    onChange={(next) => handleStockChange(bike.id, next)}
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(bike.id, bike.is_featured)}
                      className={`rounded-full border border-[#e3d4b7] bg-white p-1.5 transition ${
                        bike.is_featured ? "text-[#cfa246]" : "text-[#c4b7a2]"
                      }`}
                      title="Toggle Featured"
                    >
                      <Star className="h-3.5 w-3.5" fill={bike.is_featured ? "currentColor" : "none"} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePublished(bike.id, bike.is_published)}
                      className={`rounded-full border border-[#e3d4b7] bg-white p-1.5 transition ${
                        bike.is_published ? "text-emerald-600" : "text-[#a89885]"
                      }`}
                      title="Toggle Published"
                    >
                      {bike.is_published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </button>
                    <Link
                      href={`/admin/bikes/${bike.id}`}
                      className="rounded-full border border-[#e3d4b7] bg-white p-1.5 text-[#5c4a38]"
                      title="Edit"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(bike.id, bike.title)}
                      className="rounded-full border border-[#e3d4b7] bg-white p-1.5 text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto pb-16 md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#eadfc9] bg-[#f5efe4]/80 text-[11px] font-bold uppercase tracking-wider text-[#6b5844]">
              <tr>
                <th className="px-6 py-3">Motorcycle</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock Status</th>
                <th className="px-4 py-3 text-center">Featured</th>
                <th className="px-4 py-3 text-center">Published</th>
                <th className="px-4 py-3 text-right">Views</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1e8d7]">
              {filteredBikes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-sm text-[#7a6855]">
                    No motorcycles match your search or filter.
                  </td>
                </tr>
              ) : (
                filteredBikes.map((bike) => (
                <tr key={bike.id} className="transition hover:bg-white/60">
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-16 shrink-0 overflow-hidden rounded-xl border border-[#eadfc9] bg-[#faf7f2]">
                        {bike.primary_image_url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={bike.primary_image_url}
                            alt={bike.title}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-[#2b2118]">
                          {bike.title} ({bike.model_year})
                        </div>
                        <div className="text-xs text-[#7a6855]">
                          {bike.brand_name} • {bike.category_name_en}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5 font-extrabold text-[#9b6f1c]">
                    {bike.show_price && bike.price_usd !== null
                      ? `$${bike.price_usd.toLocaleString()}`
                      : bike.price_label || "Contact"}
                  </td>

                  <td className="px-4 py-3.5">
                    <StockStatusDropdown
                      value={bike.stock_status}
                      onChange={(next) => handleStockChange(bike.id, next)}
                    />
                  </td>

                  <td className="px-4 py-3.5 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleFeatured(bike.id, bike.is_featured)
                      }
                      className={`rounded-full p-1.5 transition ${
                        bike.is_featured
                          ? "text-[#cfa246] hover:bg-[#fdf6e4]"
                          : "text-[#d4c7b0] hover:bg-[#f5efe2] hover:text-[#9b6f1c]"
                      }`}
                      title="Toggle Featured"
                    >
                      <Star
                        className="h-4 w-4"
                        fill={bike.is_featured ? "currentColor" : "none"}
                      />
                    </button>
                  </td>

                  <td className="px-4 py-3.5 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        handleTogglePublished(bike.id, bike.is_published)
                      }
                      className={`rounded-full p-1.5 transition ${
                        bike.is_published
                          ? "text-emerald-600 hover:bg-emerald-50"
                          : "text-[#a89885] hover:bg-[#f5efe2]"
                      }`}
                      title="Toggle Published"
                    >
                      {bike.is_published ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </button>
                  </td>

                  <td className="px-4 py-3.5 text-right font-semibold text-[#5c4a38]">
                    {bike.view_count}
                  </td>

                  <td className="px-6 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/admin/bikes/${bike.id}`}
                        className="rounded-full border border-[#e3d4b7] bg-white p-1.5 text-[#5c4a38] transition hover:border-[#cfa246] hover:text-[#9b6f1c]"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(bike.id, bike.title)}
                        className="rounded-full border border-[#e3d4b7] bg-white p-1.5 text-red-600 transition hover:bg-red-50"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
