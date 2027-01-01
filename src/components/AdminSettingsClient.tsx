"use client";

import { useState } from "react";
import { Check, Save } from "lucide-react";
import type { ShopSettings } from "@/lib/types";

export function AdminSettingsClient({
  initialSettings,
}: {
  initialSettings: ShopSettings;
}) {
  const [form, setForm] = useState({
    shop_name: initialSettings.shop_name,
    telegram_username: initialSettings.telegram_username,
    telegram_contact_username: initialSettings.telegram_contact_username || "sokhun_MSH",
    admin_telegram_chat_id: initialSettings.admin_telegram_chat_id || "",
    phone_primary: initialSettings.phone_primary || "",
    facebook_url: initialSettings.facebook_url || "",
    tiktok_url: initialSettings.tiktok_url || "",
    google_maps_url: initialSettings.google_maps_url || "",
    address_km: initialSettings.address_km || "",
    address_en: initialSettings.address_en || "",
    telegram_template: initialSettings.telegram_template,
    installment_widget_enabled: initialSettings.installment_widget_enabled,
    default_interest_rate_pct: String(initialSettings.default_interest_rate_pct),
    hero_title_km: initialSettings.hero_title_km || "",
    hero_title_en: initialSettings.hero_title_en || "",
    hero_subtitle_km: initialSettings.hero_subtitle_km || "",
    hero_subtitle_en: initialSettings.hero_subtitle_en || "",
    hero_image_url: initialSettings.hero_image_url || "",
    promo_title_km: initialSettings.promo_title_km || "",
    promo_title_en: initialSettings.promo_title_en || "",
    promo_badge_value: initialSettings.promo_badge_value || "10%",
    promo_image_url: initialSettings.promo_image_url || "",
  });

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          default_interest_rate_pct: Number(form.default_interest_rate_pct),
        }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-1 w-full rounded-xl border border-[#dfcda9] bg-white px-3.5 py-2 text-sm text-[#2b2118] focus:border-[#9b6f1c] focus:outline-none";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-[#2b2118]">
        Shop &amp; Homepage Settings
      </h1>
      <p className="mt-1 text-sm text-[#7a6855]">
        Update your Telegram bot, social links, homepage banners, and inquiry template.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {/* General Contact & Socials */}
        <section className="glass-panel space-y-4 rounded-2xl p-6">
          <h2 className="text-base font-black uppercase tracking-wide text-[#2b2118]">
            Contact &amp; Social Links
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Shop Name *
              </label>
              <input
                required
                value={form.shop_name}
                onChange={(e) => setForm({ ...form, shop_name: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Telegram Bot (Send Product Info, without @) *
              </label>
              <input
                required
                value={form.telegram_username}
                onChange={(e) =>
                  setForm({ ...form, telegram_username: e.target.value })
                }
                placeholder="MotoCambodia_bot"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Telegram Contact (Direct Chat, without @)
              </label>
              <input
                value={form.telegram_contact_username}
                onChange={(e) =>
                  setForm({ ...form, telegram_contact_username: e.target.value })
                }
                placeholder="sokhun_MSH"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Admin Telegram Chat IDs (comma-separated for multiple admins)
              </label>
              <input
                value={form.admin_telegram_chat_id}
                onChange={(e) =>
                  setForm({ ...form, admin_telegram_chat_id: e.target.value })
                }
                placeholder="Send /myid to @MotoCambodia_bot (e.g. 9118776580, 123456789)"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Primary Phone
              </label>
              <input
                value={form.phone_primary}
                onChange={(e) =>
                  setForm({ ...form, phone_primary: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Facebook Page URL
              </label>
              <input
                value={form.facebook_url}
                onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                TikTok Profile URL
              </label>
              <input
                value={form.tiktok_url}
                onChange={(e) => setForm({ ...form, tiktok_url: e.target.value })}
                placeholder="https://www.tiktok.com/@yourshop"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Google Maps URL
              </label>
              <input
                value={form.google_maps_url}
                onChange={(e) =>
                  setForm({ ...form, google_maps_url: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Address (Khmer)
              </label>
              <textarea
                rows={2}
                value={form.address_km}
                onChange={(e) => setForm({ ...form, address_km: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Address (English)
              </label>
              <textarea
                rows={2}
                value={form.address_en}
                onChange={(e) => setForm({ ...form, address_en: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Homepage Banner Manager */}
        <section className="glass-panel space-y-4 rounded-2xl p-6">
          <h2 className="text-base font-black uppercase tracking-wide text-[#2b2118]">
            Homepage Hero &amp; Promo Banner Manager
          </h2>
          <p className="text-xs text-[#7a6855]">
            Leave blank to keep the default showroom headline and image.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Hero Headline (Khmer)
              </label>
              <input
                value={form.hero_title_km}
                onChange={(e) =>
                  setForm({ ...form, hero_title_km: e.target.value })
                }
                placeholder="បង្ហាញពីស្ទីលរបស់អ្នក"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Hero Headline (English)
              </label>
              <input
                value={form.hero_title_en}
                onChange={(e) =>
                  setForm({ ...form, hero_title_en: e.target.value })
                }
                placeholder="DEFINE YOUR OWN RIDE"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Hero Subtitle (Khmer)
              </label>
              <input
                value={form.hero_subtitle_km}
                onChange={(e) =>
                  setForm({ ...form, hero_subtitle_km: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Hero Subtitle (English)
              </label>
              <input
                value={form.hero_subtitle_en}
                onChange={(e) =>
                  setForm({ ...form, hero_subtitle_en: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#5c4a38]">
                Hero Background Image URL (default: /images/hero-showroom.jpg)
              </label>
              <input
                value={form.hero_image_url}
                onChange={(e) =>
                  setForm({ ...form, hero_image_url: e.target.value })
                }
                placeholder="/images/hero-showroom.jpg or https://..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 border-t border-[#e5d8bf] pt-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Promo Banner Title (Khmer)
              </label>
              <input
                value={form.promo_title_km}
                onChange={(e) =>
                  setForm({ ...form, promo_title_km: e.target.value })
                }
                placeholder="ទិញម៉ូតូថ្ងៃនេះ ទទួលបានកាដូជាច្រើន"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Promo Banner Title (English)
              </label>
              <input
                value={form.promo_title_en}
                onChange={(e) =>
                  setForm({ ...form, promo_title_en: e.target.value })
                }
                placeholder="Ride Today with Easy Installments & Freebies"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Promo Highlight Value (e.g. 10% or 0%)
              </label>
              <input
                value={form.promo_badge_value}
                onChange={(e) =>
                  setForm({ ...form, promo_badge_value: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Promo Background Image URL (default: /images/promo-banner.jpg)
              </label>
              <input
                value={form.promo_image_url}
                onChange={(e) =>
                  setForm({ ...form, promo_image_url: e.target.value })
                }
                placeholder="/images/promo-banner.jpg or https://..."
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Telegram Template & Installment */}
        <section className="glass-panel space-y-4 rounded-2xl p-6">
          <h2 className="text-base font-black uppercase tracking-wide text-[#2b2118]">
            Telegram Template &amp; Installment
          </h2>
          <div>
            <label className="block text-xs font-bold text-[#5c4a38]">
              Telegram Message Template
            </label>
            <p className="mt-0.5 text-[11px] text-[#7a6855]">
              Placeholders: {"{title}"}, {"{year}"}, {"{condition}"}, {"{paperwork}"}, {"{color}"}, {"{price}"}, {"{url}"}, {"{installment}"}
            </p>
            <textarea
              rows={6}
              required
              value={form.telegram_template}
              onChange={(e) =>
                setForm({ ...form, telegram_template: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#dfcda9] bg-white px-3.5 py-2 font-mono text-xs text-[#2b2118] focus:border-[#9b6f1c] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 border-t border-[#e5d8bf] pt-4 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-[#2b2118]">
              <input
                type="checkbox"
                checked={form.installment_widget_enabled}
                onChange={(e) =>
                  setForm({
                    ...form,
                    installment_widget_enabled: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded accent-[#9b6f1c]"
              />
              Enable Installment Estimator Widget
            </label>

            <div>
              <label className="block text-xs font-bold text-[#5c4a38]">
                Default Monthly Interest Rate (%)
              </label>
              <input
                type="number"
                step="0.05"
                value={form.default_interest_rate_pct}
                onChange={(e) =>
                  setForm({ ...form, default_interest_rate_pct: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          {saved && (
            <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700">
              <Check className="h-4 w-4" /> Saved!
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-wider shadow-sm disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
