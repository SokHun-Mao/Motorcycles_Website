"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { useSavedBikes } from "./SavedBikesProvider";
import { BikeCard } from "./BikeCard";
import type { Brand, Category, Motorcycle, ShopSettings } from "@/lib/types";

interface InitialFilters {
  q: string;
  brand: string;
  category: string;
  condition: string;
  paperwork: string;
  year: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
}

interface SelectOption {
  value: string;
  label: string;
}

function LuxurySelect({
  value,
  options,
  onChange,
  className = "",
}: {
  value: string;
  options: SelectOption[];
  onChange: (val: string) => void;
  className?: string;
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

  const selected = options.find((o) => o.value === value) || options[0];

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-xs font-semibold transition backdrop-blur-md focus:outline-none ${
          open
            ? "border-[#cfa246] bg-white text-[#9b6f1c] ring-2 ring-[#cfa246]/20"
            : "border-[#e3d4b7] bg-white/75 text-[#2b2118] hover:border-[#cfa246] hover:bg-white"
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#9b6f1c] transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="glass-panel absolute left-0 right-0 z-30 mt-1.5 max-h-60 min-w-[180px] overflow-y-auto rounded-2xl p-1.5 shadow-xl shadow-[#9b6f1c]/15">
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "bg-[#fdf6e4] text-[#9b6f1c]"
                    : "text-[#4a3b2c] hover:bg-white/70"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#9b6f1c]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function CatalogClient({
  initialItems,
  initialTotal,
  brands,
  categories,
  initialFilters,
  settings,
}: {
  initialItems: Motorcycle[];
  initialTotal: number;
  brands: Brand[];
  categories: Category[];
  initialFilters: InitialFilters;
  settings: ShopSettings;
}) {
  const { locale, t } = useLocale();
  const { recentBikes } = useSavedBikes();
  const router = useRouter();

  const [items, setItems] = useState<Motorcycle[]>(initialItems);
  const [total, setTotal] = useState<number>(initialTotal);
  const [filters, setFilters] = useState<InitialFilters>(initialFilters);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const buildSearchParams = (f: InitialFilters, offset = 0, limit = 12) => {
    const sp = new URLSearchParams();
    if (f.q) sp.set("q", f.q);
    if (f.brand) sp.set("brand", f.brand);
    if (f.category) sp.set("category", f.category);
    if (f.condition) sp.set("condition", f.condition);
    if (f.paperwork) sp.set("paperwork", f.paperwork);
    if (f.year) sp.set("year", f.year);
    if (f.minPrice) sp.set("minPrice", f.minPrice);
    if (f.maxPrice) sp.set("maxPrice", f.maxPrice);
    if (f.sort && f.sort !== "newest") sp.set("sort", f.sort);
    sp.set("limit", String(limit));
    sp.set("offset", String(offset));
    return sp;
  };

  const applyFilters = async (next: InitialFilters) => {
    setFilters(next);
    setLoading(true);
    const urlParams = buildSearchParams(next, 0, 12);
    urlParams.delete("limit");
    urlParams.delete("offset");
    const qs = urlParams.toString();
    router.replace(qs ? `/bikes?${qs}` : "/bikes", { scroll: false });

    try {
      const apiParams = buildSearchParams(next, 0, 12);
      const res = await fetch(`/api/bikes?${apiParams.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  };

  // Debounce text search input
  const [searchInput, setSearchInput] = useState(initialFilters.q);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.q) {
        applyFilters({ ...filters, q: searchInput });
      }
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const handleLoadMore = async () => {
    setLoadingMore(true);
    try {
      const apiParams = buildSearchParams(filters, items.length, 12);
      const res = await fetch(`/api/bikes?${apiParams.toString()}`);
      const data = await res.json();
      setItems((prev) => [...prev, ...(data.items || [])]);
      setTotal(data.total || total);
    } finally {
      setLoadingMore(false);
    }
  };

  const resetAll = () => {
    setSearchInput("");
    applyFilters({
      q: "",
      brand: "",
      category: "",
      condition: "",
      paperwork: "",
      year: "",
      minPrice: "",
      maxPrice: "",
      sort: "newest",
    });
  };

  const hasActiveFilters = Boolean(
    filters.q ||
      filters.brand ||
      filters.category ||
      filters.condition ||
      filters.paperwork ||
      filters.year ||
      filters.minPrice ||
      filters.maxPrice
  );

  const sortOptions: SelectOption[] = [
    { value: "newest", label: t.sortNewest },
    { value: "price_asc", label: t.sortPriceAsc },
    { value: "price_desc", label: t.sortPriceDesc },
  ];

  const brandOptions: SelectOption[] = [
    { value: "", label: t.all },
    ...brands.map((b) => ({ value: b.slug, label: b.name })),
  ];

  const categoryOptions: SelectOption[] = [
    { value: "", label: t.all },
    ...categories.map((c) => ({
      value: c.slug,
      label: locale === "km" ? `${c.name_km} (${c.name_en})` : c.name_en,
    })),
  ];

  const conditionOptions: SelectOption[] = [
    { value: "", label: t.all },
    { value: "brand_new", label: locale === "km" ? "ថ្មីកេស (Brand New)" : "Brand New" },
    { value: "used", label: locale === "km" ? "មួយទឹក (Used)" : "Used" },
    { value: "pre_order", label: locale === "km" ? "កក់ទុក (Pre-Order)" : "Pre-Order" },
  ];

  const paperworkOptions: SelectOption[] = [
    { value: "", label: t.all },
    { value: "tax_paper", label: locale === "km" ? "ក្រដាសពន្ធ (Tax Paper)" : "Tax Paper" },
    { value: "plate_number", label: locale === "km" ? "ផ្លាកលេខ (Plate Number)" : "Plate Number" },
  ];

  return (
    <div className="mx-auto max-w-[1560px] px-4 py-8 sm:px-6 lg:px-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#2b2118] sm:text-3xl">
            {t.catalogTitle}
          </h1>
          <p className="mt-1 text-sm font-medium text-[#7a6855]">
            {total} {locale === "km" ? "គ្រឿង" : "motorcycles found"}
          </p>
        </div>

        <div className="flex w-full items-center gap-2.5 sm:w-auto">
          <LuxurySelect
            value={filters.sort}
            options={sortOptions}
            onChange={(val) => applyFilters({ ...filters, sort: val })}
            className="flex-1 sm:min-w-[200px] sm:flex-initial"
          />

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#e3d4b7] bg-white/80 px-4 py-2 text-xs font-bold text-[#2b2118] shadow-sm backdrop-blur-md hover:border-[#cfa246] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#9b6f1c]" />
            <span>{locale === "km" ? "តម្រង" : "Filters"}</span>
          </button>
        </div>
      </div>

      {/* Frosted Glass Search Bar */}
      <div className="relative mt-6">
        <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9b6f1c]" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="glass-panel w-full rounded-full py-3.5 pl-12 pr-11 text-sm text-[#2b2118] placeholder:text-[#8a7967] focus:border-[#cfa246] focus:outline-none"
        />
        {searchInput && (
          <button
            type="button"
            onClick={() => setSearchInput("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#7a6855] hover:bg-white/70 hover:text-[#2b2118]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[230px_1fr]">
        {/* Compact Frosted Glass Sidebar Filters */}
        <aside
          className={`${
            showFilters ? "block" : "hidden"
          } glass-panel space-y-3 rounded-2xl p-4 lg:block lg:self-start`}
        >
          <div className="flex items-center justify-between border-b border-[#e5d8bf]/70 pb-2.5">
            <h2 className="text-sm font-extrabold text-[#2b2118]">
              {locale === "km" ? "តម្រងស្វែងរក" : "Filters"}
            </h2>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="text-[11px] font-bold text-[#9b6f1c] hover:underline"
              >
                {t.clearFilters}
              </button>
            )}
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#6b5844]">
              {t.filterBrand}
            </label>
            <LuxurySelect
              value={filters.brand}
              options={brandOptions}
              onChange={(val) => applyFilters({ ...filters, brand: val })}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#6b5844]">
              {t.filterCategory}
            </label>
            <LuxurySelect
              value={filters.category}
              options={categoryOptions}
              onChange={(val) => applyFilters({ ...filters, category: val })}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#6b5844]">
              {t.filterCondition}
            </label>
            <LuxurySelect
              value={filters.condition}
              options={conditionOptions}
              onChange={(val) => applyFilters({ ...filters, condition: val })}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#6b5844]">
              {t.filterPaperwork}
            </label>
            <LuxurySelect
              value={filters.paperwork}
              options={paperworkOptions}
              onChange={(val) => applyFilters({ ...filters, paperwork: val })}
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#6b5844]">
              {t.filterPrice} (USD)
            </label>
            <div className="mt-1 grid grid-cols-2 gap-1.5">
              <input
                type="number"
                placeholder="Min $"
                value={filters.minPrice}
                onChange={(e) =>
                  applyFilters({ ...filters, minPrice: e.target.value })
                }
                className="w-full rounded-xl border border-[#e3d4b7] bg-white/75 px-2.5 py-1.5 text-xs text-[#2b2118] placeholder:text-[#8a7967] focus:border-[#cfa246] focus:outline-none"
              />
              <input
                type="number"
                placeholder="Max $"
                value={filters.maxPrice}
                onChange={(e) =>
                  applyFilters({ ...filters, maxPrice: e.target.value })
                }
                className="w-full rounded-xl border border-[#e3d4b7] bg-white/75 px-2.5 py-1.5 text-xs text-[#2b2118] placeholder:text-[#8a7967] focus:border-[#cfa246] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#6b5844]">
              {locale === "km" ? "ឆ្នាំផលិត" : "Model Year"}
            </label>
            <input
              type="number"
              placeholder="e.g. 2026"
              value={filters.year}
              onChange={(e) => applyFilters({ ...filters, year: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#e3d4b7] bg-white/75 px-3 py-1.5 text-xs text-[#2b2118] placeholder:text-[#8a7967] focus:border-[#cfa246] focus:outline-none"
            />
          </div>
        </aside>

        {/* Results Grid */}
        <div>
          {loading ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="glass-card h-80 animate-pulse rounded-2xl p-4"
                >
                  <div className="h-44 rounded-xl bg-[#e8decb]/60" />
                  <div className="mt-4 h-4 w-2/3 rounded bg-[#e8decb]/60" />
                  <div className="mt-2 h-4 w-1/3 rounded bg-[#e8decb]/60" />
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="glass-panel rounded-3xl p-12 text-center">
              <p className="text-base font-semibold text-[#4a3b2c]">
                {t.noResults}
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="btn-gold mt-4 inline-flex items-center rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider"
              >
                {t.clearFilters}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                {items.map((bike) => (
                  <BikeCard key={bike.id} bike={bike} settings={settings} />
                ))}
              </div>

              {items.length < total && (
                <div className="mt-8 text-center">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={handleLoadMore}
                    className="glass-panel inline-flex items-center justify-center rounded-full px-7 py-3 text-sm font-bold text-[#2b2118] transition hover:border-[#cfa246] hover:text-[#9b6f1c] disabled:opacity-50"
                  >
                    {loadingMore ? "..." : t.loadMore}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Recently Viewed */}
      {recentBikes.length > 0 && (
        <section className="mt-14 border-t border-[#e5d8bf] pt-10">
          <h2 className="text-xl font-extrabold text-[#2b2118]">
            {locale === "km" ? "ម៉ូតូដែលទើបតែបានមើល" : "Recently Viewed"}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {recentBikes.slice(0, 4).map((rb) => (
              <BikeCard key={rb.id} bike={rb} settings={settings} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
