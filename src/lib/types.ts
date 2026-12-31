export type BikeCondition = "brand_new" | "used" | "pre_order";
export type BikePaperwork = "tax_paper" | "plate_number" | "pending";
export type StockStatus = "in_stock" | "coming_soon" | "sold_out";
export type InquiryChannel = "telegram" | "copy_link" | "phone";
export type Locale = "km" | "en";

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface Category {
  id: string;
  name_en: string;
  name_km: string;
  slug: string;
  icon_url: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface MotorcycleSpecs {
  displacement_cc?: number;
  engine_type?: string;
  cooling?: string;
  transmission?: string;
  fuel_system?: string;
  fuel_tank_l?: string;
  brakes?: string;
  key_type?: string;
  dashboard?: string;
  lighting?: string;
  seat_height_mm?: string;
  weight_kg?: string;
  [key: string]: string | number | undefined;
}

export interface MotorcycleVariant {
  id: string;
  motorcycle_id: string;
  color_name_en: string;
  color_name_km: string | null;
  hex_code: string | null;
  sku: string | null;
  stock_status: StockStatus;
  price_override_usd: number | null;
  sort_order: number;
}

export interface MotorcycleImage {
  id: string;
  motorcycle_id: string;
  variant_id: string | null;
  image_url: string;
  alt_text: string | null;
  is_primary: boolean;
  sort_order: number;
}

export interface Motorcycle {
  id: string;
  brand_id: string;
  category_id: string;
  brand_name?: string;
  brand_slug?: string;
  category_name_en?: string;
  category_name_km?: string;
  category_slug?: string;
  title: string;
  slug: string;
  model_year: number;
  condition: BikeCondition;
  paperwork: BikePaperwork;
  stock_status: StockStatus;
  price_usd: number | null;
  show_price: boolean;
  price_label: string | null;
  notes_km: string | null;
  notes_en: string | null;
  specs: MotorcycleSpecs;
  is_featured: boolean;
  is_published: boolean;
  view_count: number;
  telegram_click_count: number;
  created_at: string;
  updated_at: string;
  primary_image_url?: string | null;
  variants?: MotorcycleVariant[];
  images?: MotorcycleImage[];
}

export interface ShopSettings {
  id: number;
  shop_name: string;
  telegram_username: string;
  telegram_contact_username?: string | null;
  admin_telegram_chat_id?: string | null;
  phone_primary: string | null;
  facebook_url: string | null;
  tiktok_url?: string | null;
  google_maps_url: string | null;
  address_km: string | null;
  address_en: string | null;
  telegram_template: string;
  installment_widget_enabled: boolean;
  default_interest_rate_pct: number;
  hero_title_km?: string | null;
  hero_title_en?: string | null;
  hero_subtitle_km?: string | null;
  hero_subtitle_en?: string | null;
  hero_image_url?: string | null;
  promo_title_km?: string | null;
  promo_title_en?: string | null;
  promo_badge_value?: string | null;
  promo_image_url?: string | null;
  updated_at: string;
}

export interface AdminUserItem {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface AdminSession {
  userId: string;
  email: string;
  fullName: string;
  role: string;
}
