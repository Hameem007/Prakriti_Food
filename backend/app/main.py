"""Prakriti (প্রকৃতি) API — FastAPI, port 8002, SQLite default / Postgres via DATABASE_URL.
Exact shapes: ~/workspace/prakriti-food/CONTRACT.md and ACCOUNT_CONTRACT.md
(account v2). Timestamps are stored as naive UTC and serialized as ISO "Z";
the frontend formats them in Asia/Dhaka.
"""
import math, random, re, secrets
from collections import Counter
from datetime import datetime, timedelta, timezone

from fastapi import Body, Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import config, models as m, providers
from .catalog import slugify, weight_bn
from .database import Base, db_kind, engine, ensure_added_columns, get_db
from .security import create_token, decode_token, hash_code, verify_password
from .settings_service import (admin_settings, all_settings, get as sget, num,
                               public_settings, truthy, update_settings)

app = FastAPI(title="Prakriti API", version="1.0")
app.add_middleware(CORSMiddleware, allow_origins=config.CORS_ORIGINS,
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
Base.metadata.create_all(engine)   # new tables on an existing DB too
ensure_added_columns()             # + columns create_all cannot add

ZONES = ("inside_dhaka_city", "outside_dhaka_city", "outside_district")
METHODS = ("cod", "bkash", "online")
# Account v2 order statuses. "confirmed"/"packed" are the v1 names: mapped to
# processing on read (old rows) and on admin write (an older admin UI), so no
# client ever sees or stores a seventh status again.
STATUSES = ("pending", "on_hold", "processing", "shipped", "delivered", "cancelled")
ACTIVE_STATUSES = ("pending", "on_hold", "processing", "shipped")
_STATUS_ALIASES = {"confirmed": "processing", "packed": "processing",
                   "on-hold": "on_hold", "hold": "on_hold", "canceled": "cancelled",
                   "completed": "delivered", "complete": "delivered"}

def norm_status(raw, default="pending"):
    s = str(raw or "").strip().lower()
    s = _STATUS_ALIASES.get(s, s)
    return s if s in STATUSES else default

def n(x):
    return None if x is None else (int(x) if float(x).is_integer() else round(float(x), 2))

def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)

def iso(d):
    if not d:
        return None
    if d.tzinfo is not None:
        d = d.astimezone(timezone.utc).replace(tzinfo=None)
    return d.isoformat() + "Z"

def parse_date(raw):
    """'2027-02-01', an ISO datetime, or ISO with Z/offset -> naive UTC.
    A bare date becomes midnight UTC, which is the same calendar day in Dhaka."""
    if raw is None or raw == "":
        return None
    if isinstance(raw, datetime):
        d = raw
    else:
        text = str(raw).strip()
        try:
            d = datetime.fromisoformat(text.replace("Z", "+00:00")
                                       if text.endswith("Z") else text)
        except ValueError:
            raise HTTPException(400, f"Invalid date: {raw}")
    return d.astimezone(timezone.utc).replace(tzinfo=None) if d.tzinfo else d

# ---------- serializers ----------
def default_variant(db, p):
    if not p.variants:
        return None
    if sget(db, "store.default_variant", "largest") == "smallest":
        return p.variants[0]
    return next((v for v in p.variants if v.is_default), p.variants[-1])

def variant_out(v, default_id=None):
    return {"id": v.id, "weight": v.weight, "weight_bn": v.weight_bn, "price": n(v.price),
            "compare_at": n(v.compare_at), "stock": v.stock, "sku": v.sku,
            "is_default": (v.id == default_id) if default_id else bool(v.is_default),
            "sort_order": v.sort_order, "in_stock": v.stock > 0}

def cat_out(db, c, counts=None):
    count = counts.get(c.slug, 0) if counts is not None else None
    d = {"id": c.id, "slug": c.slug, "name": c.name, "name_bn": c.name_bn,
         "sort_order": c.sort_order}
    if count is not None:
        d["count"] = count
    return d

def product_out(db, p, matched=None):
    dv = default_variant(db, p)
    shown = matched or dv
    out = {"id": p.id, "slug": p.slug, "title": f"{p.title_bn} | {p.title_en}",
           "title_bn": p.title_bn, "title_en": p.title_en,
           "category": cat_out(db, p.category) if p.category else None,
           "categories": [c.slug for c in p.categories],
           "image": p.image, "images": p.images or [p.image],
           "short_bn": p.short_bn, "short_en": p.short_en,
           "description_bn": p.description_bn, "description_en": p.description_en,
           "benefits": p.benefits or [], "is_combo": bool(p.is_combo),
           "is_new": bool(p.is_new), "is_popular": bool(p.is_popular),
           "is_best_selling": bool(p.is_best_selling),
           "in_stock": (shown.stock > 0) if matched else any(v.stock > 0 for v in p.variants),
           "price": n(shown.price) if shown else None,
           "compare_at": n(shown.compare_at) if shown else None,
           "variants": [variant_out(v, dv.id if dv else None) for v in p.variants],
           "created_at": iso(p.created_at)}
    if matched is not None:
        out["matched_variant"] = variant_out(matched, dv.id if dv else None)
    return out

def category_counts(db):
    rows = db.execute(select(m.Category.slug, func.count(m.Product.id))
                      .join(m.product_categories, m.product_categories.c.category_id == m.Category.id)
                      .join(m.Product, m.Product.id == m.product_categories.c.product_id)
                      .where(m.Product.active == True)  # noqa: E712
                      .group_by(m.Category.slug)).all()
    return dict(rows)

def active_products(db):
    return list(db.scalars(select(m.Product).where(m.Product.active == True)  # noqa: E712
                           .order_by(m.Product.sort_order)))

def in_cat(p, slug):
    return slug in [c.slug for c in p.categories]

def matches(p, q):
    q = q.strip().lower()
    if not q:
        return True
    hay = f"{p.title_bn} {p.title_en} {p.slug} {p.category.name if p.category else ''} " \
          f"{p.category.name_bn if p.category else ''}".lower()
    return all(w in hay for w in q.split())

# ---------- auth helpers ----------
def current(request, db, required=True, admin=False):
    auth = request.headers.get("authorization", "")
    payload = decode_token(auth[7:]) if auth.lower().startswith("bearer ") else None
    user = db.get(m.User, int(payload["sub"])) if payload else None
    if (required or admin) and not user:
        raise HTTPException(401, "Sign in required")
    if admin and user.role != "admin":
        raise HTTPException(403, "Admin only")
    return user

def user_out(u):
    return {"id": u.id, "phone": u.phone, "name": u.name or "", "email": u.email,
            "address": u.address or "", "role": u.role,
            "created_at": iso(u.created_at), "member_since": iso(u.created_at)}

def norm_phone(raw):
    d = re.sub(r"\D", "", str(raw or ""))
    if d.startswith("880"):
        d = d[2:]
    if d and not d.startswith("0"):
        d = "0" + d
    return d

# ---------- storefront ----------
@app.get("/api/health")
def health(db: Session = Depends(get_db)):
    return {"ok": True, "db": db_kind(),
            "products": db.scalar(select(func.count()).select_from(m.Product)
                                  .where(m.Product.active == True))}  # noqa: E712

@app.get("/api/categories")
def categories(db: Session = Depends(get_db)):
    counts = category_counts(db)
    return [cat_out(db, c, counts) for c in
            db.scalars(select(m.Category).order_by(m.Category.sort_order))]

@app.get("/api/home")
def home(db: Session = Depends(get_db)):
    ps = active_products(db)
    pick = lambda items, k: [product_out(db, p) for p in items[:k]]  # noqa: E731
    return {"best_selling": pick([p for p in ps if p.is_best_selling], 6),
            "super_food": pick([p for p in ps if in_cat(p, "super-food")], 12),
            "honey": pick([p for p in ps if in_cat(p, "honey")], 6),
            "wellness": pick([p for p in ps if in_cat(p, "wellness")], 8),
            "new_arrivals": pick(sorted([p for p in ps if p.is_new],
                                        key=lambda p: p.created_at or datetime.min, reverse=True), 6),
            "all_products": pick(ps, 20),
            "categories": categories(db)}

def _weight_key(w):
    mobj = re.match(r"([\d.]+)\s*(kg|g|ml|l|pcs|pack)", w.lower())
    if not mobj:
        return (9, 0)
    v, u = float(mobj.group(1)), mobj.group(2)
    return {"g": (0, v), "kg": (0, v * 1000), "ml": (1, v), "l": (1, v * 1000),
            "pcs": (2, v), "pack": (3, v)}[u]

@app.get("/api/products")
def products(category: str | None = None, search: str | None = None,
             sort: str = "recommended", weights: str | None = None,
             min_price: float | None = None, max_price: float | None = None,
             availability: str | None = None, page: int = 1, per_page: int = 25,
             db: Session = Depends(get_db)):
    ps = active_products(db)
    if category:
        ps = [p for p in ps if in_cat(p, category)]
    if search:
        ps = [p for p in ps if matches(p, search)]
    base = ps
    wcounts = Counter(v.weight for p in base for v in p.variants)
    facet = [{"weight": w, "weight_bn": weight_bn(w), "count": c}
             for w, c in sorted(wcounts.items(), key=lambda kv: _weight_key(kv[0]))]
    all_prices = [v.price for p in base for v in p.variants] or [0]

    wanted = [w.strip() for w in (weights or "").split(",") if w.strip()]
    rows = []  # (product, matched_variant|None)
    for p in ps:
        matched = None
        if wanted:
            matched = next((v for v in p.variants if v.weight in wanted), None)
            if matched is None:
                continue
        rows.append((p, matched))

    def shown(r):
        return r[1] or default_variant(db, r[0])
    if min_price is not None:
        rows = [r for r in rows if shown(r) and shown(r).price >= min_price]
    if max_price is not None:
        rows = [r for r in rows if shown(r) and shown(r).price <= max_price]
    if availability in ("in", "in_stock", "true"):
        rows = [r for r in rows if (r[1].stock > 0 if r[1] else any(v.stock > 0 for v in r[0].variants))]
    elif availability in ("out", "out_of_stock", "false"):
        rows = [r for r in rows if not (r[1].stock > 0 if r[1] else any(v.stock > 0 for v in r[0].variants))]

    if sort == "price_asc":
        rows.sort(key=lambda r: shown(r).price if shown(r) else 0)
    elif sort == "price_desc":
        rows.sort(key=lambda r: shown(r).price if shown(r) else 0, reverse=True)
    elif sort == "newest":
        rows.sort(key=lambda r: r[0].created_at or datetime.min, reverse=True)
    elif sort == "name_asc":
        rows.sort(key=lambda r: r[0].title_en.lower())
    elif sort == "name_desc":
        rows.sort(key=lambda r: r[0].title_en.lower(), reverse=True)
    else:  # recommended
        rows.sort(key=lambda r: (not r[0].is_best_selling, not r[0].is_popular, r[0].sort_order))

    per_page = max(1, min(per_page, 200)); page = max(1, page)
    total = len(rows)
    return {"items": [product_out(db, p, mv) for p, mv in rows[(page-1)*per_page: page*per_page]],
            "total": total, "page": page, "per_page": per_page,
            "pages": max(1, math.ceil(total / per_page)), "weights": facet,
            "price_min": n(min(all_prices)), "price_max": n(max(all_prices))}

@app.get("/api/search/suggest")
def suggest(q: str = "", db: Session = Depends(get_db)):
    if not q.strip():
        return {"items": []}
    hits = [p for p in active_products(db) if matches(p, q)]
    return {"items": [product_out(db, p) for p in hits]}  # ALL matches, scrollable UI

@app.get("/api/products/{slug}")
def product_detail(slug: str, db: Session = Depends(get_db)):
    p = db.scalar(select(m.Product).where(m.Product.slug == slug))
    if not p or not p.active:
        raise HTTPException(404, "Product not found")
    ps = [x for x in active_products(db) if x.id != p.id]
    same = [x for x in ps if x.category_id == p.category_id]
    rest = [x for x in ps if x not in same]
    related = (same + [x for x in rest if x.is_popular] + rest)[:20]
    seen, rel = set(), []
    for x in related:
        if x.id not in seen:
            seen.add(x.id); rel.append(x)
    fbt = [x for x in ps if x.is_best_selling and x.category_id != p.category_id][:5]
    return {**product_out(db, p),
            "related": [product_out(db, x) for x in rel[:20]],
            "fbt": [product_out(db, x) for x in fbt],
            "recently": [product_out(db, x) for x in
                         sorted(ps, key=lambda x: x.created_at or datetime.min, reverse=True)[:10]]}

# ---------- checkout ----------
def coupon_expired(c):
    return bool(c.expires_at and c.expires_at < utcnow())

def coupon_discount(c, subtotal):
    """The ৳ a coupon takes off a subtotal — same rounding as the quote."""
    return round(subtotal * c.value / 100.0) if c.type == "percent" \
        else min(c.value, subtotal)

def find_coupon(db, code):
    return db.scalar(select(m.Coupon).where(
        func.upper(m.Coupon.code) == str(code or "").strip().upper()))

def my_claim(db, user_id, code):
    return db.scalar(select(m.CouponClaim).where(
        m.CouponClaim.customer_id == user_id,
        func.upper(m.CouponClaim.code) == str(code or "").strip().upper()))

def compute_quote(db, items, zone=None, method=None, coupon_code=None):
    lines, subtotal = [], 0.0
    for it in items or []:
        qty = max(1, int(it.get("qty") or it.get("quantity") or 1))
        v = db.get(m.Variant, int(it["variant_id"])) if it.get("variant_id") else None
        if v is None and it.get("product_id"):
            p = db.get(m.Product, int(it["product_id"])); v = default_variant(db, p) if p else None
        if v is None or v.product is None:
            raise HTTPException(400, f"Unknown variant: {it.get('variant_id')}")
        p = v.product
        if not p.active:
            raise HTTPException(400, f"{p.title_bn} | {p.title_en} is no longer available")
        lines.append({"variant_id": v.id, "product_id": p.id, "product_slug": p.slug,
                      "title": f"{p.title_bn} | {p.title_en}", "weight": v.weight,
                      "weight_bn": v.weight_bn, "price": n(v.price), "qty": qty,
                      "line_total": n(v.price * qty), "image": p.image, "stock": v.stock})
        subtotal += v.price * qty
    discount, coupon_error = 0.0, None
    code = (coupon_code or "").strip().upper()
    if code:
        c = db.scalar(select(m.Coupon).where(func.upper(m.Coupon.code) == code,
                                             m.Coupon.active == True))  # noqa: E712
        if not c:
            coupon_error = "Coupon not found"
        elif coupon_expired(c):
            coupon_error = "This coupon has expired"
        elif subtotal < (c.min_subtotal or 0):
            coupon_error = f"This coupon needs a subtotal of at least ৳{n(c.min_subtotal)}"
        else:
            discount = coupon_discount(c, subtotal)
    if zone and zone not in ZONES:
        raise HTTPException(400, f"Unknown shipping zone: {zone}")
    if method and method not in METHODS:
        raise HTTPException(400, f"Unknown payment method: {method}")
    shipping = num(db, f"shipping.{zone}", 0) if zone else 0.0
    fee_percent = 0.0
    if zone and method:  # no shipping chosen yet -> no shipping, no fee
        fee_percent = num(db, f"payment.{method}_fee_percent",
                          {"cod": 0, "bkash": 1.5, "online": 2.5}[method]) \
            if method != "online" else num(db, "payment.online_fee_percent", 2.5)
    fee = math.ceil((subtotal - discount + shipping) * fee_percent / 100.0) if fee_percent else 0
    return {"items": lines, "subtotal": n(subtotal), "shipping": n(shipping),
            "discount": n(discount), "fee": n(fee), "fee_percent": fee_percent,
            "total": n(subtotal - discount + shipping + fee),
            "shipping_zone": zone or None, "payment_method": method or None,
            "coupon": code or None, "coupon_error": coupon_error}

@app.post("/api/checkout/quote")
def checkout_quote(data: dict = Body(...), db: Session = Depends(get_db)):
    return compute_quote(db, data.get("items"), data.get("shipping_zone"),
                         data.get("payment_method"), data.get("coupon"))

# Courier-style parcel timeline, generated from the order's status +
# created_at (there is no courier API yet — when one is wired in, replace
# tracking_events() with the provider's real scans and the shape stays).
# `status` on every event is one of the six canonical statuses.
_EVENTS = {
    "placed": ("pending", "Order placed", "অর্ডার করা হয়েছে",
               "We have received your order and it is waiting for confirmation.",
               "আপনার অর্ডারটি পেয়েছি, নিশ্চিতকরণের অপেক্ষায় আছে।"),
    "confirmed": ("processing", "Order confirmed", "অর্ডার নিশ্চিত হয়েছে",
                  "Our team confirmed your order and started preparing it.",
                  "আমাদের টিম অর্ডারটি নিশ্চিত করে প্রস্তুতি শুরু করেছে।"),
    "packed": ("processing", "Packed at warehouse", "গুদামে প্যাক করা হয়েছে",
               "Your items were checked, packed and sealed for delivery.",
               "আপনার পণ্য যাচাই করে প্যাক ও সিল করা হয়েছে।"),
    "handed": ("shipped", "Handed to courier", "কুরিয়ারের কাছে হস্তান্তর",
               "The parcel was handed over to our delivery partner.",
               "পার্সেলটি ডেলিভারি পার্টনারের কাছে হস্তান্তর করা হয়েছে।"),
    "transit": ("shipped", "In transit", "ডেলিভারির পথে আছে",
                "Your parcel is on its way to your district.",
                "আপনার পার্সেলটি আপনার জেলার পথে আছে।"),
    "out": ("shipped", "Out for delivery", "ডেলিভারির জন্য বের হয়েছে",
            "The delivery rider is on the way to your address.",
            "ডেলিভারি রাইডার আপনার ঠিকানার পথে রওনা হয়েছেন।"),
    "delivered": ("delivered", "Delivered", "ডেলিভারি সম্পন্ন",
                  "Parcel delivered. Thank you for shopping with Prakriti.",
                  "পার্সেল পৌঁছে গেছে। প্রকৃতির সঙ্গে কেনাকাটার জন্য ধন্যবাদ।"),
    "on_hold": ("on_hold", "On hold", "সাময়িকভাবে স্থগিত",
                "We paused this order for a moment — our team will call you.",
                "অর্ডারটি সাময়িকভাবে স্থগিত রাখা হয়েছে — আমাদের টিম কল করবে।"),
    "cancelled": ("cancelled", "Cancelled", "বাতিল করা হয়েছে",
                  "This order was cancelled. Call us if that was a mistake.",
                  "অর্ডারটি বাতিল করা হয়েছে। ভুল হয়ে থাকলে আমাদের কল করুন।"),
}
# event sequence per status, with a typical hours-after-order offset each
_EVENT_PLAN = {
    "pending": [("placed", 0)],
    "on_hold": [("placed", 0), ("on_hold", 4)],
    "processing": [("placed", 0), ("confirmed", 4), ("packed", 12)],
    "shipped": [("placed", 0), ("confirmed", 4), ("packed", 12),
                ("handed", 24), ("transit", 36)],
    "delivered": [("placed", 0), ("confirmed", 4), ("packed", 12),
                  ("handed", 24), ("out", 48), ("delivered", 54)],
    "cancelled": [("placed", 0), ("cancelled", 6)],
}

def tracking_events(o):
    """Timestamps are spread between created_at and the last status change
    (updated_at), so an order an admin delivers ten seconds after checkout
    never shows scans dated next week, and an old delivered order ends on the
    day it was actually marked delivered. Legacy rows with no updated_at use
    the typical offsets, capped at now."""
    plan = _EVENT_PLAN[norm_status(o.status)]
    start = o.created_at or utcnow()
    if o.updated_at and o.updated_at > start:
        end = o.updated_at
    else:
        end = min(utcnow(), start + timedelta(hours=plan[-1][1] or 0))
    span, last = max((end - start).total_seconds(), 0.0), (plan[-1][1] or 1)
    events = []
    for key, hours in plan:
        status, label, label_bn, desc, desc_bn = _EVENTS[key]
        at = start + timedelta(seconds=span * hours / last) if len(plan) > 1 else start
        events.append({"status": status, "label": label, "label_bn": label_bn,
                       "description": desc, "description_bn": desc_bn, "at": iso(at)})
    return events

def order_out(o, subscription=None, db=None, reviewed=None):
    if reviewed is None:
        reviewed = bool(db is not None and db.scalar(select(m.Review.id).where(
            m.Review.order_number == o.order_number)))
    return {"id": o.id, "order_number": o.order_number, "status": norm_status(o.status),
            "name": o.name, "mobile": o.mobile, "address": o.address, "email": o.email,
            "note": o.note, "total": n(o.total), "subtotal": n(o.subtotal),
            "shipping": n(o.shipping), "discount": n(o.discount), "fee": n(o.fee),
            "payment_method": o.payment_method, "shipping_zone": o.shipping_zone,
            "coupon": o.coupon_code or None, "bkash_trxid": o.bkash_trxid or None,
            "items": [{"variant_id": i.variant_id, "product_slug": i.product_slug,
                       "title": i.title, "weight": i.weight, "price": n(i.price),
                       "qty": i.qty, "line_total": n(i.line_total), "image": i.image}
                      for i in o.items],
            "subscription": subscription, "created_at": iso(o.created_at),
            "updated_at": iso(o.updated_at or o.created_at),
            "tracking_events": tracking_events(o), "reviewed": bool(reviewed)}

def sub_out(s, db=None):
    if s is None:
        return None
    items, total = [], None
    for it in s.items or []:
        line = dict(it)
        v = db.get(m.Variant, int(it["variant_id"])) if db is not None and it.get("variant_id") else None
        if v is not None:  # current price/photo, so the reorder card is not blank
            line.setdefault("product_slug", v.product.slug if v.product else None)
            line["price"] = n(v.price)
            line["image"] = v.product.image if v.product else line.get("image")
            line["line_total"] = n(v.price * int(line.get("qty") or 1))
        items.append(line)
    if db is not None and s.order_id:
        o = db.get(m.Order, s.order_id)
        total = n(o.total) if o else None
    if total is None:
        priced = [i["line_total"] for i in items if i.get("line_total") is not None]
        total = n(sum(priced)) if priced else None
    return {"id": s.id, "order_id": s.order_id, "order_number": s.order_number,
            "phone": s.phone, "months": s.months, "auto_reorder_months": s.months,
            "interval_months": s.months, "items": items, "total": total,
            "status": s.status, "next_date": iso(s.next_order_date),
            "next_order_date": iso(s.next_order_date), "created_at": iso(s.created_at)}

@app.post("/api/orders", status_code=201)
def create_order(request: Request, data: dict = Body(...), db: Session = Depends(get_db)):
    zone, method = data.get("shipping_zone"), data.get("payment_method")
    if not zone:
        raise HTTPException(400, "Shipping zone is required")
    if not method:
        raise HTTPException(400, "Payment method is required")
    for f in ("name", "mobile", "address"):
        if not str(data.get(f) or "").strip():
            raise HTTPException(400, f"{f} is required")
    if not data.get("items"):
        raise HTTPException(400, "Cart is empty")
    months = data.get("auto_reorder_months")
    if months is not None and int(months) not in (1, 2, 3):
        raise HTTPException(400, "auto_reorder_months must be 1, 2 or 3")
    if zone not in ZONES:
        raise HTTPException(400, f"Unknown shipping zone: {zone}")
    if method not in METHODS:
        raise HTTPException(400, f"Unknown payment method: {method}")
    if not truthy(sget(db, f"payment.{method}_enabled", "true")):
        raise HTTPException(400, "This payment method is not available right now")
    q = compute_quote(db, data["items"], zone, method, data.get("coupon"))
    if q["coupon_error"] and data.get("coupon"):
        raise HTTPException(400, q["coupon_error"])
    wanted = Counter()  # the same variant on two lines must share its stock
    for line in q["items"]:
        wanted[line["variant_id"]] += line["qty"]
    for line in q["items"]:
        v = db.get(m.Variant, line["variant_id"])
        if v.stock < wanted[v.id]:
            raise HTTPException(409, f"Not enough stock for {line['title']} ({line['weight']})")

    phone = norm_phone(data["mobile"])
    # Only a signed-in customer can spend a claimed coupon: a guest checkout
    # that merely types someone's phone number must not burn their wallet.
    authed = current(request, db, required=False)
    claim = my_claim(db, authed.id, q["coupon"]) if authed and q["coupon"] else None
    if claim is not None and claim.status == "used":
        raise HTTPException(400, "You have already used this coupon")
    user = authed
    if user is None:
        user = db.scalar(select(m.User).where(m.User.phone == phone))
        if user is None:
            user = m.User(phone=phone, name=data["name"], address=data["address"],
                          email=(data.get("email") or None), role="customer")
            db.add(user); db.flush()
    number = "PRK" + "".join(random.choices("0123456789", k=6))
    while db.scalar(select(m.Order).where(m.Order.order_number == number)):
        number = "PRK" + "".join(random.choices("0123456789", k=6))
    o = m.Order(order_number=number, customer_id=user.id, name=data["name"], mobile=phone,
                address=data["address"], email=data.get("email") or "", note=data.get("note") or "",
                shipping_zone=zone, payment_method=method,
                coupon_code=q["coupon"] or "", bkash_trxid=data.get("bkash_trxid") or "",
                subtotal=q["subtotal"], shipping=q["shipping"], discount=q["discount"],
                fee=q["fee"], total=q["total"], status="pending")
    db.add(o); db.flush()
    for line in q["items"]:
        v = db.get(m.Variant, line["variant_id"]); v.stock -= line["qty"]
        db.add(m.OrderItem(order_id=o.id, variant_id=v.id, product_slug=line["product_slug"],
                           title=line["title"], weight=line["weight"], image=line["image"],
                           price=line["price"], qty=line["qty"], line_total=line["line_total"]))
    sub = None
    if months:
        sub = m.Subscription(customer_id=user.id, order_id=o.id, order_number=number,
                             phone=phone, months=int(months),
                             items=[{"variant_id": l["variant_id"], "qty": l["qty"],
                                     "title": l["title"], "weight": l["weight"],
                                     "price": l["price"], "image": l["image"],
                                     "product_slug": l["product_slug"]} for l in q["items"]],
                             status="active",
                             next_order_date=utcnow() + timedelta(days=30 * int(months)))
        db.add(sub)
    if claim is not None:  # claimed coupon spent by its owner -> Used tab
        claim.status, claim.used_at, claim.order_number = "used", utcnow(), number
    db.commit(); db.refresh(o)
    out = order_out(o, sub_out(sub, db), db=db)
    if method == "bkash":
        out["payment"] = providers.bkash_create_payment(db, o)
    elif method == "online":
        out["payment"] = providers.online_create_payment(db, o)
    return out

@app.get("/api/orders/track")
def track(order_number: str, phone: str | None = None, db: Session = Depends(get_db)):
    # The phone is required: order numbers are short and guessable, and the
    # response carries the customer's name, phone and address.
    if not norm_phone(phone):
        raise HTTPException(400, "Enter the mobile number used for this order")
    o = db.scalar(select(m.Order).where(func.upper(m.Order.order_number) == order_number.strip().lstrip("#").upper()))
    if not o or norm_phone(phone) != norm_phone(o.mobile):
        raise HTTPException(404, "Order not found")
    # 4-stage stepper (Ordered / Processing / Under Delivery / Delivered);
    # tracking_events (in order_out) is the detailed courier timeline.
    steps = [("pending", "Ordered", "অর্ডার করা হয়েছে"),
             ("processing", "Processing", "প্রস্তুত হচ্ছে"),
             ("shipped", "Under Delivery", "ডেলিভারির পথে"),
             ("delivered", "Delivered", "ডেলিভারি সম্পন্ন")]
    status = norm_status(o.status)
    i = {"pending": 0, "on_hold": 0, "processing": 1, "shipped": 2,
         "delivered": 3, "cancelled": -1}[status]
    return {**order_out(o, db=db), "timeline": [
        {"status": s, "label": label, "label_bn": bn,
         "done": j <= i, "current": j == i}
        for j, (s, label, bn) in enumerate(steps)]}

# ---------- OTP auth / account ----------
OTP_COOLDOWN = 20        # seconds between two codes for one phone
OTP_MAX_ATTEMPTS = 5     # wrong guesses before a code is burned

@app.post("/api/auth/otp/request")
def otp_request(data: dict = Body(...), db: Session = Depends(get_db)):
    phone = norm_phone(data.get("phone") or data.get("mobile"))
    if len(phone) < 11:
        raise HTTPException(400, "A valid 11-digit mobile number is required")
    last = db.scalar(select(m.OTPCode).where(m.OTPCode.phone == phone)
                     .order_by(m.OTPCode.id.desc()))
    if last and last.created_at and (utcnow() - last.created_at).total_seconds() < OTP_COOLDOWN:
        raise HTTPException(429, "Please wait a few seconds before asking for a new code")
    length = int(num(db, "otp.length", 4)); minutes = int(num(db, "otp.expiry_minutes", 5))
    code = "".join(secrets.choice("0123456789") for _ in range(length))
    db.add(m.OTPCode(phone=phone, code_hash=hash_code(code),
                     expires_at=utcnow() + timedelta(minutes=minutes)))
    db.commit()
    sent = providers.send_otp(db, phone, code)
    out = {"ok": True, "expires_in": minutes * 60, "phone": phone, "length": length}
    if sent.get("demo_code"):
        out["demo_code"] = sent["demo_code"]
    return out

@app.post("/api/auth/otp/verify")
def otp_verify(data: dict = Body(...), db: Session = Depends(get_db)):
    phone = norm_phone(data.get("phone") or data.get("mobile"))
    row = db.scalar(select(m.OTPCode).where(m.OTPCode.phone == phone, m.OTPCode.used == False)  # noqa: E712
                    .order_by(m.OTPCode.id.desc()))
    if not row or row.expires_at < utcnow() or (row.attempts or 0) >= OTP_MAX_ATTEMPTS:
        raise HTTPException(401, "Invalid or expired code")
    if row.code_hash != hash_code(str(data.get("code", ""))):
        row.attempts = (row.attempts or 0) + 1
        if row.attempts >= OTP_MAX_ATTEMPTS:
            row.used = True  # too many guesses: the customer must ask for a new code
        db.commit()
        raise HTTPException(401, "Invalid or expired code")
    row.used = True
    user = db.scalar(select(m.User).where(m.User.phone == phone))
    if user is None:
        user = m.User(phone=phone, name=data.get("name") or "", role="customer")
        db.add(user)
    db.commit(); db.refresh(user)
    return {"token": create_token(user), "user": user_out(user)}

# ---------- account v2 (ACCOUNT_CONTRACT.md) ----------
def my_order_rows(db, u):
    """A customer's orders: theirs by account, plus guest orders placed with
    the same verified phone number before they ever signed in."""
    q = select(m.Order).where(m.Order.customer_id == u.id)
    if u.phone:
        q = select(m.Order).where((m.Order.customer_id == u.id) |
                                  (m.Order.mobile == u.phone))
    return list(db.scalars(q.order_by(m.Order.id.desc())))

def own_order(db, u, order_number):
    wanted = str(order_number or "").strip().lstrip("#").upper()
    o = next((x for x in my_order_rows(db, u)
              if x.order_number.upper() == wanted), None)
    if o is None:  # someone else's order looks exactly like a missing one
        raise HTTPException(404, "Order not found")
    return o

def reviewed_numbers(db, u):
    return set(db.scalars(select(m.Review.order_number).where(
        m.Review.customer_id == u.id)))

def status_counts(rows):
    counts = {"all": len(rows), **{s: 0 for s in STATUSES}}
    for o in rows:
        counts[norm_status(o.status)] += 1
    return counts

@app.get("/api/me")
def me(request: Request, db: Session = Depends(get_db)):
    return user_out(current(request, db))

@app.patch("/api/me")
def me_patch(request: Request, data: dict = Body(...), db: Session = Depends(get_db)):
    u = current(request, db)
    # Phone is the sign-in identity (OTP), so it is locked: a phone/mobile in
    # the body is ignored, never applied. Same for role.
    if data.get("email"):
        taken = db.scalar(select(m.User).where(
            func.lower(m.User.email) == str(data["email"]).strip().lower(),
            m.User.id != u.id))
        if taken:
            raise HTTPException(400, "That email is already used by another account")
    for f in ("name", "email", "address"):
        if data.get(f) is not None:
            value = str(data[f]).strip() if f == "email" else data[f]
            setattr(u, f, value or (None if f == "email" else ""))
    db.commit(); return user_out(u)

@app.get("/api/me/stats")
def me_stats(request: Request, db: Session = Depends(get_db)):
    u = current(request, db)
    rows = my_order_rows(db, u)
    counts = status_counts(rows)
    reviewed = reviewed_numbers(db, u)
    return {"total_orders": len(rows),
            **{s: counts[s] for s in STATUSES},
            # Money Spent = everything not cancelled (a COD parcel on its way
            # is money committed; ৳0 next to three live orders reads as a bug).
            # delivered_spent is there if the UI ever wants the strict number.
            "money_spent": n(sum(o.total for o in rows
                                 if norm_status(o.status) != "cancelled")),
            "delivered_spent": n(sum(o.total for o in rows
                                     if norm_status(o.status) == "delivered")),
            "counts": counts,
            "active_orders": [order_out(o, reviewed=o.order_number in reviewed)
                              for o in rows
                              if norm_status(o.status) in ACTIVE_STATUSES][:5]}

@app.get("/api/me/orders")
def me_orders(request: Request, status: str | None = None, search: str | None = None,
              page: int = 1, per_page: int = 20, db: Session = Depends(get_db)):
    """{items,total,counts} always — v1 returned a bare array (contract note).
    counts follow the search but not the status pill, so the pills stay true."""
    u = current(request, db)
    rows = my_order_rows(db, u)
    q = str(search or "").strip().lstrip("#").lower()
    if q:
        rows = [o for o in rows if q in o.order_number.lower() or any(
            q in f"{i.title} {i.product_slug}".lower() for i in o.items)]
    counts = status_counts(rows)
    if status and str(status).strip().lower() != "all":
        wanted = norm_status(status, default=None)
        if wanted is None:
            raise HTTPException(400, f"Unknown order status: {status}")
        rows = [o for o in rows if norm_status(o.status) == wanted]
    per_page = max(1, min(per_page, 100)); page = max(1, page)
    reviewed = reviewed_numbers(db, u)
    return {"items": [order_out(o, reviewed=o.order_number in reviewed)
                      for o in rows[(page - 1) * per_page: page * per_page]],
            "total": len(rows), "counts": counts, "page": page,
            "per_page": per_page, "pages": max(1, math.ceil(len(rows) / per_page))}

@app.get("/api/me/orders/{order_number}")
def me_order_one(order_number: str, request: Request, db: Session = Depends(get_db)):
    u = current(request, db)
    o = own_order(db, u, order_number)
    return order_out(o, reviewed=o.order_number in reviewed_numbers(db, u))

@app.post("/api/me/orders/{order_number}/reorder")
def me_order_reorder(order_number: str, request: Request, db: Session = Depends(get_db)):
    """Cart-ready lines at today's price/photo. Anything deleted, switched off
    or out of stock comes back in `unavailable` with a reason, never silently
    swapped for a different weight. Quantity is capped at stock on hand."""
    u = current(request, db)
    o = own_order(db, u, order_number)
    items, unavailable = [], []
    for i in o.items:
        v = db.get(m.Variant, i.variant_id) if i.variant_id else None
        reason = ("This item is no longer sold" if v is None or v.product is None
                  else "This item is no longer available" if not v.product.active
                  else "Out of stock" if v.stock <= 0 else None)
        if reason:
            unavailable.append({"variant_id": i.variant_id,
                                "product_slug": i.product_slug, "title": i.title,
                                "weight": i.weight, "price": n(i.price),
                                "qty": i.qty, "image": i.image, "reason": reason})
            continue
        p = v.product
        items.append({"variant_id": v.id, "qty": min(i.qty, v.stock),
                      "requested_qty": i.qty, "stock": v.stock,
                      "title": f"{p.title_bn} | {p.title_en}", "weight": v.weight,
                      "weight_bn": v.weight_bn, "price": n(v.price),
                      "image": p.image, "product_slug": p.slug})
    return {"items": items, "unavailable": unavailable,
            "order_number": o.order_number}

@app.post("/api/me/orders/{order_number}/report", status_code=201)
def me_order_report(order_number: str, request: Request, data: dict = Body(...),
                    db: Session = Depends(get_db)):
    u = current(request, db)
    o = own_order(db, u, order_number)
    subject = str(data.get("subject") or "").strip()
    message = str(data.get("message") or "").strip()
    if not subject and not message:
        raise HTTPException(400, "Tell us what went wrong")
    ticket = m.Lead(type="order_report", name=u.name or o.name,
                    phone=u.phone or o.mobile, email=u.email or o.email or "",
                    subject=subject or f"Problem with order {o.order_number}",
                    message=message, order_number=o.order_number, status="new")
    db.add(ticket); db.commit(); db.refresh(ticket)
    return {"ok": True, "id": ticket.id, "type": ticket.type,
            "status": ticket.status, "order_number": ticket.order_number,
            "subject": ticket.subject, "message": ticket.message,
            "created_at": iso(ticket.created_at)}

# --- reviews (delivered orders only) ---
def review_out(r):
    return {"id": r.id, "order_number": r.order_number,
            "product_slug": r.product_slug, "title_product": r.product_title,
            "image": r.image, "rating": r.rating, "title": r.title or "",
            "body": r.body or "", "created_at": iso(r.created_at),
            "updated_at": iso(r.updated_at or r.created_at)}

@app.get("/api/me/reviews")
def me_reviews(request: Request, db: Session = Depends(get_db)):
    u = current(request, db)
    return [review_out(r) for r in db.scalars(select(m.Review).where(
        m.Review.customer_id == u.id).order_by(m.Review.id.desc()))]

@app.post("/api/me/reviews", status_code=201)
def me_review_create(request: Request, data: dict = Body(...),
                     db: Session = Depends(get_db)):
    u = current(request, db)
    if not data.get("order_number"):
        raise HTTPException(400, "order_number is required")
    o = own_order(db, u, data["order_number"])
    if norm_status(o.status) != "delivered":
        raise HTTPException(400, "You can review an order once it has been delivered")
    try:
        rating = int(data.get("rating"))
    except (TypeError, ValueError):
        raise HTTPException(400, "rating must be a whole number from 1 to 5")
    if rating not in (1, 2, 3, 4, 5):
        raise HTTPException(400, "rating must be a whole number from 1 to 5")
    slug = str(data.get("product_slug") or "").strip()
    line = next((i for i in o.items if i.product_slug == slug), None) if slug else None
    if slug and line is None:
        raise HTTPException(400, "That product is not in this order")
    if line is None:  # order-level review: attach it to the first item
        line = o.items[0] if o.items else None
        slug = line.product_slug if line else ""
    r = db.scalar(select(m.Review).where(m.Review.customer_id == u.id,
                                         m.Review.order_number == o.order_number,
                                         m.Review.product_slug == slug))
    if r is None:
        r = m.Review(customer_id=u.id, order_id=o.id, order_number=o.order_number,
                     product_slug=slug)
        db.add(r)
    r.rating = rating
    r.product_title = line.title if line else r.product_title
    r.image = line.image if line else r.image
    for f in ("title", "body"):
        if data.get(f) is not None:
            setattr(r, f, str(data[f]))
    db.flush()  # created_at first, so updated_at is never before it
    r.updated_at = utcnow()
    db.commit(); db.refresh(r)
    return review_out(r)

# --- coupon wallet ---
def coupon_description(c):
    if c.description:
        return c.description
    what = f"{n(c.value)}% off" if c.type == "percent" else f"৳{n(c.value)} off"
    return what + (f" on orders of ৳{n(c.min_subtotal)}+" if c.min_subtotal else " your order")

def coupon_wallet_out(c, claim=None):
    status = ("used" if claim is not None and claim.status == "used"
              else "expired" if coupon_expired(c)
              else "claimed" if claim is not None else "available")
    return {"id": c.id, "code": c.code, "description": coupon_description(c),
            "type": c.type, "value": n(c.value), "min_subtotal": n(c.min_subtotal or 0),
            "expires_at": iso(c.expires_at), "status": status,
            "active": bool(c.active),
            "claimed_at": iso(claim.claimed_at) if claim else None,
            "used_at": iso(claim.used_at) if claim else None,
            "order_number": (claim.order_number or None) if claim else None}

def wallet_rows(db, u):
    """(coupon, claim|None) for everything the wallet should show: live coupons
    plus anything this customer already claimed or used."""
    claims = {c.code.upper(): c for c in db.scalars(select(m.CouponClaim).where(
        m.CouponClaim.customer_id == u.id))}
    rows = []
    for c in db.scalars(select(m.Coupon).order_by(m.Coupon.id)):
        claim = claims.get(c.code.upper())
        if c.active or claim is not None:
            rows.append((c, claim))
    return rows

@app.get("/api/me/coupons")
def me_coupons(request: Request, db: Session = Depends(get_db)):
    u = current(request, db)
    out = {"available": [], "claimed": [], "used": [], "expired": []}
    for c, claim in wallet_rows(db, u):  # expired includes never-claimed ones
        item = coupon_wallet_out(c, claim)
        out[item["status"]].append(item)
    return out

@app.post("/api/me/coupons/{code}/claim")
def me_coupon_claim(code: str, request: Request, db: Session = Depends(get_db)):
    u = current(request, db)
    c = find_coupon(db, code)
    if c is None or not c.active:
        raise HTTPException(404, "Coupon not found")
    claim = my_claim(db, u.id, c.code)
    if claim is not None and claim.status == "used":
        raise HTTPException(400, "You have already used this coupon")
    if claim is None:
        if coupon_expired(c):
            raise HTTPException(400, "This coupon has expired")
        claim = m.CouponClaim(customer_id=u.id, coupon_id=c.id, code=c.code,
                              status="claimed", claimed_at=utcnow())
        db.add(claim); db.commit(); db.refresh(claim)
    return coupon_wallet_out(c, claim)  # claiming twice is a no-op, not an error

@app.get("/api/me/coupons/auto")
def me_coupon_auto(request: Request, subtotal: float | None = None,
                   db: Session = Depends(get_db)):
    """Best claimed coupon to auto-apply at checkout.

    Pass ?subtotal=<cart subtotal> and it is exact: the biggest ৳ discount
    among claimed coupons that cart actually qualifies for (soonest expiry
    breaks a tie), or null if none qualify. Without a subtotal there is no
    honest 'biggest', so it returns the safest one — lowest minimum first,
    which is the coupon least likely to be rejected by the quote."""
    u = current(request, db)
    usable = [(c, claim) for c, claim in wallet_rows(db, u)
              if claim is not None and claim.status == "claimed"
              and c.active and not coupon_expired(c)]
    if subtotal is not None:
        usable = [x for x in usable if subtotal >= (x[0].min_subtotal or 0)]
        usable.sort(key=lambda x: (-coupon_discount(x[0], subtotal),
                                   x[0].expires_at or datetime.max,
                                   x[0].min_subtotal or 0, x[0].code))
    else:
        usable.sort(key=lambda x: (x[0].min_subtotal or 0,
                                   -coupon_discount(x[0], max(1000, x[0].min_subtotal or 0)),
                                   x[0].expires_at or datetime.max, x[0].code))
    if not usable:
        return {"code": None, "coupon": None, "discount": None}
    c, claim = usable[0]
    return {"code": c.code, "coupon": coupon_wallet_out(c, claim),
            "discount": n(coupon_discount(c, subtotal)) if subtotal is not None else None}

# --- saved addresses ---
def address_out(a):
    return {"id": a.id, "label": a.label or "Home", "name": a.name or "",
            "phone": a.phone or "", "address": a.address or "",
            "district": a.district or "", "upazila": a.upazila or "",
            "is_default": bool(a.is_default), "created_at": iso(a.created_at)}

def my_address_rows(db, u):
    return list(db.scalars(select(m.SavedAddress).where(
        m.SavedAddress.customer_id == u.id)
        .order_by(m.SavedAddress.is_default.desc(), m.SavedAddress.id.desc())))

def own_address(db, u, aid):
    a = db.get(m.SavedAddress, aid)
    if a is None or a.customer_id != u.id:
        raise HTTPException(404, "Address not found")
    return a

def make_default(db, u, a):
    for other in my_address_rows(db, u):
        other.is_default = other.id == a.id
    a.is_default = True
    # keep the profile/checkout prefill address in step with the default
    u.address = ", ".join(x for x in (a.address, a.upazila, a.district) if x)

ADDRESS_FIELDS = ("label", "name", "phone", "address", "district", "upazila")

@app.get("/api/me/addresses")
def me_addresses(request: Request, db: Session = Depends(get_db)):
    return [address_out(a) for a in my_address_rows(db, current(request, db))]

@app.post("/api/me/addresses", status_code=201)
def me_address_create(request: Request, data: dict = Body(...),
                      db: Session = Depends(get_db)):
    u = current(request, db)
    if not str(data.get("address") or "").strip():
        raise HTTPException(400, "Address is required")
    first = not my_address_rows(db, u)
    a = m.SavedAddress(customer_id=u.id,
                       label=str(data.get("label") or "Home").strip() or "Home",
                       name=data.get("name") or u.name or "",
                       phone=norm_phone(data.get("phone") or u.phone or ""),
                       address=str(data["address"]).strip(),
                       district=data.get("district") or "",
                       upazila=data.get("upazila") or data.get("thana") or "",
                       is_default=False)
    db.add(a); db.flush()
    if first or data.get("is_default"):
        make_default(db, u, a)
    db.commit(); db.refresh(a)
    return address_out(a)

@app.patch("/api/me/addresses/{aid}")
def me_address_patch(aid: int, request: Request, data: dict = Body(...),
                     db: Session = Depends(get_db)):
    u = current(request, db); a = own_address(db, u, aid)
    if data.get("thana") is not None and data.get("upazila") is None:
        data = {**data, "upazila": data["thana"]}
    for f in ADDRESS_FIELDS:
        if data.get(f) is not None:
            setattr(a, f, norm_phone(data[f]) if f == "phone" else str(data[f]))
    if data.get("is_default") is True:
        make_default(db, u, a)
    elif data.get("is_default") is False:
        a.is_default = False
    elif a.is_default:
        make_default(db, u, a)  # re-sync the profile prefill after an edit
    db.commit(); db.refresh(a)
    return address_out(a)

@app.delete("/api/me/addresses/{aid}")
def me_address_delete(aid: int, request: Request, db: Session = Depends(get_db)):
    u = current(request, db); a = own_address(db, u, aid)
    was_default = bool(a.is_default)
    db.delete(a); db.flush()
    rest = my_address_rows(db, u)
    if was_default and rest:  # never leave the account with no default
        make_default(db, u, rest[0])
    db.commit()
    return {"ok": True, "addresses": [address_out(x) for x in my_address_rows(db, u)]}

@app.post("/api/me/addresses/{aid}/default")
def me_address_default(aid: int, request: Request, db: Session = Depends(get_db)):
    u = current(request, db); a = own_address(db, u, aid)
    make_default(db, u, a); db.commit(); db.refresh(a)
    return address_out(a)

# --- hakim consultations / auto-reorder subscriptions ---
@app.get("/api/me/hakim")
def me_hakim(request: Request, db: Session = Depends(get_db)):
    u = current(request, db)
    if not u.phone:
        return []
    return [{"id": c.id, "condition": c.condition, "name": c.name, "phone": c.phone,
             "age": c.age, "problem": c.problem,
             "preferred_time": c.preferred_time, "status": c.status,
             "created_at": iso(c.created_at)}
            for c in db.scalars(select(m.Consultation).where(
                m.Consultation.phone == u.phone)
                .order_by(m.Consultation.id.desc()))]

@app.get("/api/me/subscriptions")
def me_subs(request: Request, db: Session = Depends(get_db)):
    u = current(request, db)
    return [sub_out(s, db) for s in db.scalars(select(m.Subscription).where(
        (m.Subscription.customer_id == u.id) | (m.Subscription.phone == (u.phone or "")))
        .order_by(m.Subscription.id.desc()))]

def apply_sub_patch(s, data):
    if data.get("status") is not None:
        if data["status"] not in ("active", "paused", "cancelled"):
            raise HTTPException(400, "status must be active, paused or cancelled")
        s.status = data["status"]
    months = next((data[k] for k in ("interval_months", "months", "auto_reorder_months")
                   if data.get(k) is not None), None)
    if months is not None:
        if int(months) not in (1, 2, 3):
            raise HTTPException(400, "interval_months must be 1, 2 or 3")
        s.months = int(months)
    date_raw = data.get("next_date", data.get("next_order_date"))
    if date_raw is not None:
        s.next_order_date = parse_date(date_raw)
    return s

@app.patch("/api/me/subscriptions/{sid}")
def me_sub_patch(sid: int, request: Request, data: dict = Body(...), db: Session = Depends(get_db)):
    u = current(request, db); s = db.get(m.Subscription, sid)
    if not s or (s.customer_id != u.id and s.phone != u.phone):
        raise HTTPException(404, "Subscription not found")
    apply_sub_patch(s, data)
    db.commit(); return sub_out(s, db)


# ---------- blog / hakim / leads / settings ----------
def blog_out(b, full=False):
    d = {"id": b.id, "slug": b.slug, "title": b.title, "title_bn": b.title_bn,
         "excerpt": b.excerpt, "image": b.image, "category": b.category,
         "author": b.author, "created_at": iso(b.created_at), "read_minutes": b.read_minutes}
    if full:
        d.update({"body_bn": b.body_bn, "body_en": b.body_en})
    return d

@app.get("/api/blog")
def blog(search: str | None = None, category: str | None = None, page: int = 1,
         per_page: int = 12, db: Session = Depends(get_db)):
    rows = list(db.scalars(select(m.BlogPost).where(m.BlogPost.active == True)  # noqa: E712
                           .order_by(m.BlogPost.created_at.desc())))
    if category:
        rows = [b for b in rows if b.category.lower() == category.lower()]
    if search:
        q = search.lower()
        rows = [b for b in rows if q in f"{b.title} {b.title_bn} {b.excerpt} {b.category}".lower()]
    per_page = max(1, min(per_page, 100)); page = max(1, page)
    return {"items": [blog_out(b) for b in rows[(page-1)*per_page: page*per_page]],
            "total": len(rows), "page": page, "per_page": per_page,
            "pages": max(1, math.ceil(len(rows) / per_page)),
            "categories": sorted({b.category for b in rows})}

@app.get("/api/blog/{slug}")
def blog_one(slug: str, db: Session = Depends(get_db)):
    b = db.scalar(select(m.BlogPost).where(m.BlogPost.slug == slug))
    if not b:
        raise HTTPException(404, "Post not found")
    others = [x for x in db.scalars(select(m.BlogPost).where(m.BlogPost.active == True)  # noqa: E712
                                    .order_by(m.BlogPost.created_at.desc())) if x.id != b.id]
    related = ([x for x in others if x.category == b.category] + others)[:3]
    return {**blog_out(b, full=True), "related": [blog_out(x) for x in related]}

def hakim_out(c):
    return {"id": c.id, "slug": c.slug, "name": c.name, "name_bn": c.name_bn,
            "description": c.description, "image": c.image}

@app.get("/api/hakim/conditions")
def hakim_conditions(db: Session = Depends(get_db)):
    return [hakim_out(c) for c in db.scalars(
        select(m.HakimCondition).order_by(m.HakimCondition.sort_order))]

@app.get("/api/hakim/conditions/{slug}")
def hakim_one(slug: str, db: Session = Depends(get_db)):
    c = db.scalar(select(m.HakimCondition).where(m.HakimCondition.slug == slug)) or \
        (db.get(m.HakimCondition, int(slug)) if slug.isdigit() else None)
    if not c:
        raise HTTPException(404, "Condition not found")
    return {**hakim_out(c), "products": [product_out(db, p) for p in active_products(db)
                                         if in_cat(p, "hakim")][:6],
            "conditions": hakim_conditions(db)}

@app.post("/api/hakim/consultations", status_code=201)
def consultation(data: dict = Body(...), db: Session = Depends(get_db)):
    if not data.get("name") or not (data.get("phone") or data.get("mobile")):
        raise HTTPException(400, "Name and phone are required")
    c = m.Consultation(name=data["name"], phone=norm_phone(data.get("phone") or data.get("mobile")),
                       age=str(data.get("age") or ""), condition=data.get("condition") or "",
                       problem=data.get("problem") or data.get("message") or "",
                       preferred_time=data.get("preferred_time") or "")
    db.add(c); db.commit()
    return {"ok": True, "id": c.id, "status": c.status,
            "message": "ধন্যবাদ! আমাদের হাকিম সাহেবের টিম শীঘ্রই ফোন করবে।"}

@app.post("/api/leads", status_code=201)
def leads(data: dict = Body(...), db: Session = Depends(get_db)):
    kind = data.get("type") or "contact"
    if kind not in ("complaint", "return", "contact", "newsletter"):
        raise HTTPException(400, "Unknown lead type")
    l = m.Lead(type=kind, name=data.get("name") or "", phone=norm_phone(data.get("phone") or ""),
               email=data.get("email") or "", subject=data.get("subject") or "",
               message=data.get("message") or "", order_number=data.get("order_number") or "")
    db.add(l); db.commit()
    return {"ok": True, "id": l.id, "type": kind, "status": l.status}

@app.get("/api/settings/public")
def settings_public(db: Session = Depends(get_db)):
    return public_settings(db)

# ---------- admin ----------
@app.post("/api/admin/login")
def admin_login(data: dict = Body(...), db: Session = Depends(get_db)):
    u = db.scalar(select(m.User).where(func.lower(m.User.email) ==
                                       str(data.get("email", "")).lower()))
    if not u or u.role != "admin" or not verify_password(data.get("password", ""), u.password_hash):
        raise HTTPException(401, "Invalid admin credentials")
    return {"token": create_token(u), "user": user_out(u)}

@app.get("/api/admin/stats")
def stats(request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True)
    orders = list(db.scalars(select(m.Order).order_by(m.Order.id.desc())))
    count = lambda model: db.scalar(select(func.count()).select_from(model))  # noqa: E731
    return {"products": count(m.Product), "variants": count(m.Variant),
            "categories": count(m.Category), "orders": len(orders),
            "revenue": n(sum(o.total for o in orders if norm_status(o.status) != "cancelled")),
            "customers": db.scalar(select(func.count()).select_from(m.User)
                                   .where(m.User.role == "customer")),
            "subscriptions": count(m.Subscription), "consultations": count(m.Consultation),
            "leads": count(m.Lead), "blog_posts": count(m.BlogPost),
            "low_stock": db.scalar(select(func.count()).select_from(m.Variant)
                                   .where(m.Variant.stock <= 5)),
            "out_of_stock": db.scalar(select(func.count()).select_from(m.Variant)
                                      .where(m.Variant.stock == 0)),
            "pending_orders": sum(1 for o in orders if norm_status(o.status) == "pending"),
            # all six canonical statuses, zeros included (legacy confirmed
            # rows count as processing)
            "orders_by_status": {k: v for k, v in status_counts(orders).items()
                                 if k != "all"},
            "reviews": count(m.Review), "coupon_claims": count(m.CouponClaim),
            "recent_orders": [order_out(o, db=db) for o in orders[:10]]}

@app.get("/api/admin/settings")
def admin_settings_get(request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True)
    items = admin_settings(db)
    return {"settings": items, "values": {i["key"]: i["value"] for i in items},
            "groups": sorted({i["group"] for i in items})}

@app.patch("/api/admin/settings")
def admin_settings_patch(request: Request, data: dict = Body(...), db: Session = Depends(get_db)):
    current(request, db, admin=True)
    changed = update_settings(db, data.get("values") or data.get("settings") or data)
    return {"ok": True, "changed": changed, "settings": admin_settings(db)}

PRODUCT_FIELDS = ("title_bn", "title_en", "image", "images", "short_bn", "short_en",
                  "description_bn", "description_en", "benefits", "is_combo", "is_new",
                  "is_popular", "is_best_selling", "active", "sort_order", "slug")

def unique_slug(db, model, wanted, own_id=None):
    base = slugify(wanted or "") or "item"
    slug, i = base, 2
    while True:
        hit = db.scalar(select(model).where(model.slug == slug))
        if hit is None or hit.id == own_id:
            return slug
        slug, i = f"{base}-{i}", i + 1

def apply_product(db, p, data):
    if data.get("slug"):
        data = {**data, "slug": unique_slug(db, m.Product, data["slug"], p.id)}
    for f in PRODUCT_FIELDS:
        if data.get(f) is not None:
            setattr(p, f, data[f])
    cat = data.get("category")
    slug = data.get("category_slug") or (cat.get("slug") if isinstance(cat, dict) else cat)
    if slug:
        c = db.scalar(select(m.Category).where(m.Category.slug == str(slug).strip()))
        if c is None:
            raise HTTPException(400, f"Unknown category: {slug}")
        old_main = p.category_id
        if not data.get("categories"):
            # swap only the main listing; keep the others (Popular, Hakim…),
            # so editing a price never drops a product off other shelves
            p.categories = [c] + [x for x in p.categories if x.id not in (c.id, old_main)]
        p.category_id = c.id
    # The admin form edits price/stock without a variants list: apply them to
    # the default variant instead of silently dropping them.
    if data.get("variants") is None and p.variants and any(
            data.get(k) not in (None, "") for k in ("price", "stock", "compare_at")):
        dv = default_variant(db, p)
        try:
            if data.get("price") not in (None, ""):
                if float(data["price"]) < 0:
                    raise HTTPException(400, "Price cannot be negative")
                dv.price = float(data["price"])
            if data.get("stock") not in (None, ""):
                dv.stock = max(0, int(data["stock"]))
            if data.get("compare_at") not in (None, ""):
                dv.compare_at = float(data["compare_at"]) or None
        except (TypeError, ValueError):
            raise HTTPException(400, "Price and stock must be numbers")
    if data.get("categories"):
        p.categories = [c for c in db.scalars(select(m.Category).where(
            m.Category.slug.in_(data["categories"])))]
    if data.get("variants") is not None:
        p.variants = []
        db.flush()
        rows = data["variants"]
        for i, v in enumerate(rows):
            p.variants.append(m.Variant(
                weight=v.get("weight", "500g"),
                weight_bn=v.get("weight_bn") or weight_bn(v.get("weight", "500g")),
                price=float(v.get("price", 0)), compare_at=v.get("compare_at"),
                stock=int(v.get("stock", 0)), sku=v.get("sku") or f"PRK-{p.id or 0:03d}-{i+1}",
                is_default=bool(v.get("is_default", i == len(rows) - 1)),
                sort_order=int(v.get("sort_order", i))))
    return p

@app.get("/api/admin/products")
def admin_products(request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True)
    return [{**product_out(db, p), "active": bool(p.active), "sort_order": p.sort_order}
            for p in db.scalars(select(m.Product).order_by(m.Product.sort_order))]

@app.post("/api/admin/products", status_code=201)
def admin_product_create(request: Request, data: dict = Body(...), db: Session = Depends(get_db)):
    current(request, db, admin=True)
    en = str(data.get("title_en") or data.get("title") or "").strip()
    bn = str(data.get("title_bn") or "").strip()
    if not en and not bn:
        raise HTTPException(400, "Give the product a title")
    en = en or bn
    if not (data.get("category_slug") or data.get("category")):
        raise HTTPException(400, "Choose a category")
    p = m.Product(title_bn=bn or en, title_en=en,
                  slug=unique_slug(db, m.Product, data.get("slug") or en),
                  image=data.get("image") or "",
                  images=data.get("images") or [], benefits=data.get("benefits") or [],
                  active=True, sort_order=int(data.get("sort_order") or 999))
    db.add(p); db.flush()
    if not data.get("variants"):
        data = {**data, "variants": [{"weight": data.get("weight", "500g"),
                                      "price": data.get("price", 0),
                                      "compare_at": data.get("compare_at"),
                                      "stock": data.get("stock", 0), "is_default": True}]}
    apply_product(db, p, data); db.commit(); db.refresh(p)
    return product_out(db, p)

@app.patch("/api/admin/products/{pid}")
def admin_product_patch(pid: int, request: Request, data: dict = Body(...),
                        db: Session = Depends(get_db)):
    current(request, db, admin=True); p = db.get(m.Product, pid)
    if not p:
        raise HTTPException(404, "Product not found")
    apply_product(db, p, data); db.commit(); db.refresh(p)
    return product_out(db, p)

@app.delete("/api/admin/products/{pid}")
def admin_product_delete(pid: int, request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True); p = db.get(m.Product, pid)
    if not p:
        raise HTTPException(404, "Product not found")
    db.delete(p); db.commit(); return {"ok": True}

@app.get("/api/admin/categories")
def admin_categories(request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True); return categories(db)

@app.get("/api/admin/orders")
def admin_orders(request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True)
    return [order_out(o, db=db) for o in db.scalars(select(m.Order).order_by(m.Order.id.desc()))]

@app.patch("/api/admin/orders/{oid}")
def admin_order_patch(oid: int, request: Request, data: dict = Body(...),
                      db: Session = Depends(get_db)):
    current(request, db, admin=True); o = db.get(m.Order, oid)
    if not o:
        raise HTTPException(404, "Order not found")
    if data.get("status"):
        status = norm_status(data["status"], default=None)
        if status is None:
            raise HTTPException(400, "status must be one of " + ", ".join(STATUSES))
        was = norm_status(o.status)
        if was != "cancelled" and status == "cancelled":  # put the stock back
            for i in o.items:
                v = db.get(m.Variant, i.variant_id) if i.variant_id else None
                if v is not None:
                    v.stock += i.qty
        elif was == "cancelled" and status != "cancelled":  # take it again
            for i in o.items:
                v = db.get(m.Variant, i.variant_id) if i.variant_id else None
                if v is not None:
                    if v.stock < i.qty:
                        raise HTTPException(409, f"Not enough stock to restore this order: {i.title} ({i.weight})")
                    v.stock -= i.qty
        o.status = status  # a v1 "confirmed" is stored as processing
    if data.get("note") is not None:
        o.note = data["note"]
    o.updated_at = utcnow()  # the tracking timeline ends at this moment
    db.commit(); return order_out(o, db=db)

@app.get("/api/admin/customers")
def admin_customers(request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True)
    out = []
    for u in db.scalars(select(m.User).where(m.User.role == "customer").order_by(m.User.id.desc())):
        orders = list(db.scalars(select(m.Order).where(m.Order.customer_id == u.id)))
        out.append({**user_out(u), "orders": len(orders),
                    "total_spent": n(sum(o.total for o in orders)),
                    "created_at": iso(u.created_at)})
    return out

@app.get("/api/admin/subscriptions")
def admin_subs(request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True)
    return [sub_out(s, db) for s in db.scalars(select(m.Subscription).order_by(m.Subscription.id.desc()))]

@app.patch("/api/admin/subscriptions/{sid}")
def admin_sub_patch(sid: int, request: Request, data: dict = Body(...), db: Session = Depends(get_db)):
    current(request, db, admin=True); s = db.get(m.Subscription, sid)
    if not s:
        raise HTTPException(404, "Subscription not found")
    apply_sub_patch(s, data)
    db.commit(); return sub_out(s, db)

@app.get("/api/admin/consultations")
def admin_consultations(request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True)
    return [{"id": c.id, "name": c.name, "phone": c.phone, "age": c.age,
             "condition": c.condition, "problem": c.problem,
             "preferred_time": c.preferred_time, "status": c.status,
             "created_at": iso(c.created_at)}
            for c in db.scalars(select(m.Consultation).order_by(m.Consultation.id.desc()))]

@app.patch("/api/admin/consultations/{cid}")
def admin_consultation_patch(cid: int, request: Request, data: dict = Body(...),
                             db: Session = Depends(get_db)):
    current(request, db, admin=True); c = db.get(m.Consultation, cid)
    if not c:
        raise HTTPException(404, "Consultation not found")
    if data.get("status"):
        c.status = data["status"]
    db.commit(); return {"ok": True, "id": c.id, "status": c.status}

@app.get("/api/admin/leads")
def admin_leads(request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True)
    return [{"id": l.id, "type": l.type, "name": l.name, "phone": l.phone, "email": l.email,
             "subject": l.subject, "message": l.message, "order_number": l.order_number,
             "status": l.status, "created_at": iso(l.created_at)}
            for l in db.scalars(select(m.Lead).order_by(m.Lead.id.desc()))]

BLOG_FIELDS = ("title", "title_bn", "excerpt", "image", "category", "author",
               "body_bn", "body_en", "read_minutes", "active", "slug")

@app.get("/api/admin/blog")
def admin_blog(request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True)
    return [{**blog_out(b, full=True), "active": bool(b.active)}
            for b in db.scalars(select(m.BlogPost).order_by(m.BlogPost.created_at.desc()))]

@app.post("/api/admin/blog", status_code=201)
def admin_blog_create(request: Request, data: dict = Body(...), db: Session = Depends(get_db)):
    current(request, db, admin=True)
    if not str(data.get("title") or "").strip() and not str(data.get("title_bn") or "").strip():
        raise HTTPException(400, "Give the article a title")
    try:
        minutes = int(data.get("read_minutes") or 4)
    except (TypeError, ValueError):
        raise HTTPException(400, "read_minutes must be a number")
    b = m.BlogPost(slug=unique_slug(db, m.BlogPost, data.get("slug") or data.get("title") or "post"),
                   title=data.get("title") or data.get("title_bn") or "", title_bn=data.get("title_bn") or "",
                   excerpt=data.get("excerpt", ""), image=data.get("image", "/images/blog/blog-1.jpg"),
                   category=data.get("category", "Stories"), author=data.get("author", "Prakriti Team"),
                   body_bn=data.get("body_bn", ""), body_en=data.get("body_en", ""),
                   read_minutes=minutes, active=True)
    db.add(b); db.commit(); return blog_out(b, full=True)

@app.patch("/api/admin/blog/{bid}")
def admin_blog_patch(bid: int, request: Request, data: dict = Body(...), db: Session = Depends(get_db)):
    current(request, db, admin=True); b = db.get(m.BlogPost, bid)
    if not b:
        raise HTTPException(404, "Post not found")
    if data.get("slug"):
        data = {**data, "slug": unique_slug(db, m.BlogPost, data["slug"], b.id)}
    for f in BLOG_FIELDS:
        if data.get(f) is not None:
            setattr(b, f, data[f])
    db.commit(); return blog_out(b, full=True)

@app.delete("/api/admin/blog/{bid}")
def admin_blog_delete(bid: int, request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True); b = db.get(m.BlogPost, bid)
    if not b:
        raise HTTPException(404, "Post not found")
    db.delete(b); db.commit(); return {"ok": True}

def coupon_out(c):
    return {"id": c.id, "code": c.code, "type": c.type, "value": n(c.value),
            "min_subtotal": n(c.min_subtotal or 0), "active": bool(c.active),
            "description": coupon_description(c), "expires_at": iso(c.expires_at),
            "expired": coupon_expired(c)}

@app.get("/api/admin/coupons")
def admin_coupons(request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True)
    return [coupon_out(c) for c in db.scalars(select(m.Coupon).order_by(m.Coupon.id))]

@app.post("/api/admin/coupons", status_code=201)
def admin_coupon_create(request: Request, data: dict = Body(...), db: Session = Depends(get_db)):
    current(request, db, admin=True)
    c = m.Coupon(code="", type="percent", value=0, min_subtotal=0, description="",
                 expires_at=parse_date(data.get("expires_at")), active=True)
    apply_coupon(db, c, {"type": "percent", "value": 0, "min_subtotal": 0, **data}, new=True)
    db.add(c); db.commit(); return coupon_out(c)

def apply_coupon(db, c, data, new=False):
    """Validated coupon fields. A blank or duplicate code, an unknown type or a
    non-numeric value used to reach the database and come back as a 500."""
    if new or data.get("code") is not None:
        code = re.sub(r"\s+", "", str(data.get("code") or "")).upper()
        if not code:
            raise HTTPException(400, "Coupon code is required")
        clash = find_coupon(db, code)
        if clash is not None and clash.id != c.id:
            raise HTTPException(400, f"Coupon {code} already exists")
        c.code = code
    if data.get("type") is not None:
        kind = str(data["type"]).strip().lower()
        kind = {"%": "percent", "percentage": "percent", "amount": "fixed", "flat": "fixed"}.get(kind, kind)
        if kind not in ("percent", "fixed"):
            raise HTTPException(400, "Coupon type must be percent or fixed")
        c.type = kind
    for f in ("value", "min_subtotal"):
        if data.get(f) not in (None, ""):
            try:
                v = float(data[f])
            except (TypeError, ValueError):
                raise HTTPException(400, f"{f} must be a number")
            if v < 0:
                raise HTTPException(400, f"{f} cannot be negative")
            setattr(c, f, v)
    if (c.value or 0) <= 0:
        raise HTTPException(400, "Coupon value must be more than 0")
    if c.type == "percent" and c.value > 100:
        raise HTTPException(400, "A percent coupon cannot be more than 100%")
    if data.get("active") is not None:
        c.active = truthy(data["active"]) if isinstance(data["active"], str) else bool(data["active"])
    if data.get("description") is not None:
        c.description = str(data["description"])
    return c

@app.patch("/api/admin/coupons/{cid}")
def admin_coupon_patch(cid: int, request: Request, data: dict = Body(...), db: Session = Depends(get_db)):
    current(request, db, admin=True); c = db.get(m.Coupon, cid)
    if not c:
        raise HTTPException(404, "Coupon not found")
    apply_coupon(db, c, data)
    if "expires_at" in data:  # explicit null clears the expiry
        c.expires_at = parse_date(data.get("expires_at"))
    db.commit(); return coupon_out(c)

@app.delete("/api/admin/coupons/{cid}")
def admin_coupon_delete(cid: int, request: Request, db: Session = Depends(get_db)):
    current(request, db, admin=True); c = db.get(m.Coupon, cid)
    if not c:
        raise HTTPException(404, "Coupon not found")
    # claims keep their code snapshot; drop the FK first or Postgres refuses
    for claim in db.scalars(select(m.CouponClaim).where(m.CouponClaim.coupon_id == c.id)):
        claim.coupon_id = None
    db.flush()
    db.delete(c); db.commit(); return {"ok": True}

@app.get("/")
def root():
    return {"service": "Prakriti API", "docs": "/docs", "health": "/api/health"}
