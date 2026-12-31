import fs from "node:fs";
import path from "node:path";
import { Pool } from "@neondatabase/serverless";

function loadEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadEnv();
  const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Missing DIRECT_URL or DATABASE_URL");

  const pool = new Pool({ connectionString });
  try {
    await pool.query(`
      ALTER TABLE shop_settings
        ADD COLUMN IF NOT EXISTS tiktok_url TEXT,
        ADD COLUMN IF NOT EXISTS hero_title_km VARCHAR(160),
        ADD COLUMN IF NOT EXISTS hero_title_en VARCHAR(160),
        ADD COLUMN IF NOT EXISTS hero_subtitle_km TEXT,
        ADD COLUMN IF NOT EXISTS hero_subtitle_en TEXT,
        ADD COLUMN IF NOT EXISTS hero_image_url TEXT,
        ADD COLUMN IF NOT EXISTS promo_title_km VARCHAR(160),
        ADD COLUMN IF NOT EXISTS promo_title_en VARCHAR(160),
        ADD COLUMN IF NOT EXISTS promo_badge_value VARCHAR(40),
        ADD COLUMN IF NOT EXISTS promo_image_url TEXT;
    `);
    console.log("shop_settings extended successfully.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
