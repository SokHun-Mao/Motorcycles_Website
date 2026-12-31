"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Brand, Category } from "@/lib/types";

export function BrandsCategoriesClient({
  initialBrands,
  initialCategories,
}: {
  initialBrands: Brand[];
  initialCategories: Category[];
}) {
  const [brands, setBrands] = useState<Brand[]>(initialBrands);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [error, setError] = useState("");

  const [brandName, setBrandName] = useState("");
  const [brandLogo, setBrandLogo] = useState("");

  const [catEn, setCatEn] = useState("");
  const [catKm, setCatKm] = useState("");

  const addBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const slug = brandName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const res = await fetch("/api/admin/brands", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: brandName,
        slug,
        logo_url: brandLogo || null,
        sort_order: brands.length + 1,
      }),
    });
    if (res.ok) {
      const created = await res.json();
      setBrands([...brands, created]);
      setBrandName("");
      setBrandLogo("");
    }
  };

  const updateBrand = async (next: Brand) => {
    setBrands(brands.map((item) => (item.id === next.id ? next : item)));
    await fetch("/api/admin/brands", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
  };

  const deleteBrand = async (b: Brand) => {
    if (!confirm(`Delete brand "${b.name}"?`)) return;
    setError("");
    const res = await fetch(`/api/admin/brands/${b.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.detail || "Cannot delete brand");
      return;
    }
    setBrands(brands.filter((item) => item.id !== b.id));
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const slug = catEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name_en: catEn,
        name_km: catKm,
        slug,
        sort_order: categories.length + 1,
      }),
    });
    if (res.ok) {
      const created = await res.json();
      setCategories([...categories, created]);
      setCatEn("");
      setCatKm("");
    }
  };

  const updateCategory = async (next: Category) => {
    setCategories(categories.map((item) => (item.id === next.id ? next : item)));
    await fetch("/api/admin/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
  };

  const deleteCategory = async (c: Category) => {
    if (!confirm(`Delete category "${c.name_en}"?`)) return;
    setError("");
    const res = await fetch(`/api/admin/categories/${c.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.detail || "Cannot delete category");
      return;
    }
    setCategories(categories.filter((item) => item.id !== c.id));
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Brands */}
        <section className="glass-panel space-y-5 rounded-2xl p-6">
          <h2 className="text-lg font-black uppercase tracking-wide text-[#2b2118]">
            Brands
          </h2>
          <form onSubmit={addBrand} className="flex flex-col gap-2 sm:flex-row">
            <input
              required
              placeholder="Brand name (e.g. Kawasaki)"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="flex-1 rounded-xl border border-[#dfcda9] bg-white px-3 py-2 text-sm focus:border-[#9b6f1c] focus:outline-none"
            />
            <input
              placeholder="Logo URL (optional)"
              value={brandLogo}
              onChange={(e) => setBrandLogo(e.target.value)}
              className="flex-1 rounded-xl border border-[#dfcda9] bg-white px-3 py-2 text-sm focus:border-[#9b6f1c] focus:outline-none"
            />
            <button
              type="submit"
              className="btn-gold inline-flex items-center justify-center gap-1 rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>

          <div className="divide-y divide-[#efe6d5]">
            {brands.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-2 py-3">
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[#2b2118]">{b.name}</div>
                  <div className="text-xs text-[#7a6855]">{b.slug}</div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={b.sort_order}
                    onChange={(e) =>
                      updateBrand({ ...b, sort_order: Number(e.target.value) })
                    }
                    title="Sort order"
                    className="w-14 rounded-lg border border-[#dfcda9] bg-white px-2 py-1 text-center text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => updateBrand({ ...b, is_active: !b.is_active })}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      b.is_active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-[#f5efe2] text-[#7a6855]"
                    }`}
                  >
                    {b.is_active ? "Active" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBrand(b)}
                    className="rounded-full border border-[#e3d4b7] bg-white p-1.5 text-red-600 hover:bg-red-50"
                    title="Delete brand"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Categories */}
        <section className="glass-panel space-y-5 rounded-2xl p-6">
          <h2 className="text-lg font-black uppercase tracking-wide text-[#2b2118]">
            Categories
          </h2>
          <form onSubmit={addCategory} className="flex flex-col gap-2 sm:flex-row">
            <input
              required
              placeholder="English (e.g. Touring)"
              value={catEn}
              onChange={(e) => setCatEn(e.target.value)}
              className="flex-1 rounded-xl border border-[#dfcda9] bg-white px-3 py-2 text-sm focus:border-[#9b6f1c] focus:outline-none"
            />
            <input
              required
              placeholder="Khmer (e.g. ម៉ូតូដំណើរកម្សាន្ត)"
              value={catKm}
              onChange={(e) => setCatKm(e.target.value)}
              className="flex-1 rounded-xl border border-[#dfcda9] bg-white px-3 py-2 text-sm focus:border-[#9b6f1c] focus:outline-none"
            />
            <button
              type="submit"
              className="btn-gold inline-flex items-center justify-center gap-1 rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>

          <div className="divide-y divide-[#efe6d5]">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-2 py-3">
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[#2b2118]">
                    {c.name_km} ({c.name_en})
                  </div>
                  <div className="text-xs text-[#7a6855]">{c.slug}</div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={c.sort_order}
                    onChange={(e) =>
                      updateCategory({ ...c, sort_order: Number(e.target.value) })
                    }
                    title="Sort order"
                    className="w-14 rounded-lg border border-[#dfcda9] bg-white px-2 py-1 text-center text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => updateCategory({ ...c, is_active: !c.is_active })}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      c.is_active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-[#f5efe2] text-[#7a6855]"
                    }`}
                  >
                    {c.is_active ? "Active" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(c)}
                    className="rounded-full border border-[#e3d4b7] bg-white p-1.5 text-red-600 hover:bg-red-50"
                    title="Delete category"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
