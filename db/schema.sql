-- Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enums (idempotent creation)
DO $$ BEGIN
    CREATE TYPE bike_condition AS ENUM ('brand_new', 'used', 'pre_order');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE bike_paperwork AS ENUM ('tax_paper', 'plate_number', 'pending');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE stock_status AS ENUM ('in_stock', 'coming_soon', 'sold_out');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE inquiry_channel AS ENUM ('telegram', 'copy_link', 'phone');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Brands
CREATE TABLE IF NOT EXISTS brands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    logo_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Categories
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name_en VARCHAR(100) NOT NULL,
    name_km VARCHAR(120) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    icon_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Admin Users (Staff)
CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'editor',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Motorcycles (Core Catalog)
CREATE TABLE IF NOT EXISTS motorcycles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE RESTRICT,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    created_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL UNIQUE,
    model_year INT NOT NULL CHECK (model_year BETWEEN 1980 AND 2035),
    condition bike_condition NOT NULL DEFAULT 'brand_new',
    paperwork bike_paperwork NOT NULL DEFAULT 'tax_paper',
    stock_status stock_status NOT NULL DEFAULT 'in_stock',
    price_usd NUMERIC(10, 2) CHECK (price_usd IS NULL OR price_usd >= 0),
    show_price BOOLEAN NOT NULL DEFAULT TRUE,
    price_label VARCHAR(80),
    notes_km TEXT,
    notes_en TEXT,
    specs JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    view_count BIGINT NOT NULL DEFAULT 0,
    telegram_click_count BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Color Variants
CREATE TABLE IF NOT EXISTS motorcycle_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    motorcycle_id UUID NOT NULL REFERENCES motorcycles(id) ON DELETE CASCADE,
    color_name_en VARCHAR(80) NOT NULL,
    color_name_km VARCHAR(100),
    hex_code VARCHAR(7) CHECK (hex_code ~ '^#[0-9A-Fa-f]{6}$'),
    sku VARCHAR(80),
    stock_status stock_status NOT NULL DEFAULT 'in_stock',
    price_override_usd NUMERIC(10, 2) CHECK (price_override_usd IS NULL OR price_override_usd >= 0),
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Image Gallery
CREATE TABLE IF NOT EXISTS motorcycle_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    motorcycle_id UUID NOT NULL REFERENCES motorcycles(id) ON DELETE CASCADE,
    variant_id UUID REFERENCES motorcycle_variants(id) ON DELETE SET NULL,
    image_url TEXT NOT NULL,
    alt_text VARCHAR(200),
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Telegram / Inquiry Click Events (Lightweight Analytics)
CREATE TABLE IF NOT EXISTS inquiry_events (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    motorcycle_id UUID NOT NULL REFERENCES motorcycles(id) ON DELETE CASCADE,
    variant_id UUID REFERENCES motorcycle_variants(id) ON DELETE SET NULL,
    channel inquiry_channel NOT NULL DEFAULT 'telegram',
    source_page VARCHAR(60) NOT NULL DEFAULT 'detail',
    referrer TEXT,
    user_agent_hash VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Singleton Shop Settings
CREATE TABLE IF NOT EXISTS shop_settings (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    shop_name VARCHAR(150) NOT NULL,
    telegram_username VARCHAR(100) NOT NULL,
    phone_primary VARCHAR(40),
    facebook_url TEXT,
    google_maps_url TEXT,
    address_km TEXT,
    address_en TEXT,
    telegram_template TEXT NOT NULL,
    installment_widget_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    default_interest_rate_pct NUMERIC(5, 2) DEFAULT 1.35,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast catalog filtering & sorting
CREATE INDEX IF NOT EXISTS idx_motorcycles_catalog_filter
    ON motorcycles (is_published, stock_status, brand_id, category_id, price_usd);

CREATE INDEX IF NOT EXISTS idx_motorcycles_featured_recent
    ON motorcycles (is_featured, created_at DESC)
    WHERE is_published = TRUE;

CREATE INDEX IF NOT EXISTS idx_motorcycles_specs_gin
    ON motorcycles USING GIN (specs);

CREATE INDEX IF NOT EXISTS idx_variants_motorcycle
    ON motorcycle_variants (motorcycle_id, sort_order);

CREATE INDEX IF NOT EXISTS idx_images_motorcycle_primary
    ON motorcycle_images (motorcycle_id, is_primary DESC, sort_order);

CREATE INDEX IF NOT EXISTS idx_inquiry_events_bike_time
    ON inquiry_events (motorcycle_id, created_at DESC);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_brands_updated_at ON brands;
CREATE TRIGGER trg_brands_updated_at
    BEFORE UPDATE ON brands FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_categories_updated_at ON categories;
CREATE TRIGGER trg_categories_updated_at
    BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON admin_users;
CREATE TRIGGER trg_admin_users_updated_at
    BEFORE UPDATE ON admin_users FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_motorcycles_updated_at ON motorcycles;
CREATE TRIGGER trg_motorcycles_updated_at
    BEFORE UPDATE ON motorcycles FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_shop_settings_updated_at ON shop_settings;
CREATE TRIGGER trg_shop_settings_updated_at
    BEFORE UPDATE ON shop_settings FOR EACH ROW EXECUTE FUNCTION set_updated_at();
