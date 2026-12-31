import json
import uuid
from pathlib import Path
import boto3
from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile, status
from ..config import settings
from ..auth import (
    COOKIE_NAME,
    AdminSession,
    create_session_token,
    get_current_admin,
    hash_password,
    verify_password,
)
from ..db import get_conn
from ..schemas import (
    AdminUserCreate,
    AdminUserPatch,
    BrandCreate,
    BrandPatch,
    CategoryCreate,
    CategoryPatch,
    ChangePasswordRequest,
    LoginRequest,
    MotorcycleCreate,
    MotorcyclePatch,
    ShopSettingsUpdate,
)
from .public import _serialize_bike

router = APIRouter(prefix="/api/admin", tags=["admin"])

UPLOAD_DIR = Path(__file__).resolve().parents[3] / "public" / "uploads" / "bikes"


def _upload_to_r2(filename: str, content: bytes, content_type: str) -> str:
    client = boto3.client(
        "s3",
        endpoint_url=f"https://{settings.r2_account_id}.r2.cloudflarestorage.com",
        aws_access_key_id=settings.r2_access_key_id,
        aws_secret_access_key=settings.r2_secret_access_key,
        region_name="auto",
    )
    key = f"bikes/{filename}"
    client.put_object(
        Bucket=settings.r2_bucket_name,
        Key=key,
        Body=content,
        ContentType=content_type or "image/jpeg",
        CacheControl="public, max-age=31536000, immutable",
    )
    return f"{settings.r2_public_url.rstrip('/')}/{key}"


@router.post("/upload")
async def admin_upload_images(
    files: list[UploadFile] = File(...),
    session: AdminSession = Depends(get_current_admin),
):
    use_r2 = all(
        [
            settings.r2_account_id.strip(),
            settings.r2_access_key_id.strip(),
            settings.r2_secret_access_key.strip(),
            settings.r2_bucket_name.strip(),
            settings.r2_public_url.strip(),
        ]
    )

    if not use_r2:
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    uploaded_urls: list[str] = []
    allowed_exts = {".jpg", ".jpeg", ".png", ".webp", ".avif"}

    for f in files:
        ext = Path(f.filename or "").suffix.lower()
        if ext not in allowed_exts:
            ext = ".jpg"
        filename = f"{uuid.uuid4().hex}{ext}"
        content = await f.read()

        if use_r2:
            url = _upload_to_r2(filename, content, f.content_type or "image/jpeg")
            uploaded_urls.append(url)
        else:
            dest = UPLOAD_DIR / filename
            dest.write_bytes(content)
            uploaded_urls.append(f"/uploads/bikes/{filename}")

    return {"urls": uploaded_urls, "storage": "r2" if use_r2 else "local"}


@router.post("/login")
def admin_login(payload: LoginRequest, response: Response):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, email, password_hash, full_name, role, is_active
                FROM admin_users
                WHERE LOWER(email) = LOWER(%s)
                LIMIT 1
                """,
                (payload.email.strip(),),
            )
            user = cur.fetchone()
            if not user or not verify_password(payload.password, user["password_hash"]):
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid email or password",
                )
            if not user["is_active"]:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Account is disabled",
                )
            cur.execute(
                "UPDATE admin_users SET last_login_at = NOW() WHERE id = %s",
                (user["id"],),
            )
        conn.commit()

    session = AdminSession(
        userId=str(user["id"]),
        email=str(user["email"]),
        fullName=str(user["full_name"]),
        role=str(user["role"]),
    )
    token = create_session_token(session)
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        path="/",
        max_age=60 * 60 * 24 * 7,
    )
    return {"ok": True, "user": session.model_dump()}


@router.post("/logout")
def admin_logout(response: Response):
    response.delete_cookie(key=COOKIE_NAME, path="/")
    return {"ok": True}


@router.get("/me")
def admin_me(session: AdminSession = Depends(get_current_admin)):
    return session


@router.get("/bikes")
def admin_list_bikes(session: AdminSession = Depends(get_current_admin)):
    with get_conn() as conn:
        with conn.cursor() as cur:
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
                ORDER BY m.created_at DESC
                """
            )
            rows = cur.fetchall()
    return {"items": [_serialize_bike(r) for r in rows]}


@router.get("/bikes/{bike_id}")
def admin_get_bike(
    bike_id: str,
    session: AdminSession = Depends(get_current_admin),
):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM motorcycles WHERE id = %s LIMIT 1", (bike_id,))
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="Motorcycle not found")
            bike = _serialize_bike(row)

            cur.execute(
                "SELECT * FROM motorcycle_variants WHERE motorcycle_id = %s ORDER BY sort_order ASC",
                (bike_id,),
            )
            variants = cur.fetchall()
            cur.execute(
                "SELECT * FROM motorcycle_images WHERE motorcycle_id = %s ORDER BY is_primary DESC, sort_order ASC",
                (bike_id,),
            )
            images = cur.fetchall()

    bike["variants"] = [
        {
            **v,
            "id": str(v["id"]),
            "motorcycle_id": str(v["motorcycle_id"]),
            "price_override_usd": float(v["price_override_usd"])
            if v.get("price_override_usd") is not None
            else None,
        }
        for v in variants
    ]
    bike["images"] = [
        {
            **img,
            "id": str(img["id"]),
            "motorcycle_id": str(img["motorcycle_id"]),
            "variant_id": str(img["variant_id"]) if img.get("variant_id") else None,
        }
        for img in images
    ]
    return bike


@router.post("/bikes", status_code=201)
def admin_create_bike(
    payload: MotorcycleCreate,
    session: AdminSession = Depends(get_current_admin),
):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO motorcycles (
                    brand_id, category_id, created_by, title, slug, model_year,
                    condition, paperwork, stock_status, price_usd, show_price, price_label,
                    notes_km, notes_en, specs, is_featured, is_published
                ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                RETURNING id
                """,
                (
                    payload.brand_id,
                    payload.category_id,
                    session.userId,
                    payload.title.strip(),
                    payload.slug.strip(),
                    payload.model_year,
                    payload.condition,
                    payload.paperwork,
                    payload.stock_status,
                    payload.price_usd,
                    payload.show_price,
                    payload.price_label,
                    payload.notes_km,
                    payload.notes_en,
                    json.dumps(payload.specs),
                    payload.is_featured,
                    payload.is_published,
                ),
            )
            bike_id = str(cur.fetchone()["id"])

            created_variant_ids: list[str] = []
            for idx, v in enumerate(payload.variants):
                if not v.color_name_en:
                    created_variant_ids.append("")
                    continue
                cur.execute(
                    """
                    INSERT INTO motorcycle_variants (
                        motorcycle_id, color_name_en, color_name_km, hex_code, sku,
                        stock_status, price_override_usd, sort_order
                    ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
                    RETURNING id
                    """,
                    (
                        bike_id,
                        v.color_name_en,
                        v.color_name_km or None,
                        v.hex_code or None,
                        v.sku or None,
                        v.stock_status,
                        v.price_override_usd,
                        idx,
                    ),
                )
                created_variant_ids.append(str(cur.fetchone()["id"]))

            for idx, img in enumerate(payload.images):
                if not img.image_url:
                    continue
                v_id = (
                    created_variant_ids[img.variant_index]
                    if img.variant_index is not None
                    and 0 <= img.variant_index < len(created_variant_ids)
                    and created_variant_ids[img.variant_index]
                    else None
                )
                cur.execute(
                    """
                    INSERT INTO motorcycle_images (
                        motorcycle_id, variant_id, image_url, alt_text, is_primary, sort_order
                    ) VALUES (%s,%s,%s,%s,%s,%s)
                    """,
                    (
                        bike_id,
                        v_id,
                        img.image_url.strip(),
                        img.alt_text or payload.title,
                        img.is_primary or idx == 0,
                        idx,
                    ),
                )
        conn.commit()
    return {"id": bike_id}


@router.patch("/bikes/{bike_id}")
def admin_update_bike(
    bike_id: str,
    payload: MotorcyclePatch,
    session: AdminSession = Depends(get_current_admin),
):
    with get_conn() as conn:
        with conn.cursor() as cur:
            # Quick toggles
            if payload.title is None:
                if payload.stock_status is not None:
                    cur.execute(
                        "UPDATE motorcycles SET stock_status = %s WHERE id = %s",
                        (payload.stock_status, bike_id),
                    )
                if payload.is_featured is not None:
                    cur.execute(
                        "UPDATE motorcycles SET is_featured = %s WHERE id = %s",
                        (payload.is_featured, bike_id),
                    )
                if payload.is_published is not None:
                    cur.execute(
                        "UPDATE motorcycles SET is_published = %s WHERE id = %s",
                        (payload.is_published, bike_id),
                    )
                conn.commit()
                return {"ok": True}

            cur.execute(
                """
                UPDATE motorcycles SET
                    brand_id = %s,
                    category_id = %s,
                    title = %s,
                    slug = %s,
                    model_year = %s,
                    condition = %s,
                    paperwork = %s,
                    stock_status = %s,
                    price_usd = %s,
                    show_price = %s,
                    price_label = %s,
                    notes_km = %s,
                    notes_en = %s,
                    specs = %s,
                    is_featured = %s,
                    is_published = %s
                WHERE id = %s
                """,
                (
                    payload.brand_id,
                    payload.category_id,
                    payload.title.strip(),
                    payload.slug.strip() if payload.slug else "",
                    payload.model_year,
                    payload.condition,
                    payload.paperwork,
                    payload.stock_status,
                    payload.price_usd,
                    payload.show_price,
                    payload.price_label,
                    payload.notes_km,
                    payload.notes_en,
                    json.dumps(payload.specs or {}),
                    payload.is_featured,
                    payload.is_published,
                    bike_id,
                ),
            )

            updated_variant_ids: list[str] = []
            if payload.variants is not None:
                cur.execute(
                    "DELETE FROM motorcycle_variants WHERE motorcycle_id = %s",
                    (bike_id,),
                )
                for idx, v in enumerate(payload.variants):
                    if not v.color_name_en:
                        updated_variant_ids.append("")
                        continue
                    cur.execute(
                        """
                        INSERT INTO motorcycle_variants (
                            motorcycle_id, color_name_en, color_name_km, hex_code, sku,
                            stock_status, price_override_usd, sort_order
                        ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
                        RETURNING id
                        """,
                        (
                            bike_id,
                            v.color_name_en,
                            v.color_name_km or None,
                            v.hex_code or None,
                            v.sku or None,
                            v.stock_status,
                            v.price_override_usd,
                            idx,
                        ),
                    )
                    updated_variant_ids.append(str(cur.fetchone()["id"]))

            if payload.images is not None:
                cur.execute(
                    "DELETE FROM motorcycle_images WHERE motorcycle_id = %s",
                    (bike_id,),
                )
                for idx, img in enumerate(payload.images):
                    if not img.image_url:
                        continue
                    v_id = (
                        updated_variant_ids[img.variant_index]
                        if img.variant_index is not None
                        and 0 <= img.variant_index < len(updated_variant_ids)
                        and updated_variant_ids[img.variant_index]
                        else None
                    )
                    cur.execute(
                        """
                        INSERT INTO motorcycle_images (
                            motorcycle_id, variant_id, image_url, alt_text, is_primary, sort_order
                        ) VALUES (%s,%s,%s,%s,%s,%s)
                        """,
                        (
                            bike_id,
                            v_id,
                            img.image_url.strip(),
                            img.alt_text or payload.title,
                            img.is_primary or idx == 0,
                            idx,
                        ),
                    )
        conn.commit()
    return {"ok": True}


@router.delete("/bikes/{bike_id}")
def admin_delete_bike(
    bike_id: str,
    session: AdminSession = Depends(get_current_admin),
):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM motorcycles WHERE id = %s", (bike_id,))
        conn.commit()
    return {"ok": True}


@router.get("/brands")
def admin_list_brands(session: AdminSession = Depends(get_current_admin)):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM brands ORDER BY sort_order ASC, name ASC")
            rows = cur.fetchall()
    return [{**r, "id": str(r["id"])} for r in rows]


@router.post("/brands", status_code=201)
def admin_create_brand(
    payload: BrandCreate,
    session: AdminSession = Depends(get_current_admin),
):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO brands (name, slug, logo_url, sort_order)
                VALUES (%s, %s, %s, %s)
                RETURNING *
                """,
                (payload.name.strip(), payload.slug.strip(), payload.logo_url, payload.sort_order),
            )
            row = cur.fetchone()
        conn.commit()
    return {**row, "id": str(row["id"])}


@router.patch("/brands")
def admin_patch_brand(
    payload: BrandPatch,
    session: AdminSession = Depends(get_current_admin),
):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE brands
                SET name = %s, slug = %s, logo_url = %s, is_active = %s, sort_order = %s
                WHERE id = %s
                """,
                (
                    payload.name,
                    payload.slug,
                    payload.logo_url,
                    payload.is_active,
                    payload.sort_order,
                    payload.id,
                ),
            )
        conn.commit()
    return {"ok": True}


@router.get("/categories")
def admin_list_categories(session: AdminSession = Depends(get_current_admin)):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM categories ORDER BY sort_order ASC, name_en ASC")
            rows = cur.fetchall()
    return [{**r, "id": str(r["id"])} for r in rows]


@router.post("/categories", status_code=201)
def admin_create_category(
    payload: CategoryCreate,
    session: AdminSession = Depends(get_current_admin),
):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO categories (name_en, name_km, slug, sort_order)
                VALUES (%s, %s, %s, %s)
                RETURNING *
                """,
                (
                    payload.name_en.strip(),
                    payload.name_km.strip(),
                    payload.slug.strip(),
                    payload.sort_order,
                ),
            )
            row = cur.fetchone()
        conn.commit()
    return {**row, "id": str(row["id"])}


@router.patch("/categories")
def admin_patch_category(
    payload: CategoryPatch,
    session: AdminSession = Depends(get_current_admin),
):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE categories
                SET name_en = %s, name_km = %s, slug = %s, is_active = %s, sort_order = %s
                WHERE id = %s
                """,
                (
                    payload.name_en,
                    payload.name_km,
                    payload.slug,
                    payload.is_active,
                    payload.sort_order,
                    payload.id,
                ),
            )
        conn.commit()
    return {"ok": True}


@router.put("/settings")
def admin_update_settings(
    payload: ShopSettingsUpdate,
    session: AdminSession = Depends(get_current_admin),
):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE shop_settings SET
                    shop_name = %s,
                    telegram_username = %s,
                    telegram_contact_username = %s,
                    admin_telegram_chat_id = %s,
                    phone_primary = %s,
                    facebook_url = %s,
                    tiktok_url = %s,
                    google_maps_url = %s,
                    address_km = %s,
                    address_en = %s,
                    telegram_template = %s,
                    installment_widget_enabled = %s,
                    default_interest_rate_pct = %s,
                    hero_title_km = %s,
                    hero_title_en = %s,
                    hero_subtitle_km = %s,
                    hero_subtitle_en = %s,
                    hero_image_url = %s,
                    promo_title_km = %s,
                    promo_title_en = %s,
                    promo_badge_value = %s,
                    promo_image_url = %s
                WHERE id = 1
                """,
                (
                    payload.shop_name,
                    payload.telegram_username,
                    payload.telegram_contact_username,
                    payload.admin_telegram_chat_id,
                    payload.phone_primary,
                    payload.facebook_url,
                    payload.tiktok_url,
                    payload.google_maps_url,
                    payload.address_km,
                    payload.address_en,
                    payload.telegram_template,
                    payload.installment_widget_enabled,
                    payload.default_interest_rate_pct,
                    payload.hero_title_km,
                    payload.hero_title_en,
                    payload.hero_subtitle_km,
                    payload.hero_subtitle_en,
                    payload.hero_image_url,
                    payload.promo_title_km,
                    payload.promo_title_en,
                    payload.promo_badge_value,
                    payload.promo_image_url,
                ),
            )
        conn.commit()
    return {"ok": True}


@router.delete("/brands/{brand_id}")
def admin_delete_brand(
    brand_id: str,
    session: AdminSession = Depends(get_current_admin),
):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT COUNT(*)::int AS cnt FROM motorcycles WHERE brand_id = %s",
                (brand_id,),
            )
            if cur.fetchone()["cnt"] > 0:
                raise HTTPException(
                    status_code=400,
                    detail="Cannot delete brand that still has motorcycles assigned.",
                )
            cur.execute("DELETE FROM brands WHERE id = %s", (brand_id,))
        conn.commit()
    return {"ok": True}


@router.delete("/categories/{category_id}")
def admin_delete_category(
    category_id: str,
    session: AdminSession = Depends(get_current_admin),
):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT COUNT(*)::int AS cnt FROM motorcycles WHERE category_id = %s",
                (category_id,),
            )
            if cur.fetchone()["cnt"] > 0:
                raise HTTPException(
                    status_code=400,
                    detail="Cannot delete category that still has motorcycles assigned.",
                )
            cur.execute("DELETE FROM categories WHERE id = %s", (category_id,))
        conn.commit()
    return {"ok": True}


@router.get("/users")
def admin_list_users(session: AdminSession = Depends(get_current_admin)):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, email, full_name, role, is_active, last_login_at, created_at
                FROM admin_users
                ORDER BY created_at ASC
                """
            )
            rows = cur.fetchall()
    return [
        {
            "id": str(r["id"]),
            "email": r["email"],
            "full_name": r["full_name"],
            "role": r["role"],
            "is_active": bool(r["is_active"]),
            "last_login_at": r["last_login_at"].isoformat() if r.get("last_login_at") else None,
            "created_at": r["created_at"].isoformat() if r.get("created_at") else None,
        }
        for r in rows
    ]


@router.post("/users", status_code=201)
def admin_create_user(
    payload: AdminUserCreate,
    session: AdminSession = Depends(get_current_admin),
):
    pw_hash = hash_password(payload.password)
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO admin_users (email, password_hash, full_name, role)
                VALUES (%s, %s, %s, %s)
                RETURNING id, email, full_name, role, is_active, last_login_at, created_at
                """,
                (payload.email.strip().lower(), pw_hash, payload.full_name.strip(), payload.role),
            )
            r = cur.fetchone()
        conn.commit()
    return {
        "id": str(r["id"]),
        "email": r["email"],
        "full_name": r["full_name"],
        "role": r["role"],
        "is_active": bool(r["is_active"]),
        "last_login_at": None,
        "created_at": r["created_at"].isoformat() if r.get("created_at") else None,
    }


@router.patch("/users/{user_id}")
def admin_patch_user(
    user_id: str,
    payload: AdminUserPatch,
    session: AdminSession = Depends(get_current_admin),
):
    with get_conn() as conn:
        with conn.cursor() as cur:
            if payload.is_active is not None:
                cur.execute(
                    "UPDATE admin_users SET is_active = %s WHERE id = %s",
                    (payload.is_active, user_id),
                )
            if payload.role is not None:
                cur.execute(
                    "UPDATE admin_users SET role = %s WHERE id = %s",
                    (payload.role, user_id),
                )
            if payload.new_password:
                cur.execute(
                    "UPDATE admin_users SET password_hash = %s WHERE id = %s",
                    (hash_password(payload.new_password), user_id),
                )
        conn.commit()
    return {"ok": True}


@router.post("/change-password")
def admin_change_password(
    payload: ChangePasswordRequest,
    session: AdminSession = Depends(get_current_admin),
):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT password_hash FROM admin_users WHERE id = %s LIMIT 1",
                (session.userId,),
            )
            row = cur.fetchone()
            if not row or not verify_password(payload.current_password, row["password_hash"]):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Current password is incorrect",
                )
            cur.execute(
                "UPDATE admin_users SET password_hash = %s WHERE id = %s",
                (hash_password(payload.new_password), session.userId),
            )
        conn.commit()
    return {"ok": True}
