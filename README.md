# Motorcycles — Luxury Motorcycle Catalog & Telegram Inquiry Platform

Bilingual (Khmer / English) motorcycle showcase built with **Next.js 15**, **FastAPI**, **Neon PostgreSQL**, and **Cloudflare R2**, featuring direct **Telegram Bot (`@MotoCambodia_bot`)** inquiry integration and an executive Admin Dashboard.

## Tech Stack
- **Frontend:** Next.js 15 (App Router), React 19, Tailwind CSS v4
- **Backend:** Python FastAPI, `psycopg_pool`, `boto3` (Cloudflare R2), PyJWT, bcrypt
- **Database:** Neon Serverless PostgreSQL
- **Media Storage:** Cloudflare R2 Object Storage

## Local Development

1. Copy `.env.example` to `.env` and fill in your Neon, Telegram Bot, and R2 credentials.
2. Run migrations & seed:
   ```powershell
   npm run db:migrate
   node scripts/migrate_v2.mjs
   npm run db:seed
   ```
3. Start FastAPI backend (`:8000`) and Next.js frontend (`:3000`):
   ```powershell
   npm run dev:backend
   npm run dev
   ```
