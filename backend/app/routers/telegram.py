import asyncio
import json
import logging
import urllib.request
from typing import Any
from fastapi import APIRouter, Request
from ..config import settings
from ..db import get_conn

logger = logging.getLogger("telegram_bot")
router = APIRouter(prefix="/api/telegram", tags=["telegram"])

CONDITION_KM = {
    "brand_new": "ថ្មីកេស (Brand New)",
    "used": "មួយទឹក (Used)",
    "pre_order": "កក់ទុក (Pre-Order)",
}

PAPERWORK_KM = {
    "tax_paper": "ក្រដាសពន្ធ (Tax Paper)",
    "plate_number": "ផ្លាកលេខ (Plate Number)",
    "pending": "រង់ចាំឯកសារ",
}

STOCK_KM = {
    "in_stock": "មានក្នុងស្តុក",
    "coming_soon": "មកដល់ឆាប់ៗ",
    "sold_out": "លក់អស់ហើយ",
}


def _tg_api_call(method: str, payload: dict[str, Any]) -> dict[str, Any]:
    token = settings.telegram_bot_token.strip()
    if not token:
        return {}
    url = f"https://api.telegram.org/bot{token}/{method}"
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _fetch_bike_and_settings(slug: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM shop_settings WHERE id = 1 LIMIT 1")
            shop = cur.fetchone() or {}

            cur.execute(
                """
                SELECT
                    m.*,
                    b.name AS brand_name,
                    c.name_km AS category_name_km,
                    c.name_en AS category_name_en,
                    (
                        SELECT image_url FROM motorcycle_images mi
                        WHERE mi.motorcycle_id = m.id
                        ORDER BY mi.is_primary DESC, mi.sort_order ASC
                        LIMIT 1
                    ) AS primary_image_url
                FROM motorcycles m
                JOIN brands b ON b.id = m.brand_id
                JOIN categories c ON c.id = m.category_id
                WHERE m.slug = %s AND m.is_published = TRUE
                LIMIT 1
                """,
                (slug,),
            )
            bike = cur.fetchone()
            variants = []
            if bike:
                cur.execute(
                    """
                    SELECT color_name_km, color_name_en
                    FROM motorcycle_variants
                    WHERE motorcycle_id = %s
                    ORDER BY sort_order ASC
                    """,
                    (bike["id"],),
                )
                variants = cur.fetchall()
    return shop, bike, variants


def _contact_telegram_url(shop: dict[str, Any]) -> str:
    raw = (shop.get("telegram_contact_username") or "sokhun_MSH").strip()
    clean = raw.removeprefix("https://t.me/").removeprefix("http://t.me/").lstrip("@").split("?")[0].split("/")[0]
    return f"https://t.me/{clean or 'sokhun_MSH'}"


def _format_bike_caption(shop: dict[str, Any], bike: dict[str, Any], variants: list[dict[str, Any]]) -> str:
    if bike["show_price"] and bike.get("price_usd") is not None:
        price_str = f"${float(bike['price_usd']):,.0f}"
    else:
        price_str = bike.get("price_label") or "សួរតម្លៃផ្ទាល់ (Contact for Price)"

    specs = bike.get("specs") or {}
    colors = ", ".join(
        v.get("color_name_km") or v.get("color_name_en") or ""
        for v in variants
        if v.get("color_name_km") or v.get("color_name_en")
    )
    site_base = settings.next_public_site_url.rstrip("/")
    bike_url = f"{site_base}/bikes/{bike['slug']}"

    lines = [
        f"🏍 <b>{bike['title']} ({bike['model_year']})</b>",
        f"🏷 ម៉ាក / Brand: <b>{bike.get('brand_name', '')}</b>",
        f"💵 តម្លៃ / Price: <b>{price_str}</b>",
        f"✨ ស្ថានភាព: {CONDITION_KM.get(bike['condition'], bike['condition'])}",
        f"📄 ឯកសារ: {PAPERWORK_KM.get(bike['paperwork'], bike['paperwork'])}",
        f"📦 ស្តុក: {STOCK_KM.get(bike['stock_status'], bike['stock_status'])}",
    ]

    if colors:
        lines.append(f"🎨 ពណ៌: {colors}")

    spec_parts = []
    if specs.get("displacement_cc"):
        spec_parts.append(f"{specs['displacement_cc']}cc")
    if specs.get("transmission"):
        spec_parts.append(str(specs["transmission"]))
    if specs.get("brakes"):
        spec_parts.append(str(specs["brakes"]))
    if specs.get("key_type"):
        spec_parts.append(str(specs["key_type"]))
    if spec_parts:
        lines.append(f"⚙️ លក្ខណៈ: {' • '.join(spec_parts)}")

    if bike.get("notes_km"):
        lines.append(f"\n📝 {bike['notes_km']}")
    elif bike.get("notes_en"):
        lines.append(f"\n📝 {bike['notes_en']}")

    if shop.get("phone_primary"):
        lines.append(f"\n📞 ទំនាក់ទំនងហាង: <b>{shop['phone_primary']}</b>")
    if shop.get("address_km"):
        lines.append(f"📍 {shop['address_km']}")
    lines.append(f"🔗 {bike_url}")
    return "\n".join(lines)


def _fetch_bike_by_id(bike_id: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM shop_settings WHERE id = 1 LIMIT 1")
            shop = cur.fetchone() or {}
            cur.execute(
                "SELECT id, title, model_year, price_usd, show_price FROM motorcycles WHERE id = %s LIMIT 1",
                (bike_id,),
            )
            bike = cur.fetchone()
    return shop, bike


def _send_installment_plan(chat_id: int, bike_id: str):
    shop, bike = _fetch_bike_by_id(bike_id)
    if not bike:
        return
    contact_url = _contact_telegram_url(shop)
    rate_pct = float(shop.get("default_interest_rate_pct") or 1.35)
    price_val = float(bike["price_usd"]) if bike.get("price_usd") is not None else None

    lines = [
        f"💳 <b>គម្រោងបង់រំលស់ — {bike['title']} ({bike['model_year']})</b>",
    ]
    if price_val and bike.get("show_price"):
        lines.append(f"💵 តម្លៃម៉ូតូ៖ <b>${price_val:,.0f}</b> (អត្រាការប្រាក់ប៉ាន់ស្មាន {rate_pct}%/ខែ)\n")
        for idx, down_pct in enumerate((10, 20, 30), start=1):
            down_amt = round(price_val * down_pct / 100.0)
            principal = price_val - down_amt
            m12 = round((principal + principal * (rate_pct / 100.0) * 12) / 12)
            m24 = round((principal + principal * (rate_pct / 100.0) * 24) / 24)
            m36 = round((principal + principal * (rate_pct / 100.0) * 36) / 36)
            lines.append(
                f"🔹 <b>ជម្រើសទី {idx} — កក់មុន {down_pct}% (${down_amt:,})</b>\n"
                f"   • ១២ ខែ ៖ <b>~${m12:,} / ខែ</b>\n"
                f"   • ២៤ ខែ ៖ <b>~${m24:,} / ខែ</b>\n"
                f"   • ៣៦ ខែ ៖ <b>~${m36:,} / ខែ</b>\n"
            )
    else:
        lines.append("សូមឆាតមកអ្នកលក់ផ្ទាល់ ដើម្បីទទួលបានតារាងបង់រំលស់ជាក់លាក់។")

    lines.append(
        "📋 <b>ឯកសារដែលត្រូវការ៖</b>\n"
        "• អត្តសញ្ញាណប័ណ្ណ ឬ សៀវភៅគ្រួសារ\n"
        "• លិខិតបញ្ជាក់ប្រាក់ខែ ឬ ចំណូលប្រចាំថ្ងៃ\n"
        "⚡ <i>អនុម័តរហ័សទាន់ចិត្តក្នុង ១ ថ្ងៃ!</i>"
    )

    _tg_api_call(
        "sendMessage",
        {
            "chat_id": chat_id,
            "text": "\n".join(lines),
            "parse_mode": "HTML",
            "reply_markup": {
                "inline_keyboard": [
                    [{"text": "💬 ប្រឹក្សា & ស្នើសុំបង់រំលស់ / Apply Now", "url": contact_url}],
                ]
            },
        },
    )


def _handle_update(update: dict[str, Any]):
    callback = update.get("callback_query")
    if callback:
        cb_id = callback.get("id")
        data = (callback.get("data") or "").strip()
        cb_msg = callback.get("message") or {}
        cb_chat_id = (cb_msg.get("chat") or {}).get("id")
        if cb_id:
            try:
                _tg_api_call("answerCallbackQuery", {"callback_query_id": cb_id})
            except Exception:
                pass
        if cb_chat_id and data.startswith("inst:"):
            _send_installment_plan(cb_chat_id, data.split(":", 1)[1])
        return

    message = update.get("message") or {}
    text = (message.get("text") or "").strip()
    chat = message.get("chat") or {}
    chat_id = chat.get("id")
    if not chat_id or not text:
        return

    if text.startswith("/start"):
        parts = text.split(maxsplit=1)
        slug = parts[1].strip() if len(parts) > 1 else ""
        if slug:
            shop, bike, variants = _fetch_bike_and_settings(slug)
            if bike:
                caption = _format_bike_caption(shop, bike, variants)
                site_base = settings.next_public_site_url.rstrip("/")
                bike_url = f"{site_base}/bikes/{bike['slug']}"
                contact_url = _contact_telegram_url(shop)
                reply_markup = {
                    "inline_keyboard": [
                        [{"text": "💳 មើលគម្រោងបង់រំលស់ / Installment Plan", "callback_data": f"inst:{bike['id']}"}],
                        [{"text": "💬 ទំនាក់ទំនងអ្នកលក់ផ្ទាល់ / Contact Seller", "url": contact_url}],
                        [{"text": "🌐 មើលលើវេបសៃត៍ / View Details", "url": bike_url}],
                    ]
                }
                photo = bike.get("primary_image_url")
                if photo and photo.startswith("http"):
                    _tg_api_call(
                        "sendPhoto",
                        {
                            "chat_id": chat_id,
                            "photo": photo,
                            "caption": caption,
                            "parse_mode": "HTML",
                            "reply_markup": reply_markup,
                        },
                    )
                else:
                    _tg_api_call(
                        "sendMessage",
                        {
                            "chat_id": chat_id,
                            "text": caption,
                            "parse_mode": "HTML",
                            "reply_markup": reply_markup,
                        },
                    )
                return

        # Default welcome message when user opens /start without a bike slug
        shop, _, _ = _fetch_bike_and_settings("")
        contact_url = _contact_telegram_url(shop)
        site_base = settings.next_public_site_url.rstrip("/")
        _tg_api_call(
            "sendMessage",
            {
                "chat_id": chat_id,
                "text": (
                    "សួស្តី! សូមស្វាគមន៍មកកាន់ <b>Phnom Penh Moto Hub</b> 🏍\n"
                    "សូមចូលមើលម៉ូតូនៅលើវេបសៃត៍ ហើយចុចប៊ូតុង <b>Telegram</b> លើម៉ូតូណាមួយ ដើម្បីទទួលបានព័ត៌មានលម្អិតភ្លាមៗ!\n\n"
                    f"🌐 {site_base}/bikes"
                ),
                "parse_mode": "HTML",
                "reply_markup": {
                    "inline_keyboard": [
                        [{"text": "💬 ទំនាក់ទំនងអ្នកលក់ផ្ទាល់ / Contact Seller", "url": contact_url}],
                        [{"text": "🏍 មើលម៉ូតូទាំងអស់ / Browse Catalog", "url": f"{site_base}/bikes"}],
                    ]
                },
            },
        )


@router.post("/webhook")
async def telegram_webhook(request: Request):
    update = await request.json()
    await asyncio.to_thread(_handle_update, update)
    return {"ok": True}


async def run_telegram_polling():
    """Background long-polling so the bot works locally without a public webhook URL."""
    token = settings.telegram_bot_token.strip()
    if not token:
        return

    offset = 0
    logger.info("Starting Telegram bot long-polling...")
    while True:
        try:
            res = await asyncio.to_thread(
                _tg_api_call,
                "getUpdates",
                {"offset": offset, "timeout": 25},
            )
            for upd in res.get("result", []):
                offset = upd["update_id"] + 1
                await asyncio.to_thread(_handle_update, upd)
        except asyncio.CancelledError:
            break
        except Exception as exc:
            logger.warning("Telegram polling error: %s", exc)
            await asyncio.sleep(3)
