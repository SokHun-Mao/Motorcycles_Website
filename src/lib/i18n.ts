import type {
  BikeCondition,
  BikePaperwork,
  Locale,
  Motorcycle,
  ShopSettings,
  StockStatus,
} from "./types";

export const DICTIONARY = {
  km: {
    siteTagline: "ហាងលក់ម៉ូតូទំនើប • ថ្មីកេស និង មួយទឹកគុណភាពខ្ពស់",
    navHome: "ទំព័រដើម",
    navCatalog: "ម៉ូតូទាំងអស់",
    navAdmin: "គ្រប់គ្រង",
    heroBadge: "ម៉ូតូមកដល់ថ្មីៗ ២០២៦",
    heroTitle: "ស្វែងរកម៉ូតូក្នុងក្តីស្រមៃរបស់អ្នក",
    heroSubtitle:
      "ពិនិត្យលក្ខណៈបច្ចេកទេស ជ្រើសរើសពណ៌ និងសាកសួរព័ត៌មានតាម Telegram បានភ្លាមៗ។",
    exploreCatalog: "ទស្សនាម៉ូតូទាំងអស់",
    chatTelegram: "សាកសួរព័ត៌មានតាម Telegram",
    browseByCategory: "ប្រភេទម៉ូតូ",
    browseByBrand: "ម៉ាកល្បីៗ",
    featuredArrivals: "ម៉ូតូពិសេស & មកដល់ថ្មី",
    viewAll: "មើលទាំងអស់",
    viewDetails: "មើលលម្អិត",
    trustTitle: "ហេតុអ្វីជ្រើសរើសហាងយើង?",
    trustWarranty: "ធានាម៉ាស៊ីន ១ ឆ្នាំ",
    trustWarrantyDesc: "ធានាគុណភាពពិតប្រាកដ និងសេវាថែទាំ។",
    trustInstallment: "បង់រំលស់ងាយស្រួល",
    trustInstallmentDesc: "អនុម័តរហ័ស ការប្រាក់ទាប ឯកសារតិច។",
    trustPaperwork: "ឯកសារស្របច្បាប់ ១០០%",
    trustPaperworkDesc: "ក្រដាសពន្ធ និងកាត់ឈ្មោះផ្លាកលេខត្រឹមត្រូវ។",
    shopLocation: "ទីតាំងហាង & ទំនាក់ទំនង",
    openHours: "បើករៀងរាល់ថ្ងៃ: 8:00 AM – 7:00 PM",
    openMaps: "បើកផែនទី Google Maps",
    callNow: "ទំនាក់ទំនងតាមទូរស័ព្ទ",
    catalogTitle: "បញ្ជីម៉ូតូទាំងអស់",
    searchPlaceholder: "ស្វែងរកម៉ូដែល ម៉ាក ឬ កម្លាំង (cc)...",
    filterBrand: "ម៉ាក",
    filterCategory: "ប្រភេទ",
    filterCondition: "ស្ថានភាព",
    filterPaperwork: "ឯកសារ",
    filterPrice: "តម្លៃ",
    all: "ទាំងអស់",
    sortNewest: "មកដល់ថ្មីបំផុត",
    sortPriceAsc: "តម្លៃ៖ ទាប ទៅ ខ្ពស់",
    sortPriceDesc: "តម្លៃ៖ ខ្ពស់ ទៅ ទាប",
    loadMore: "បង្ហាញបន្ថែម",
    noResults: "សូមអភ័យទោស! រកមិនឃើញម៉ូតូដែលត្រូវនឹងការស្វែងរករបស់លោកអ្នកទេ។",
    clearFilters: "សម្អាតតម្រង",
    colorVariants: "ជម្រើសពណ៌",
    shopNotes: "កំណត់សម្គាល់ពីហាង",
    techSpecs: "លក្ខណៈបច្ចេកទេស",
    specEngine: "ម៉ាស៊ីន",
    specDisplacement: "កម្លាំងម៉ាស៊ីន",
    specCooling: "ប្រព័ន្ធបញ្ចុះកម្តៅ",
    specTransmission: "ប្រអប់លេខ",
    specFuelSystem: "ប្រព័ន្ធប្រេង",
    specFuelTank: "ចំណុះធុងសាំង",
    specBrakes: "ប្រព័ន្ធហ្វ្រាំង",
    specKey: "សោ",
    specDashboard: "កុងទ័រ",
    specLighting: "ភ្លើង",
    specSeatHeight: "កម្ពស់កែប",
    specWeight: "ទម្ងន់",
    sendToTelegram: "សាកសួរតម្លៃតាម Telegram",
    copyLink: "ចម្លងតំណ",
    copied: "បានចម្លង!",
    installmentTitle: "គណនាបង់រំលស់ប៉ាន់ស្មាន",
    downPayment: "ប្រាក់កក់",
    months: "រយៈពេល",
    estMonthly: "បង់ប្រចាំខែប៉ាន់ស្មាន",
    includeInTelegram: "រួមបញ្ចូលក្នុងសារ Telegram",
    relatedBikes: "ម៉ូតូស្រដៀងគ្នា",
    contactForPrice: "សូមសាកសួរតម្លៃផ្ទាល់",
    backToCatalog: "ត្រឡប់ទៅបញ្ជីម៉ូតូ",
  },
  en: {
    siteTagline: "Premier Motorcycle Showroom • Brand New & Quality Pre-Owned",
    navHome: "Home",
    navCatalog: "All Bikes",
    navAdmin: "Admin",
    heroBadge: "2026 New Arrivals",
    heroTitle: "Find Your Next Ride in Phnom Penh",
    heroSubtitle:
      "Explore full specifications, compare colors, and connect with our showroom team on Telegram.",
    exploreCatalog: "Explore Catalog",
    chatTelegram: "Inquire on Telegram",
    browseByCategory: "Browse by Category",
    browseByBrand: "Popular Brands",
    featuredArrivals: "Featured & New Arrivals",
    viewAll: "View All",
    viewDetails: "View Details",
    trustTitle: "Why Buy From Us?",
    trustWarranty: "1-Year Engine Warranty",
    trustWarrantyDesc: "Verified inspection and after-sales service.",
    trustInstallment: "Easy Installments",
    trustInstallmentDesc: "Fast approval with low monthly rates.",
    trustPaperwork: "100% Legal Paperwork",
    trustPaperworkDesc: "Genuine tax paper and plate transfer support.",
    shopLocation: "Shop Location & Contact",
    openHours: "Open Daily: 8:00 AM – 7:00 PM",
    openMaps: "Open Google Maps",
    callNow: "Call Showroom",
    catalogTitle: "Motorcycle Catalog",
    searchPlaceholder: "Search model, brand, or cc...",
    filterBrand: "Brand",
    filterCategory: "Category",
    filterCondition: "Condition",
    filterPaperwork: "Paperwork",
    filterPrice: "Price Range",
    all: "All",
    sortNewest: "Newest Arrivals",
    sortPriceAsc: "Price: Low to High",
    sortPriceDesc: "Price: High to Low",
    loadMore: "Load More",
    noResults: "No motorcycles match your filters.",
    clearFilters: "Reset Filters",
    colorVariants: "Available Colors",
    shopNotes: "Shop Notes",
    techSpecs: "Technical Specifications",
    specEngine: "Engine Type",
    specDisplacement: "Displacement",
    specCooling: "Cooling System",
    specTransmission: "Transmission",
    specFuelSystem: "Fuel System",
    specFuelTank: "Fuel Tank",
    specBrakes: "Brakes",
    specKey: "Key System",
    specDashboard: "Dashboard",
    specLighting: "Lighting",
    specSeatHeight: "Seat Height",
    specWeight: "Weight",
    sendToTelegram: "Inquire on Telegram",
    copyLink: "Copy Link",
    copied: "Copied!",
    installmentTitle: "Installment Estimator",
    downPayment: "Down Payment",
    months: "Term",
    estMonthly: "Est. Monthly Payment",
    includeInTelegram: "Included in Telegram message",
    relatedBikes: "Related Motorcycles",
    contactForPrice: "Inquire for Price",
    backToCatalog: "Back to Catalog",
  },
} as const;

export function getConditionLabel(condition: BikeCondition, locale: Locale): string {
  const map: Record<BikeCondition, { km: string; en: string }> = {
    brand_new: { km: "ថ្មីកេស", en: "Brand New" },
    used: { km: "មួយទឹក", en: "Used" },
    pre_order: { km: "កក់ទុក", en: "Pre-Order" },
  };
  return map[condition]?.[locale] ?? condition;
}

export function getPaperworkLabel(paperwork: BikePaperwork, locale: Locale): string {
  const map: Record<BikePaperwork, { km: string; en: string }> = {
    tax_paper: { km: "ក្រដាសពន្ធ", en: "Tax Paper" },
    plate_number: { km: "ផ្លាកលេខ", en: "Plate Number" },
    pending: { km: "រង់ចាំឯកសារ", en: "Pending" },
  };
  return map[paperwork]?.[locale] ?? paperwork;
}

export function getStockLabel(status: StockStatus, locale: Locale): string {
  const map: Record<StockStatus, { km: string; en: string }> = {
    in_stock: { km: "មានក្នុងស្តុក", en: "In Stock" },
    coming_soon: { km: "មកដល់ឆាប់ៗ", en: "Coming Soon" },
    sold_out: { km: "លក់អស់ហើយ", en: "Sold Out" },
  };
  return map[status]?.[locale] ?? status;
}

export function formatBikePrice(
  priceUsd: number | null,
  showPrice: boolean,
  priceLabel: string | null,
  locale: Locale
): string {
  if (!showPrice || priceUsd === null || priceUsd === undefined) {
    return priceLabel || DICTIONARY[locale].contactForPrice;
  }
  return `$${Number(priceUsd).toLocaleString("en-US", {
    maximumFractionDigits: 0,
  })}`;
}

export function calculateMonthlyInstallment(
  priceUsd: number,
  downPaymentPct: number,
  months: number,
  monthlyInterestPct: number
): number {
  const principal = priceUsd * (1 - downPaymentPct / 100);
  if (principal <= 0 || months <= 0) return 0;
  const totalInterest = principal * (monthlyInterestPct / 100) * months;
  return Math.round((principal + totalInterest) / months);
}

export function buildTelegramUrl(params: {
  settings: ShopSettings;
  bike: Motorcycle;
  selectedColorName: string;
  bikeUrl: string;
  installmentSummary?: string;
  direct?: boolean;
}): string {
  const { settings, bike, selectedColorName, bikeUrl, installmentSummary, direct } = params;
  const conditionKm = getConditionLabel(bike.condition, "km");
  const paperworkKm = getPaperworkLabel(bike.paperwork, "km");
  const priceText = direct
    ? "សូមសាកសួរតម្លៃផ្ទាល់"
    : formatBikePrice(bike.price_usd, bike.show_price, bike.price_label, "km");

  let message = settings.telegram_template
    .replaceAll("{title}", bike.title)
    .replaceAll("{year}", String(bike.model_year))
    .replaceAll("{condition}", conditionKm)
    .replaceAll("{paperwork}", paperworkKm)
    .replaceAll("{color}", selectedColorName || "Default")
    .replaceAll("{price}", priceText)
    .replaceAll("{url}", bikeUrl)
    .replaceAll("{installment}", installmentSummary ? `${installmentSummary}\n` : "");

  // Clean up extra blank lines if installment was empty
  message = message.replace(/\n{3,}/g, "\n\n").trim();

  const rawTarget = direct
    ? settings.telegram_contact_username || "sokhun_MSH"
    : settings.telegram_username;

  const cleanUsername = rawTarget
    .replace(/^https?:\/\/t\.me\//i, "")
    .replace(/^@/, "")
    .split(/[/?#]/)[0];

  // Telegram Bots use ?start=<slug> deep-links so the bot can auto-reply with full bike details
  if (!direct && cleanUsername.toLowerCase().endsWith("bot")) {
    const startPayload = bike.slug.slice(0, 64);
    return `https://t.me/${cleanUsername}?start=${encodeURIComponent(startPayload)}`;
  }

  return `https://t.me/${cleanUsername}?text=${encodeURIComponent(message)}`;
}

/**
 * Returns the direct customer contact Telegram URL (staff account),
 * kept separate from the product-info Telegram bot.
 */
export function getContactTelegramUrl(
  settings: Pick<ShopSettings, "telegram_contact_username" | "telegram_username">
): string {
  const raw = settings.telegram_contact_username || "sokhun_MSH";
  const clean = raw
    .replace(/^https?:\/\/t\.me\//i, "")
    .replace(/^@/, "")
    .split(/[/?#]/)[0];
  return `https://t.me/${clean || "sokhun_MSH"}`;
}
