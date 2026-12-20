"""Idempotent clean seed:  python -m app.seed   (drops and rebuilds all tables)"""
import math
from datetime import datetime, timedelta
from . import models as m
from .catalog import (BEST, CATEGORIES, CATALOG, NEW, OUT_OF_STOCK, POPULAR_N,
                      PROFILES, copy_for, slugify, weight_bn)
from .content import HAKIM, SETTINGS, blog_posts
from .database import Base, SessionLocal, engine
from .security import hash_password

def r5(x):  # nearest ৳5, at least ৳20
    return max(20, int(round(x / 5.0)) * 5)

def seed():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    db = SessionLocal()
    cats = {}
    for i, (slug, name, bn) in enumerate(CATEGORIES):
        c = m.Category(slug=slug, name=name, name_bn=bn, sort_order=i)
        db.add(c); cats[slug] = c
    db.flush()

    order, base_date = 0, datetime(2026, 1, 5, 10, 0)
    for cat_slug, rows in CATALOG.items():
        for idx, (bn, en, price, img, profile) in enumerate(rows):
            order += 1
            short_bn, short_en, desc_bn, desc_en, benefits = copy_for(cat_slug, bn, en)
            main = f"/images/products/{img}.jpg"
            # QA fix: distinct, category-correct gallery (was: duplicate thumb +
            # a story photo by rotation, e.g. a rice field on a honey PDP)
            _gal = {"honey": ["products/honey-2", "products/honey-1", "story/story-1"],
                    "wellness": ["products/tea", "products/wellness", "products/herbs"],
                    "combo": ["products/gift-box", "products/combo", "story/story-5"],
                    "dates": ["products/dates-2", "products/dates-1", "products/nuts"],
                    "functional-food": ["products/grain", "products/rice", "story/story-2"],
                    "ghee": ["products/ghee-2", "products/ghee-1", "products/butter"],
                    "gurr": ["products/gur-2", "products/gur-1", "story/story-3"],
                    "hakim": ["products/hakim-herbal", "products/herbs", "banners/promo-3"],
                    "herbs": ["products/herbs", "products/black-seed", "banners/promo-3"],
                    "mango": ["products/mango-dried", "products/mango", "banners/promo-2"],
                    "nuts": ["products/seeds", "products/nuts", "products/dates-2"],
                    "oil": ["products/oil-2", "products/mustard-oil", "products/seeds"],
                    "others": ["products/spices-2", "story/story-4", "products/grain"],
                    "super-food": ["products/seeds", "products/chia", "products/moringa"]}
            _extra = [f"/images/{x}.jpg" for x in _gal.get(cat_slug, []) if f"/images/{x}.jpg" != main][:2]
            p = m.Product(
                slug=slugify(en), title_bn=bn, title_en=en, category_id=cats[cat_slug].id,
                image=main,
                images=[main] + _extra,
                short_bn=short_bn, short_en=short_en, description_bn=desc_bn,
                description_en=desc_en, benefits=benefits,
                is_combo=(cat_slug == "combo"), is_new=(en in NEW),
                is_popular=(idx < POPULAR_N[cat_slug]), is_best_selling=(en in BEST),
                active=True, sort_order=order,
                # new arrivals genuinely newest, rest spread over the year
                created_at=base_date + timedelta(days=(330 + order % 25) if en in NEW else order * 2))
            p.categories = [cats[cat_slug]] + ([cats["popular"]] if p.is_popular else [])
            db.add(p); db.flush()
            weights = PROFILES[profile]
            for vi, (w, ratio) in enumerate(weights):
                vprice = price if ratio == 1.0 else r5(price * ratio)
                stock = 0 if en in OUT_OF_STOCK else (0 if (order % 17 == 0 and vi == 0 and len(weights) > 1)
                                                     else 12 + (order * 7 + vi * 13) % 90)
                db.add(m.Variant(
                    product_id=p.id, weight=w, weight_bn=weight_bn(w), price=float(vprice),
                    compare_at=None if order % 6 == 0 else float(int(math.ceil(vprice * 1.22 / 10.0)) * 10),
                    stock=stock, sku=f"PRK-{p.id:03d}-{w.replace(' ', '').upper()}",
                    is_default=(vi == len(weights) - 1),  # LARGEST is default
                    sort_order=vi))

    for i, (slug, name, bn, desc, img) in enumerate(HAKIM):
        db.add(m.HakimCondition(slug=slug, name=name, name_bn=bn, description=desc,
                                image=f"/images/products/{img}.jpg", sort_order=i))
    for i, post in enumerate(blog_posts()):
        db.add(m.BlogPost(slug=slugify(post["title"]), active=True,
                          created_at=datetime(2026, 12, 1) - timedelta(days=i * 9), **post))
    # Coupon wallet seed (expiries relative to seed time so a fresh install is
    # never born expired — except HARVEST20, deliberately past, so the account
    # Expired tab has something real to show). No demo customer is seeded.
    _now = m.now()
    db.add_all([
        m.Coupon(code="WELCOME10", type="percent", value=10, min_subtotal=0, active=True,
                 description="10% off your order · আপনার অর্ডারে ১০% ছাড়",
                 expires_at=_now + timedelta(days=180)),
        m.Coupon(code="PRAKRITI100", type="fixed", value=100, min_subtotal=1000, active=True,
                 description="৳100 off on orders of ৳1,000+ · ১,০০০ টাকার অর্ডারে ১০০ টাকা ছাড়",
                 expires_at=_now + timedelta(days=180)),
        m.Coupon(code="HONEY50", type="fixed", value=50, min_subtotal=500, active=True,
                 description="৳50 off on orders of ৳500+ · ৫০০ টাকার অর্ডারে ৫০ টাকা ছাড়",
                 expires_at=_now + timedelta(days=90)),
        m.Coupon(code="FRESH15", type="percent", value=15, min_subtotal=2000, active=True,
                 description="15% off on orders of ৳2,000+ · ২,০০০ টাকার অর্ডারে ১৫% ছাড়",
                 expires_at=_now + timedelta(days=60)),
        m.Coupon(code="COMBO200", type="fixed", value=200, min_subtotal=2500, active=True,
                 description="৳200 off on orders of ৳2,500+ · ২,৫০০ টাকার অর্ডারে ২০০ টাকা ছাড়",
                 expires_at=_now + timedelta(days=120)),
        m.Coupon(code="HARVEST20", type="percent", value=20, min_subtotal=1500, active=True,
                 description="Harvest season 20% off on ৳1,500+ · ফসল তোলার মৌসুমে ২০% ছাড়",
                 expires_at=_now - timedelta(days=14)),
        m.User(email="admin@prakriti.demo", name="Prakriti Admin", role="admin",
               password_hash=hash_password("Admin1234!")),
    ])
    for i, (key, group, label, default, secret) in enumerate(SETTINGS):
        db.add(m.Setting(key=key, group=group, label=label, value=default,
                         is_secret=bool(secret), sort_order=i))
    db.commit()
    n = db.query(m.Product).count(); v = db.query(m.Variant).count()
    print(f"Seeded clean: {n} products, {v} variants, {len(CATEGORIES)} categories, "
          f"{db.query(m.BlogPost).count()} blog posts, {db.query(m.HakimCondition).count()} hakim conditions, "
          f"{db.query(m.Setting).count()} settings. Admin: admin@prakriti.demo")
    db.close()

if __name__ == "__main__":
    seed()
