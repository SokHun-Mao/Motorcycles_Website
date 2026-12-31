"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ChevronDown, Plus, Save, Trash2, Upload } from "lucide-react";
import type { Brand, Category, Motorcycle } from "@/lib/types";

interface VariantDraft {
  color_name_en: string;
  color_name_km: string;
  hex_code: string;
  sku: string;
  price_override_usd: string;
}

interface ImageDraft {
  image_url: string;
  alt_text: string;
  is_primary: boolean;
  variant_index: number | null;
}

export function BikeFormClient({
  brands,
  categories,
  initialBike,
}: {
  brands: Brand[];
  categories: Category[];
  initialBike?: Motorcycle;
}) {
  const router = useRouter();
  const isEdit = Boolean(initialBike);

  const [title, setTitle] = useState(initialBike?.title || "");
  const [slug, setSlug] = useState(initialBike?.slug || "");
  const [brandId, setBrandId] = useState(
    initialBike?.brand_id || brands[0]?.id || ""
  );
  const [categoryId, setCategoryId] = useState(
    initialBike?.category_id || categories[0]?.id || ""
  );
  const [modelYear, setModelYear] = useState(
    String(initialBike?.model_year || 2026)
  );
  const [condition, setCondition] = useState(
    initialBike?.condition || "brand_new"
  );
  const [paperwork, setPaperwork] = useState(
    initialBike?.paperwork || "tax_paper"
  );
  const [stockStatus, setStockStatus] = useState(
    initialBike?.stock_status || "in_stock"
  );
  const [priceUsd, setPriceUsd] = useState(
    initialBike?.price_usd !== null && initialBike?.price_usd !== undefined
      ? String(initialBike.price_usd)
      : ""
  );
  const [showPrice, setShowPrice] = useState(initialBike?.show_price ?? true);
  const [priceLabel, setPriceLabel] = useState(
    initialBike?.price_label || "Contact for Price"
  );
  const [notesKm, setNotesKm] = useState(initialBike?.notes_km || "");
  const [notesEn, setNotesEn] = useState(initialBike?.notes_en || "");
  const [isFeatured, setIsFeatured] = useState(
    initialBike?.is_featured ?? false
  );
  const [isPublished, setIsPublished] = useState(
    initialBike?.is_published ?? true
  );

  const [specs, setSpecs] = useState({
    displacement_cc: String(initialBike?.specs?.displacement_cc || ""),
    engine_type: initialBike?.specs?.engine_type || "",
    cooling: initialBike?.specs?.cooling || "",
    transmission: initialBike?.specs?.transmission || "",
    fuel_system: initialBike?.specs?.fuel_system || "",
    fuel_tank_l: initialBike?.specs?.fuel_tank_l || "",
    brakes: initialBike?.specs?.brakes || "",
    key_type: initialBike?.specs?.key_type || "",
    dashboard: initialBike?.specs?.dashboard || "",
    lighting: initialBike?.specs?.lighting || "",
    seat_height_mm: initialBike?.specs?.seat_height_mm || "",
    weight_kg: initialBike?.specs?.weight_kg || "",
  });

  const [variants, setVariants] = useState<VariantDraft[]>(
    initialBike?.variants?.map((v) => ({
      color_name_en: v.color_name_en,
      color_name_km: v.color_name_km || "",
      hex_code: v.hex_code || "#111111",
      sku: v.sku || "",
      price_override_usd:
        v.price_override_usd !== null ? String(v.price_override_usd) : "",
    })) || [
      {
        color_name_en: "Matte Black",
        color_name_km: "ខ្មៅក្រម៉ៅ",
        hex_code: "#1F2024",
        sku: "",
        price_override_usd: "",
      },
    ]
  );

  const [images, setImages] = useState<ImageDraft[]>(
    initialBike?.images?.map((img) => {
      const vIdx =
        img.variant_id && initialBike.variants
          ? initialBike.variants.findIndex((v) => v.id === img.variant_id)
          : -1;
      return {
        image_url: img.image_url,
        alt_text: img.alt_text || "",
        is_primary: img.is_primary,
        variant_index: vIdx >= 0 ? vIdx : null,
      };
    }) || [{ image_url: "", alt_text: "", is_primary: true, variant_index: null }]
  );

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append("files", file));
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Image upload failed");
        return;
      }
      const urls = (data.urls || []) as string[];
      setImages((prev) => {
        const cleaned = prev.filter((img) => img.image_url.trim() !== "");
        const added = urls.map((url, idx) => ({
          image_url: url,
          alt_text: title || "Motorcycle photo",
          is_primary: cleaned.length === 0 && idx === 0,
          variant_index: null,
        }));
        return [...cleaned, ...added];
      });
    } catch {
      setError("Failed to upload images");
    } finally {
      setUploading(false);
    }
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEdit) {
      const autoSlug = `${val}-${modelYear}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setSlug(autoSlug);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      brand_id: brandId,
      category_id: categoryId,
      title,
      slug,
      model_year: Number(modelYear),
      condition,
      paperwork,
      stock_status: stockStatus,
      price_usd: priceUsd ? Number(priceUsd) : null,
      show_price: showPrice,
      price_label: showPrice ? null : priceLabel,
      notes_km: notesKm,
      notes_en: notesEn,
      is_featured: isFeatured,
      is_published: isPublished,
      specs: {
        ...specs,
        displacement_cc: specs.displacement_cc
          ? Number(specs.displacement_cc)
          : undefined,
      },
      variants,
      images,
    };

    try {
      const res = await fetch(
        isEdit ? `/api/admin/bikes/${initialBike!.id}` : "/api/admin/bikes",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save motorcycle");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Inventory</span>
      </Link>

      <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
        {isEdit ? `Edit: ${initialBike?.title}` : "Add New Motorcycle"}
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-8">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {/* Basic Info */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900">Basic Information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Title *
              </label>
              <input
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Honda ADV 160"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                URL Slug *
              </label>
              <input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="honda-adv-160-2026"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-red-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Brand *
              </label>
              <div className="relative mt-1">
                <select
                  value={brandId}
                  onChange={(e) => setBrandId(e.target.value)}
                  className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-3.5 pr-10 text-sm font-medium text-slate-800 shadow-xs transition hover:border-[#cfa246]/70 hover:bg-white focus:border-[#9b6f1c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#cfa246]/20"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9b6f1c]" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Category *
              </label>
              <div className="relative mt-1">
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-3.5 pr-10 text-sm font-medium text-slate-800 shadow-xs transition hover:border-[#cfa246]/70 hover:bg-white focus:border-[#9b6f1c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#cfa246]/20"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name_en} ({c.name_km})
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9b6f1c]" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Model Year *
              </label>
              <input
                type="number"
                required
                min={1980}
                max={2035}
                value={modelYear}
                onChange={(e) => setModelYear(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#9b6f1c] focus:outline-none focus:ring-2 focus:ring-[#cfa246]/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Condition
              </label>
              <div className="relative mt-1">
                <select
                  value={condition}
                  onChange={(e) =>
                    setCondition(e.target.value as Motorcycle["condition"])
                  }
                  className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-3.5 pr-10 text-sm font-medium text-slate-800 shadow-xs transition hover:border-[#cfa246]/70 hover:bg-white focus:border-[#9b6f1c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#cfa246]/20"
                >
                  <option value="brand_new">Brand New (ថ្មីកេស)</option>
                  <option value="used">Used (មួយទឹក)</option>
                  <option value="pre_order">Pre-Order (កក់ទុក)</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9b6f1c]" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Paperwork
              </label>
              <div className="relative mt-1">
                <select
                  value={paperwork}
                  onChange={(e) =>
                    setPaperwork(e.target.value as Motorcycle["paperwork"])
                  }
                  className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-3.5 pr-10 text-sm font-medium text-slate-800 shadow-xs transition hover:border-[#cfa246]/70 hover:bg-white focus:border-[#9b6f1c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#cfa246]/20"
                >
                  <option value="tax_paper">Tax Paper (ក្រដាសពន្ធ)</option>
                  <option value="plate_number">Plate Number (ផ្លាកលេខ)</option>
                  <option value="pending">Pending (រង់ចាំ)</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9b6f1c]" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Stock Status
              </label>
              <div className="relative mt-1">
                <select
                  value={stockStatus}
                  onChange={(e) =>
                    setStockStatus(e.target.value as Motorcycle["stock_status"])
                  }
                  className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-3.5 pr-10 text-sm font-medium text-slate-800 shadow-xs transition hover:border-[#cfa246]/70 hover:bg-white focus:border-[#9b6f1c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#cfa246]/20"
                >
                  <option value="in_stock">In Stock</option>
                  <option value="coming_soon">Coming Soon</option>
                  <option value="sold_out">Sold Out</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9b6f1c]" />
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Price (USD)
              </label>
              <input
                type="number"
                step="0.01"
                value={priceUsd}
                onChange={(e) => setPriceUsd(e.target.value)}
                placeholder="3450"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Custom Label (if price hidden)
              </label>
              <input
                value={priceLabel}
                onChange={(e) => setPriceLabel(e.target.value)}
                placeholder="Contact for Price"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-red-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-col justify-end gap-2 pb-1">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={showPrice}
                  onChange={(e) => setShowPrice(e.target.checked)}
                  className="h-4 w-4 rounded accent-red-600"
                />
                Show Exact Price
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded accent-red-600"
                />
                Featured on Home Page
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 rounded accent-red-600"
                />
                Published
              </label>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Shop Notes (Khmer)
              </label>
              <textarea
                rows={3}
                value={notesKm}
                onChange={(e) => setNotesKm(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Shop Notes (English)
              </label>
              <textarea
                rows={3}
                value={notesEn}
                onChange={(e) => setNotesEn(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-red-500 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Specs */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Technical Specifications
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { key: "displacement_cc", label: "Displacement (cc)", type: "number" },
              { key: "engine_type", label: "Engine Type" },
              { key: "cooling", label: "Cooling System" },
              { key: "transmission", label: "Transmission" },
              { key: "fuel_system", label: "Fuel System" },
              { key: "fuel_tank_l", label: "Fuel Tank (L)" },
              { key: "brakes", label: "Brakes (ABS/CBS)" },
              { key: "key_type", label: "Key System" },
              { key: "dashboard", label: "Dashboard" },
              { key: "lighting", label: "Lighting" },
              { key: "seat_height_mm", label: "Seat Height" },
              { key: "weight_kg", label: "Weight" },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-semibold text-slate-600">
                  {field.label}
                </label>
                <input
                  type={field.type || "text"}
                  value={specs[field.key as keyof typeof specs]}
                  onChange={(e) =>
                    setSpecs({ ...specs, [field.key]: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-red-500 focus:outline-none"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Color Variants */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Color Variants</h2>
            <button
              type="button"
              onClick={() =>
                setVariants([
                  ...variants,
                  {
                    color_name_en: "",
                    color_name_km: "",
                    hex_code: "#1F2024",
                    sku: "",
                    price_override_usd: "",
                  },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              <Plus className="h-3.5 w-3.5" /> Add Color
            </button>
          </div>
          <div className="space-y-3">
            {variants.map((v, idx) => (
              <div
                key={idx}
                className="grid items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 sm:grid-cols-[50px_1fr_1fr_100px_36px]"
              >
                <input
                  type="color"
                  value={v.hex_code || "#111111"}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx].hex_code = e.target.value;
                    setVariants(next);
                  }}
                  className="h-9 w-11 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                />
                <input
                  placeholder="Color Name (EN)"
                  value={v.color_name_en}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx].color_name_en = e.target.value;
                    setVariants(next);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm"
                />
                <input
                  placeholder="ឈ្មោះពណ៌ (KM)"
                  value={v.color_name_km}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx].color_name_km = e.target.value;
                    setVariants(next);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm"
                />
                <input
                  type="number"
                  placeholder="Price $"
                  value={v.price_override_usd}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx].price_override_usd = e.target.value;
                    setVariants(next);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setVariants(variants.filter((_, i) => i !== idx))
                  }
                  className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Image Gallery */}
        <section className="rounded-2xl border border-[#e8decb] bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#2b2118]">
                Photos (Multiple Images)
              </h2>
              <p className="text-xs text-[#7a6855]">
                Upload multiple photos from your device or paste image URLs
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="btn-gold inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider shadow-sm">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? "Uploading..." : "Upload Photos"}</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  disabled={uploading}
                  onChange={(e) => handleFileUpload(e.target.files)}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  setImages([
                    ...images,
                    { image_url: "", alt_text: "", is_primary: images.length === 0, variant_index: null },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#e3d4b7] bg-[#f5efe2] px-3.5 py-1.5 text-xs font-bold text-[#4a3b2c] hover:bg-[#eadfc9]"
              >
                <Plus className="h-3.5 w-3.5" /> Add URL
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {images.map((img, idx) => (
              <div
                key={idx}
                className="grid items-center gap-3 rounded-xl border border-[#eadfc9] bg-[#fdfbf7] p-3 sm:grid-cols-[64px_1fr_140px_90px_36px]"
              >
                <div className="h-12 w-16 overflow-hidden rounded-lg border border-[#e3d4b7] bg-white">
                  {img.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img.image_url}
                      alt={img.alt_text || "Preview"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[10px] text-[#a89885]">
                      No img
                    </div>
                  )}
                </div>
                <input
                  placeholder="https://... or /uploads/bikes/..."
                  value={img.image_url}
                  onChange={(e) => {
                    const next = [...images];
                    next[idx].image_url = e.target.value;
                    setImages(next);
                  }}
                  className="rounded-lg border border-[#dfcda9] bg-white px-3 py-1.5 text-sm text-[#2b2118] focus:border-[#9b6f1c] focus:outline-none"
                />
                <select
                  value={img.variant_index === null ? "" : String(img.variant_index)}
                  onChange={(e) => {
                    const next = [...images];
                    next[idx].variant_index =
                      e.target.value === "" ? null : Number(e.target.value);
                    setImages(next);
                  }}
                  className="rounded-lg border border-[#dfcda9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#4a3b2c] focus:border-[#9b6f1c] focus:outline-none"
                  title="Assign to color variant"
                >
                  <option value="">All Colors</option>
                  {variants.map((v, vIdx) => (
                    <option key={vIdx} value={String(vIdx)}>
                      {v.color_name_en || `Color ${vIdx + 1}`}
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#4a3b2c]">
                  <input
                    type="radio"
                    name="primary_img"
                    checked={img.is_primary}
                    onChange={() =>
                      setImages(
                        images.map((item, i) => ({
                          ...item,
                          is_primary: i === idx,
                        }))
                      )
                    }
                    className="accent-[#9b6f1c]"
                  />
                  Primary
                </label>
                <button
                  type="button"
                  onClick={() => setImages(images.filter((_, i) => i !== idx))}
                  className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="flex justify-end gap-3">
          <Link
            href="/admin"
            className="rounded-full border border-[#e3d4b7] bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#4a3b2c] hover:bg-[#f5efe2]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-wider shadow-sm disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save Motorcycle"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
