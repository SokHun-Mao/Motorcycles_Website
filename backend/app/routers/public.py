import hashlib
from typing import Any
from fastapi import APIRouter, HTTPException, Query, Request
from ..db import get_conn
from ..schemas import TrackEventRequest

router = APIRouter(prefix="/api", tags=["public"])


def _serialize_bike(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": str(row["id"]),
        "brand_id": str(row["brand_id"]),
        "category_id": str(row["category_id"]),
        "brand_name": row.get("brand_name"),
        "brand_slug": row.get("brand_slug"),
        "category_name_en": row.get("category_name_en"),
        "category_name_km": row.get("category_name_km"),
        "category_slug": row.get("category_slug"),
        "title": row["title"],
        "slug": row["slug"],
        "model_year": row["model_year"],
        "condition": row["condition"],
        "paperwork": row["paperwork"],
        "stock_status": row["stock_status"],
        "price_usd": float(row["price_usd"]) if row.get("price_usd") is not None else None,
        "show_price": bool(row["show_price"]),
        "price_label": row.get("price_label"),
        "notes_km": row.get("notes_km"),
        "notes_en": row.get("notes_en"),
        "specs": row.get("specs") or {},
        "is_featured": bool(row["is_featured"]),
        "is_published": bool(row["is_published"]),
        "view_count": int(row.get("view_count") or 0),
        "telegram_click_count": int(row.get("telegram_click_count") or 0),
        "created_at": row["created_at"].isoformat() if row.get("created_at") else None,
        "updated_at": row["updated_at"].isoformat() if row.get("updated_at") else None,
        "primary_image_url": row.get("primary_image_url"),
    }


@router.get("/health")
def health():
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT 1 AS ok")
            cur.fetchone()
    return {"status": "ok", "backend": "fastapi"}


def _serialize_settings(row: dict[str, Any] | None) -> dict[str, Any]:
    if not row:
        return {
            "id": 1,
            "shop_name": "Phnom Penh Moto Hub",
            "telegram_username": "MotoCambodia_bot",
            "telegram_contact_username": "sokhun_MSH",
            "phone_primary": "+855 12 345 678",
            "facebook_url": None,
            "google_maps_url": None,
            "address_km": "ភ្នំពេញ",
            "address_en": "Phnom Penh, Cambodia",
            "telegram_template": "សួស្តីបង! ខ្ញុំចាប់អារម្មណ៍ម៉ូតូនេះ៖\n• ម៉ូដែល: {title} ({year})\n• ពណ៌: {color}\n• តម្លៃ: {price}\n• Link: {url}",
            "installment_widget_enabled": True,
            "default_interest_rate_pct": 1.35,
            "updated_at": None,
        }
    return {
        **row,
        "default_interest_rate_pct": float(row.get("default_interest_rate_pct") or 1.35),
        "updated_at": row["updated_at"].isoformat() if row.get("updated_at") else None,
    }


def _fetch_brands(cur) -> list[dict[str, Any]]:
    cur.execute(
        """
        SELECT id, name, slug, logo_url, is_active, sort_order
        FROM brands
        WHERE is_active = TRUE
        ORDER BY sort_order ASC, name ASC
        """
    )
    return [{**r, "id": str(r["id"])} for r in cur.fetchall()]


def _fetch_categories(cur) -> list[dict[str, Any]]:
    cur.execute(
        """
        SELECT id, name_en, name_km, slug, icon_url, is_active, sort_order
        FROM categories
        WHERE is_active = TRUE
        ORDER BY sort_order ASC, name_en ASC
        """
    )
    return [{**r, "id": str(r["id"])} for r in cur.fetchall()]


def _fetch_bikes_list(cur, limit: int, featured_first: bool = True) -> list[dict[str, Any]]:
    order = "m.is_featured DESC, m.created_at DESC" if featured_first else "m.created_at DESC"
    cur.execute(
        f"""
        SELECT
            m.*,
            b.name AS brand_name,
            b.slug AS brand_slug,
            c.name_en AS category_name_en,
            c.name_km AS category_name_km,
            c.slug AS category_slug,
            (
                SELECT image_url FROM motorcycle_images mi
                WHERE mi.motorcycle_id = m.id
                ORDER BY mi.is_primary DESC, mi.sort_order ASC
                LIMIT 1
            ) AS primary_image_url
        FROM motorcycles m
        JOIN brands b ON b.id = m.brand_id
        JOIN categories c ON c.id = m.category_id
        WHERE m.is_published = TRUE
        ORDER BY {order}
        LIMIT %s
        """,
        (limit,),
    )
    return [_serialize_bike(r) for r in cur.fetchall()]


@router.get("/bootstrap")
def get_storefront_bootstrap():
    """Consolidated storefront payload: settings, brands, categories, featured & catalog bikes in 1 request."""
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM shop_settings WHERE id = 1 LIMIT 1")
            settings_row = cur.fetchone()
            brands = _fetch_brands(cur)
            categories = _fetch_categories(cur)
            catalog = _fetch_bikes_list(cur, limit=48, featured_first=False)
            cur.execute("SELECT COUNT(*)::int AS total FROM motorcycles WHERE is_published = TRUE")
            total_count = int((cur.fetchone() or {}).get("total") or len(catalog))
            featured = sorted(
                catalog,
                key=lambda b: (b.get("is_featured", False), b.get("created_at") or ""),
                reverse=True,
            )[:8]

    return {
        "settings": _serialize_settings(settings_row),
        "brands": brands,
        "categories": categories,
        "featured": featured,
        "catalog": {"items": catalog, "total": total_count},
    }


@router.get("/settings")
def get_shop_settings():
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM shop_settings WHERE id = 1 LIMIT 1")
            row = cur.fetchone()
    return _serialize_settings(row)


@router.get("/brands")
def get_active_brands():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _fetch_brands(cur)


@router.get("/categories")
def get_active_categories():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _fetch_categories(cur)


@router.get("/bikes/featured")
def get_featured_bikes(limit: int = Query(default=8, ge=1, le=24)):
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _fetch_bikes_list(cur, limit=limit, featured_first=True)


@router.get("/bikes")
def list_bikes(
    q: str | None = None,
    brand: str | None = None,
    category: str | None = None,
    condition: str | None = None,
    paperwork: str | None = None,
    year: int | None = None,
    minPrice: float | None = None,
    maxPrice: float | None = None,
    sort: str = "newest",
    limit: int = Query(default=12, ge=1, le=48),
    offset: int = Query(default=0, ge=0),
):
    conditions = ["m.is_published = TRUE"]
    params: list[Any] = []

    if q and q.strip():
        pat = f"%{q.strip()}%"
        conditions.append(
            "(m.title ILIKE %s OR b.name ILIKE %s OR (m.specs->>'displacement_cc') ILIKE %s)"
        )
        params.extend([pat, pat, pat])
    if brand:
        conditions.append("b.slug = %s")
        params.append(brand.strip())
    if category:
        conditions.append("c.slug = %s")
        params.append(category.strip())
    if condition:
        conditions.append("m.condition::text = %s")
        params.append(condition.strip())
    if paperwork:
        conditions.append("m.paperwork::text = %s")
        params.append(paperwork.strip())
    if year is not None:
        conditions.append("m.model_year = %s")
        params.append(year)
    if minPrice is not None:
        conditions.append("(m.price_usd IS NOT NULL AND m.price_usd >= %s)")
        params.append(minPrice)
    if maxPrice is not None:
        conditions.append("(m.price_usd IS NOT NULL AND m.price_usd <= %s)")
        params.append(maxPrice)

    where_sql = " AND ".join(conditions)

    order_sql = "m.created_at DESC"
    if sort == "price_asc":
        order_sql = "m.price_usd ASC NULLS LAST, m.created_at DESC"
    elif sort == "price_desc":
        order_sql = "m.price_usd DESC NULLS LAST, m.created_at DESC"

    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                f"""
                SELECT COUNT(*)::int AS total
                FROM motorcycles m
                JOIN brands b ON b.id = m.brand_id
                JOIN categories c ON c.id = m.category_id
                WHERE {where_sql}
                """,
                params,
            )
            total = cur.fetchone()["total"]

            cur.execute(
                f"""
                SELECT
                    m.*,
                    b.name AS brand_name, b.slug AS brand_slug,
                    c.name_en AS category_name_en, c.name_km AS category_name_km, c.slug AS category_slug,
                    (
                        SELECT image_url FROM motorcycle_images mi
                        WHERE mi.motorcycle_id = m.id
                        ORDER BY mi.is_primary DESC, mi.sort_order ASC
                        LIMIT 1
                    ) AS primary_image_url
                FROM motorcycles m
                JOIN brands b ON b.id = m.brand_id
                JOIN categories c ON c.id = m.category_id
                WHERE {where_sql}
                ORDER BY {order_sql}
                LIMIT %s OFFSET %s
                """,
                [*params, limit, offset],
            )
            rows = cur.fetchall()

    return {"items": [_serialize_bike(r) for r in rows], "total": total}


@router.get("/bikes/{slug}")
def get_bike_detail(slug: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT
                    m.*,
                    b.name AS brand_name, b.slug AS brand_slug,
                    c.name_en AS category_name_en, c.name_km AS category_name_km, c.slug AS category_slug
                FROM motorcycles m
                JOIN brands b ON b.id = m.brand_id
                JOIN categories c ON c.id = m.category_id
                WHERE m.slug = %s AND m.is_published = TRUE
                LIMIT 1
                """,
                (slug,),
            )
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="Motorcycle not found")

            bike = _serialize_bike(row)

            cur.execute(
                """
                SELECT * FROM motorcycle_variants
                WHERE motorcycle_id = %s
                ORDER BY sort_order ASC, created_at ASC
                """,
                (bike["id"],),
            )
            variants = cur.fetchall()

            cur.execute(
                """
                SELECT * FROM motorcycle_images
                WHERE motorcycle_id = %s
                ORDER BY is_primary DESC, sort_order ASC, created_at ASC
                """,
                (bike["id"],),
            )
            images = cur.fetchall()

            cur.execute(
                """
                SELECT
                    m.*,
                    b.name AS brand_name, b.slug AS brand_slug,
                    c.name_en AS category_name_en, c.name_km AS category_name_km, c.slug AS category_slug,
                    (
                        SELECT image_url FROM motorcycle_images mi
                        WHERE mi.motorcycle_id = m.id
                        ORDER BY mi.is_primary DESC, mi.sort_order ASC
                        LIMIT 1
                    ) AS primary_image_url
                FROM motorcycles m
                JOIN brands b ON b.id = m.brand_id
                JOIN categories c ON c.id = m.category_id
                WHERE m.is_published = TRUE
                  AND m.id != %s
                  AND (m.category_id = %s OR m.brand_id = %s)
                ORDER BY (m.category_id = %s) DESC, m.created_at DESC
                LIMIT 4
                """,
                (bike["id"], bike["category_id"], bike["brand_id"], bike["category_id"]),
            )
            related = cur.fetchall()

    bike["variants"] = [
        {
            "id": str(v["id"]),
            "motorcycle_id": str(v["motorcycle_id"]),
            "color_name_en": v["color_name_en"],
            "color_name_km": v["color_name_km"],
            "hex_code": v["hex_code"],
            "sku": v["sku"],
            "stock_status": v["stock_status"],
            "price_override_usd": float(v["price_override_usd"])
            if v.get("price_override_usd") is not None
            else None,
            "sort_order": v["sort_order"],
        }
        for v in variants
    ]
    bike["images"] = [
        {
            "id": str(img["id"]),
            "motorcycle_id": str(img["motorcycle_id"]),
            "variant_id": str(img["variant_id"]) if img.get("variant_id") else None,
            "image_url": img["image_url"],
            "alt_text": img["alt_text"],
            "is_primary": bool(img["is_primary"]),
            "sort_order": img["sort_order"],
        }
        for img in images
    ]
    bike["primary_image_url"] = (
        bike["images"][0]["image_url"] if bike["images"] else None
    )

    return {
        "bike": bike,
        "related": [_serialize_bike(r) for r in related],
    }


@router.post("/analytics/track")
def track_event(payload: TrackEventRequest, request: Request):
    with get_conn() as conn:
        with conn.cursor() as cur:
            if payload.type == "view":
                cur.execute(
                    "UPDATE motorcycles SET view_count = view_count + 1 WHERE id = %s",
                    (payload.motorcycleId,),
                )
            elif payload.type == "inquiry":
                ua = request.headers.get("user-agent", "")
                ua_hash = hashlib.sha256(ua.encode("utf-8")).hexdigest() if ua else None
                referrer = request.headers.get("referer")
                cur.execute(
                    """
                    INSERT INTO inquiry_events (
                        motorcycle_id, variant_id, channel, source_page, referrer, user_agent_hash
                    ) VALUES (%s, %s, %s, %s, %s, %s)
                    """,
                    (
                        payload.motorcycleId,
                        payload.variantId,
                        payload.channel,
                        payload.sourcePage[:60],
                        referrer,
                        ua_hash,
                    ),
                )
                if payload.channel == "telegram":
                    cur.execute(
                        "UPDATE motorcycles SET telegram_click_count = telegram_click_count + 1 WHERE id = %s",
                        (payload.motorcycleId,),
                    )
        conn.commit()
    return {"ok": True}
