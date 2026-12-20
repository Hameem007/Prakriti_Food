# Prakriti backend (প্রকৃতি)

Python **FastAPI** + SQLAlchemy. SQLite by default, PostgreSQL via `DATABASE_URL`.
Frontend port **3002**, backend port **8002**. API contract: `../CONTRACT.md` + `../ACCOUNT_CONTRACT.md` (account v2).

## Run

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env          # optional; defaults already work
.venv/bin/python -m app.seed  # CLEAN reset + seed (112 products)
.venv/bin/uvicorn app.main:app --port 8002 --reload
```

- API base: `http://localhost:8002/api` · docs: `http://localhost:8002/docs`
- Demo admin: `admin@prakriti.demo` / `Admin1234!`  ← **change before launch**
- Coupons: `WELCOME10` (10%), `PRAKRITI100` (৳100 ≥ ৳1000), `HONEY50`
  (৳50 ≥ ৳500), `FRESH15` (15% ≥ ৳2000), `COMBO200` (৳200 ≥ ৳2500), plus
  `HARVEST20` seeded already expired so the Expired tab is real. Expiries are
  relative to seed time.
- Test everything (server must be running, clean DB): `.venv/bin/python
  tests_smoke.py` and `.venv/bin/python tests_account.py`, then re-run
  `python -m app.seed` to wipe the test orders/customers.

## Model

True weight **variants** (`250g/500g/1kg`, `250ml/500ml/1L`, mango `5/10/20kg`,
saffron `1/2/5g`, combos = single `1 pack`, …) each with its own price, compare-at,
stock and SKU. The **largest variant is the default** (Admin setting
`store.default_variant`). Products are many-to-many with the 15 categories
(Popular = 39 flagged products also in the Popular category). Titles are
Bengali-first: `সুন্দরবন খলিশা মধু | Sundarban Khalisha Honey`. 112 products,
prices ৳20–3,950 across variants, some out of stock.

Checkout: shipping **50 / 80 / 100** (nothing preselected — a quote with no zone
returns shipping 0 and fee 0). Fees are `ceil((subtotal − discount + shipping) × %)`,
bKash **1.5%**, online banking **2.5%**, COD 0 — e.g. subtotal+shipping ৳2,050 →
bKash ৳31, online ৳52. Auto re-order 1/2/3 months creates a subscription row.

## Settings you fill in later (Admin → Settings)

Everything is in the `settings` table, grouped: store, shipping tiers,
**OTP/SMS** (provider, API key/secret, sender ID, template, length 4, expiry 5 min),
COD, **bKash** (manual number, or API app key/secret/username/password, fee %),
**online** (SSLCommerz store ID/password or Stripe keys, fee %), SMTP,
chat/social, Hakim, subscription, default variant.

- Secrets come back from `GET /admin/settings` masked as `••••`; sending the mask
  back never overwrites the stored value.
- `GET /settings/public` is a strict allow-list — no secret, key or SMTP value can leak.
- **Working now:** demo OTP (code returned in the response only while `DEBUG=true`),
  cash on delivery, manual bKash with TrxID.
- **Settings-ready stubs** in `app/providers.py` (one marked HTTP call each):
  Twilio / BulkSMSBD / SSL Wireless SMS, bKash Tokenized API, SSLCommerz, Stripe.
  Until keys exist, online orders are saved as `pending`.

## Endpoints

`GET /health /categories /home /products /products/{slug} /search/suggest`,
`POST /checkout/quote /orders`, `GET /orders/track`,
- Account (Bearer customer token): `GET|PATCH /me` (phone locked, `member_since`),
  `GET /me/stats`, `GET /me/orders?status=&search=&page=&per_page=` →
  `{items,total,counts,page,per_page,pages}`, `GET /me/orders/{order_number}`,
  `POST /me/orders/{order_number}/reorder|report`, `GET|POST /me/reviews`
  (delivered only, upsert per order+product), `GET /me/coupons`,
  `POST /me/coupons/{code}/claim`, `GET /me/coupons/auto?subtotal=`,
  `GET|POST|PATCH|DELETE /me/addresses[/{id}/default]`, `GET /me/hakim`,
  `GET|PATCH /me/subscriptions[/{id}]` (`status`, `next_date`, `interval_months`).
  `POST /auth/otp/request /auth/otp/verify`, `GET /blog /blog/{slug}`,
`GET /hakim/conditions[/{slug}]`, `POST /hakim/consultations /leads`,
`GET /settings/public`, and `/admin/*`: login, stats, settings, products CRUD,
orders, customers, subscriptions, consultations, blog CRUD, coupons CRUD, leads,
categories. Admin list endpoints return plain JSON arrays.

Order statuses are `pending, on_hold, processing, shipped, delivered,
cancelled` everywhere — v1 `confirmed`/`packed` rows read as `processing`, and
an admin PATCH of `confirmed` is stored as `processing`; anything else is a
400. Every order carries `tracking_events` (courier-style scans in English and
Bengali, generated from status + `created_at`/`updated_at` until a real courier
API is wired in — replace `tracking_events()` in `app/main.py`), `updated_at`
and `reviewed`. Timestamps are stored naive UTC and sent as ISO `Z`; the
frontend formats Asia/Dhaka. Dashboard **Money Spent** is every non-cancelled
order (`delivered_spent` is also returned). A claimed coupon is spent only by
its signed-in owner at checkout and cannot be reused; expired coupons are
rejected by the quote too. Order problem reports are `order_report` rows in
Admin → Leads.

Upgrading an existing database: `create_all` adds the new tables and
`ensure_added_columns()` (`app/database.py`) adds `orders.updated_at` and
`coupons.description/expires_at`, on SQLite and PostgreSQL. The extra seeded
coupons only arrive with a clean `python -m app.seed` (startup never resurrects
a coupon an admin deleted).

Weight filter note: `GET /products?weights=500g` returns only products that have a
500g variant, and each item's `price` / `compare_at` / `in_stock` reflect that
variant, plus `matched_variant`.

## Before launch

Change the admin password and `JWT_SECRET`, set `DEBUG=false` (stops demo OTP codes
being returned), add real SMS/payment keys, replace demo phone/bKash numbers, and
move to Postgres if you expect real traffic. No Alembic migrations are included —
`app.seed` rebuilds the schema; add migrations before you have data you cannot lose.
