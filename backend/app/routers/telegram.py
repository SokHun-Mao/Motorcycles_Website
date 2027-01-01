import asyncio
import html
import json
import logging
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor
from typing import Any
import urllib3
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


_http_pool = urllib3.PoolManager(maxsize=8)
_shop_cache: tuple[float, dict[str, Any]] | None = None


def _tg_api_call(method: str, payload: dict[str, Any]) -> dict[str, Any]:
    token = settings.telegram_bot_token.strip()
    if not token:
        return {}
    url = f"https://api.telegram.org/bot{token}/{method}"
    resp = _http_pool.request(
        "POST",
        url,
        body=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        timeout=12.0,
    )
    return json.loads(resp.data.decode("utf-8"))


def _get_cached_shop(cur=None) -> dict[str, Any]:
    global _shop_cache
    now = time.monotonic()
    if _shop_cache and (now - _shop_cache[0]) < 60.0:
        return _shop_cache[1]
    if cur is not None:
        cur.execute("SELECT * FROM shop_settings WHERE id = 1 LIMIT 1")
        shop = cur.fetchone() or {}
    else:
        with get_conn() as conn:
            with conn.cursor() as c:
                c.execute("SELECT * FROM shop_settings WHERE id = 1 LIMIT 1")
                shop = c.fetchone() or {}
    _shop_cache = (now, shop)
    return shop


def _fetch_bike_and_settings(slug: str):
    if not slug:
        return _get_cached_shop(), None, []

    with get_conn() as conn:
        with conn.cursor() as cur:
            shop = _get_cached_shop(cur)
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
                    ) AS primary_image_url,
                    COALESCE(
                        (
                            SELECT json_agg(
                                json_build_object(
                                    'color_name_km', mv.color_name_km,
                                    'color_name_en', mv.color_name_en
                                )
                                ORDER BY mv.sort_order ASC
                            )
                            FROM motorcycle_variants mv
                            WHERE mv.motorcycle_id = m.id
                        ),
                        '[]'::json
                    ) AS variants_json
                FROM motorcycles m
                JOIN brands b ON b.id = m.brand_id
                JOIN categories c ON c.id = m.category_id
                WHERE m.slug = %s AND m.is_published = TRUE
                LIMIT 1
                """,
                (slug,),
            )
            bike = cur.fetchone()
            variants = (bike.get("variants_json") or []) if bike else []
    return shop, bike, variants


def _contact_telegram_url(shop: dict[str, Any], prefill_text: str = "") -> str:
    raw = (shop.get("telegram_contact_username") or "sokhun_MSH").strip()
    clean = raw.removeprefix("https://t.me/").removeprefix("http://t.me/").lstrip("@").split("?")[0].split("/")[0]
    base = f"https://t.me/{clean or 'sokhun_MSH'}"
    if prefill_text:
        return f"{base}?text={urllib.parse.quote(prefill_text)}"
    return base


def _get_admin_chat_ids(shop: dict[str, Any]) -> list[int]:
    raw = str(shop.get("admin_telegram_chat_id") or settings.admin_telegram_chat_id or "").strip()
    if not raw:
        return []
    ids: list[int] = []
    for part in raw.replace(";", ",").split(","):
        token = part.strip()
        if not token:
            continue
        try:
            val = int(token)
            if val not in ids:
                ids.append(val)
        except ValueError:
            continue
    return ids


def _save_relay_mapping(
    admin_message_id: int | None,
    customer_chat_id: int,
    customer_name: str = "",
    bike_title: str = "",
):
    if not admin_message_id:
        return
    try:
        with get_conn() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO telegram_relay_messages (admin_message_id, customer_chat_id, customer_name, bike_title)
                    VALUES (%s, %s, %s, %s)
                    ON CONFLICT (admin_message_id) DO UPDATE SET
                        customer_chat_id = EXCLUDED.customer_chat_id,
                        customer_name = EXCLUDED.customer_name,
                        bike_title = EXCLUDED.bike_title
                    """,
                    (admin_message_id, customer_chat_id, customer_name, bike_title),
                )
            conn.commit()
    except Exception as exc:
        logger.warning("Failed to save relay mapping: %s", exc)


def _lookup_relay_customer(admin_message_id: int | None) -> int | None:
    if not admin_message_id:
        return None
    try:
        with get_conn() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT customer_chat_id FROM telegram_relay_messages WHERE admin_message_id = %s LIMIT 1",
                    (admin_message_id,),
                )
                row = cur.fetchone()
                return int(row["customer_chat_id"]) if row else None
    except Exception as exc:
        logger.warning("Failed to lookup relay customer: %s", exc)
        return None


_recent_sessions: dict[int, float] = {}


def _has_recent_chat_session(customer_chat_id: int) -> bool:
    now = time.monotonic()
    last = _recent_sessions.get(customer_chat_id)
    if last and (now - last) < 21600.0:
        return True
    try:
        with get_conn() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT 1 FROM telegram_relay_messages
                    WHERE customer_chat_id = %s
                      AND bike_title = ''
                      AND created_at > NOW() - INTERVAL '6 hours'
                    LIMIT 1
                    """,
                    (customer_chat_id,),
                )
                found = cur.fetchone() is not None
                _recent_sessions[customer_chat_id] = now
                return found
    except Exception:
        return False


def _format_customer_label(user: dict[str, Any], chat: dict[str, Any]) -> tuple[str, str | None]:
    first = (user.get("first_name") or chat.get("first_name") or "").strip()
    last = (user.get("last_name") or chat.get("last_name") or "").strip()
    username = (user.get("username") or chat.get("username") or "").strip()
    full_name = " ".join(p for p in (first, last) if p) or "Customer"
    return full_name, username or None


def _notify_admin_lead(
    admin_chat_id: int,
    customer_chat_id: int,
    customer_name: str,
    customer_username: str | None,
    bike: dict[str, Any],
):
    if customer_chat_id == admin_chat_id:
        return
    price_str = (
        f"${float(bike['price_usd']):,.0f}"
        if bike.get("show_price") and bike.get("price_usd") is not None
        else (bike.get("price_label") or "សួរតម្លៃផ្ទាល់")
    )
    user_line = f"{html.escape(customer_name)}" + (
        f" (@{html.escape(customer_username)})" if customer_username else ""
    )
    direct_btn_url = (
        f"https://t.me/{customer_username}"
        if customer_username
        else f"tg://user?id={customer_chat_id}"
    )
    text = (
        "🔔 <b>មានភ្ញៀវចាប់អារម្មណ៍ម៉ូតូ!</b>\n"
        f"👤 ភ្ញៀវ៖ <b>{user_line}</b>\n"
        f"🏍 ម៉ូដែល៖ <b>{html.escape(bike['title'])} ({bike['model_year']})</b>\n"
        f"💵 តម្លៃ៖ <b>{html.escape(price_str)}</b>\n\n"
        "💡 <i>បងអាច Reply លើសារនេះដើម្បីឆាតតបទៅភ្ញៀវតាម Bot ឬចុចប៊ូតុងខាងក្រោមដើម្បីឆាតផ្ទាល់។</i>"
    )
    try:
        res = _tg_api_call(
            "sendMessage",
            {
                "chat_id": admin_chat_id,
                "text": text,
                "parse_mode": "HTML",
                "reply_markup": {
                    "inline_keyboard": [
                        [{"text": "💬 ឆាតទៅភ្ញៀវផ្ទាល់ / Chat Customer", "url": direct_btn_url}]
                    ]
                },
            },
        )
        msg_id = (res.get("result") or {}).get("message_id")
        _save_relay_mapping(msg_id, customer_chat_id, customer_name, bike["title"])
    except Exception as exc:
        logger.warning("Failed to notify admin lead: %s", exc)


def _send_media_or_text(target_chat_id: int, message: dict[str, Any], header_html: str = "") -> dict[str, Any]:
    text = (message.get("text") or "").strip()
    caption = (message.get("caption") or "").strip()
    full_caption = f"{header_html}\n{html.escape(caption)}".strip() if header_html else caption

    if text:
        body = f"{header_html}\n{html.escape(text)}".strip() if header_html else text
        return _tg_api_call(
            "sendMessage",
            {"chat_id": target_chat_id, "text": body, "parse_mode": "HTML"},
        )
    if message.get("photo"):
        file_id = message["photo"][-1]["file_id"]
        payload: dict[str, Any] = {"chat_id": target_chat_id, "photo": file_id}
        if full_caption:
            payload["caption"] = full_caption
            payload["parse_mode"] = "HTML"
        return _tg_api_call("sendPhoto", payload)
    if message.get("voice"):
        payload = {"chat_id": target_chat_id, "voice": message["voice"]["file_id"]}
        if header_html:
            payload["caption"] = header_html
            payload["parse_mode"] = "HTML"
        return _tg_api_call("sendVoice", payload)
    if message.get("document"):
        payload = {"chat_id": target_chat_id, "document": message["document"]["file_id"]}
        if full_caption:
            payload["caption"] = full_caption
            payload["parse_mode"] = "HTML"
        return _tg_api_call("sendDocument", payload)
    if message.get("sticker"):
        if header_html:
            _tg_api_call(
                "sendMessage",
                {"chat_id": target_chat_id, "text": header_html, "parse_mode": "HTML"},
            )
        return _tg_api_call(
            "sendSticker",
            {"chat_id": target_chat_id, "sticker": message["sticker"]["file_id"]},
        )
    return {}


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
    lines.append("\n💬 <i>ចង់សាកសួរ ឬតថ្លៃ? លោកអ្នកអាចសរសេរសារក្នុងឆាតនេះផ្ទាល់ ដើម្បីនិយាយជាមួយម្ចាស់ហាងភ្លាមៗ!</i>")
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
        elif cb_chat_id and data.startswith("chat:"):
            _, bike = _fetch_bike_by_id(data.split(":", 1)[1])
            bike_label = f"{bike['title']} ({bike['model_year']})" if bike else "ម៉ូតូនេះ"
            _tg_api_call(
                "sendMessage",
                {
                    "chat_id": cb_chat_id,
                    "text": (
                        f"✍️ សូមសរសេរសំណួរ ឬតម្លៃដែលលោកអ្នកចង់ស្នើសុំនៅខាងក្រោមនេះសម្រាប់ <b>{html.escape(bike_label)}</b>៖\n"
                        "<i>(ម្ចាស់ហាងនឹងទទួលបានសារ និងឆ្លើយតបជូនលោកអ្នកតាមឆាតនេះផ្ទាល់!)</i>"
                    ),
                    "parse_mode": "HTML",
                    "reply_markup": {"force_reply": True, "selective": True},
                },
            )
        return

    message = update.get("message") or {}
    text = (message.get("text") or "").strip()
    chat = message.get("chat") or {}
    user = message.get("from") or {}
    chat_id = chat.get("id")
    if not chat_id:
        return

    if text.startswith("/myid"):
        _tg_api_call(
            "sendMessage",
            {
                "chat_id": chat_id,
                "text": (
                    f"🆔 Telegram Chat ID របស់បងគឺ៖ <code>{chat_id}</code>\n"
                    "សូម Copy លេខនេះទៅដាក់ក្នុង Admin → Shop & Banners → Admin Telegram Chat ID។"
                ),
                "parse_mode": "HTML",
            },
        )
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
                price_str = (
                    f"${float(bike['price_usd']):,.0f}"
                    if bike.get("show_price") and bike.get("price_usd") is not None
                    else ""
                )
                prefill = (
                    f"សួស្តីបង! ខ្ញុំចាប់អារម្មណ៍ម៉ូតូ {bike['title']} ({bike['model_year']})"
                    + (f" តម្លៃ {price_str}" if price_str else "")
                    + f"\n{bike_url}"
                )
                contact_url = _contact_telegram_url(shop, prefill)
                reply_markup = {
                    "inline_keyboard": [
                        [{"text": "💳 មើលគម្រោងបង់រំលស់ / Installment Plan", "callback_data": f"inst:{bike['id']}"}],
                        [{"text": "💬 តថ្លៃ / ឆាតជាមួយម្ចាស់ហាងនៅទីនេះ", "callback_data": f"chat:{bike['id']}"}],
                        [{"text": "🌐 មើលលើវេបសៃត៍ / View Details", "url": bike_url}],
                    ]
                }
                photo = bike.get("primary_image_url")
                admin_chat_ids = _get_admin_chat_ids(shop)

                def _send_to_customer():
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

                def _send_lead_alerts():
                    if admin_chat_ids:
                        cust_name, cust_user = _format_customer_label(user, chat)
                        for adm_id in admin_chat_ids:
                            _notify_admin_lead(adm_id, chat_id, cust_name, cust_user, bike)

                # Send customer photo + admin lead alerts in parallel for fastest response
                with ThreadPoolExecutor(max_workers=2) as pool:
                    f1 = pool.submit(_send_to_customer)
                    f2 = pool.submit(_send_lead_alerts)
                    f1.result()
                    f2.result()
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
                    "សូមចូលមើលម៉ូតូនៅលើវេបសៃត៍ ហើយចុចប៊ូតុង <b>ទទួលតម្លៃ</b> លើម៉ូតូណាមួយ ដើម្បីទទួលបានព័ត៌មានលម្អិតភ្លាមៗ!\n\n"
                    "💬 <i>លោកអ្នកក៏អាចសរសេរសារនៅទីនេះដើម្បីសាកសួរ ឬតថ្លៃជាមួយអ្នកលក់ផ្ទាល់ផងដែរ។</i>"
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
        return

    # Feature 2: Live Chat Bridge (Multi-Admin <-> Customer via Bot)
    shop, _, _ = _fetch_bike_and_settings("")
    admin_chat_ids = _get_admin_chat_ids(shop)
    if not admin_chat_ids:
        return

    if chat_id in admin_chat_ids:
        reply_to = message.get("reply_to_message") or {}
        reply_msg_id = reply_to.get("message_id")
        target_customer_id = _lookup_relay_customer(reply_msg_id)
        if target_customer_id:
            try:
                _send_media_or_text(
                    target_customer_id,
                    message,
                    header_html="💬 <b>ឆ្លើយតបពីអ្នកលក់៖</b>",
                )
                # Let other admins know this inquiry was already answered
                other_admins = [aid for aid in admin_chat_ids if aid != chat_id]
                if other_admins:
                    adm_name, adm_user = _format_customer_label(user, chat)
                    adm_label = f"{html.escape(adm_name)}" + (
                        f" (@{html.escape(adm_user)})" if adm_user else ""
                    )
                    preview = f": {html.escape(text[:120])}" if text else ""
                    note = f"ℹ️ <b>{adm_label}</b> បានឆ្លើយតបទៅភ្ញៀវហើយ{preview}"
                    for other_id in other_admins:
                        try:
                            _tg_api_call(
                                "sendMessage",
                                {"chat_id": other_id, "text": note, "parse_mode": "HTML"},
                            )
                        except Exception:
                            pass
            except Exception as exc:
                logger.warning("Failed to relay admin reply: %s", exc)
                _tg_api_call(
                    "sendMessage",
                    {
                        "chat_id": chat_id,
                        "text": "⚠️ មិនអាចផ្ញើសារទៅភ្ញៀវបានទេ (ភ្ញៀវប្រហែលជាបាន Block Bot)។",
                    },
                )
        return

    # Incoming customer message -> relay to all Admins
    cust_name, cust_user = _format_customer_label(user, chat)
    user_label = f"{html.escape(cust_name)}" + (
        f" (@{html.escape(cust_user)})" if cust_user else ""
    )
    header = f"📩 <b>សារពីភ្ញៀវ៖ {user_label}</b>\n<i>(សូម Reply លើសារនេះដើម្បីឆ្លើយតប)</i>"
    try:
        already_in_chat = _has_recent_chat_session(chat_id)

        def _relay_to_one_admin(adm_id: int):
            try:
                res = _send_media_or_text(adm_id, message, header_html=header)
                relayed_msg_id = (res.get("result") or {}).get("message_id")
                _save_relay_mapping(relayed_msg_id, chat_id, cust_name)
            except Exception as exc:
                logger.warning("Failed to relay to admin %s: %s", adm_id, exc)

        with ThreadPoolExecutor(max_workers=max(1, len(admin_chat_ids))) as pool:
            list(pool.map(_relay_to_one_admin, admin_chat_ids))

        if text and not already_in_chat:
            _tg_api_call(
                "sendMessage",
                {
                    "chat_id": chat_id,
                    "text": "✅ សាររបស់លោកអ្នកត្រូវបានបញ្ជូនទៅអ្នកលក់ផ្ទាល់ហើយ! សូមរង់ចាំបន្តិច...",
                },
            )
    except Exception as exc:
        logger.warning("Failed to relay customer message: %s", exc)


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
