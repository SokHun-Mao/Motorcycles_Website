from typing import Any, Literal
from pydantic import BaseModel


class TrackEventRequest(BaseModel):
    type: Literal["view", "inquiry"]
    motorcycleId: str
    variantId: str | None = None
    channel: Literal["telegram", "copy_link", "phone"] = "telegram"
    sourcePage: str = "detail"


class LoginRequest(BaseModel):
    email: str
    password: str


class VariantInput(BaseModel):
    color_name_en: str
    color_name_km: str | None = None
    hex_code: str | None = None
    sku: str | None = None
    stock_status: str = "in_stock"
    price_override_usd: float | None = None


class ImageInput(BaseModel):
    image_url: str
    alt_text: str | None = None
    is_primary: bool = False
    variant_index: int | None = None


class MotorcycleCreate(BaseModel):
    brand_id: str
    category_id: str
    title: str
    slug: str
    model_year: int
    condition: str = "brand_new"
    paperwork: str = "tax_paper"
    stock_status: str = "in_stock"
    price_usd: float | None = None
    show_price: bool = True
    price_label: str | None = None
    notes_km: str | None = None
    notes_en: str | None = None
    specs: dict[str, Any] = {}
    is_featured: bool = False
    is_published: bool = True
    variants: list[VariantInput] = []
    images: list[ImageInput] = []


class MotorcyclePatch(BaseModel):
    brand_id: str | None = None
    category_id: str | None = None
    title: str | None = None
    slug: str | None = None
    model_year: int | None = None
    condition: str | None = None
    paperwork: str | None = None
    stock_status: str | None = None
    price_usd: float | None = None
    show_price: bool | None = None
    price_label: str | None = None
    notes_km: str | None = None
    notes_en: str | None = None
    specs: dict[str, Any] | None = None
    is_featured: bool | None = None
    is_published: bool | None = None
    variants: list[VariantInput] | None = None
    images: list[ImageInput] | None = None


class BrandCreate(BaseModel):
    name: str
    slug: str
    logo_url: str | None = None
    sort_order: int = 0


class BrandPatch(BaseModel):
    id: str
    name: str
    slug: str
    logo_url: str | None = None
    is_active: bool = True
    sort_order: int = 0


class CategoryCreate(BaseModel):
    name_en: str
    name_km: str
    slug: str
    sort_order: int = 0


class CategoryPatch(BaseModel):
    id: str
    name_en: str
    name_km: str
    slug: str
    is_active: bool = True
    sort_order: int = 0


class ShopSettingsUpdate(BaseModel):
    shop_name: str
    telegram_username: str
    telegram_contact_username: str | None = "sokhun_MSH"
    admin_telegram_chat_id: str | None = ""
    phone_primary: str | None = None
    facebook_url: str | None = None
    tiktok_url: str | None = None
    google_maps_url: str | None = None
    address_km: str | None = None
    address_en: str | None = None
    telegram_template: str
    installment_widget_enabled: bool = False
    default_interest_rate_pct: float = 1.35
    hero_title_km: str | None = None
    hero_title_en: str | None = None
    hero_subtitle_km: str | None = None
    hero_subtitle_en: str | None = None
    hero_image_url: str | None = None
    promo_title_km: str | None = None
    promo_title_en: str | None = None
    promo_badge_value: str | None = None
    promo_image_url: str | None = None


class AdminUserCreate(BaseModel):
    email: str
    full_name: str
    password: str
    role: str = "editor"


class AdminUserPatch(BaseModel):
    is_active: bool | None = None
    role: str | None = None
    new_password: str | None = None


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str
