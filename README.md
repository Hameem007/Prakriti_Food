# Prakriti প্রকৃতি — natural food & wellness store

> **STACK: Next.js (TypeScript + Tailwind) frontend on port 3002 + Python FastAPI backend on port 8002.**
> SQLite by default, PostgreSQL via `DATABASE_URL`. This is real, deployable code — not a static prototype.

A Bengali-first Bangladeshi D2C store in the Naturo style, with an original brand, copy and
photography: 2-row deep-green header with a white pill search, cream ground with centred headings
and a mustard bar, 66/33 hero + Hakim banner with a Blog pill, horizontal home cards vs vertical
listing cards (no badges/stars), a mustard right-edge cart tab, a weight-variant modal on every
"Buy now", a red/green product-page order grid, and a large Bengali checkout modal with 3 delivery
tiers, transaction fees, frequently-bought-together and auto re-order.

**112 products · 306 true weight variants · 15 categories · 15 blog articles · 7 Hakim conditions ·
71 admin settings.**

## Run it

**Windows:** double-click **`start.bat`** (needs Python 3.11+ and Node 20+; it checks both, installs
on first run, seeds if the database is missing, waits, then opens the browser). **`stop.bat`** stops
both servers. *These scripts were adapted from the fixed Harvest Food scripts but have not been run
on Windows in this build — see BUILD_REPORT.md.*

**Mac / Linux / manual:**

```bash
# backend  -> http://localhost:8002  (docs at /docs)
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
cp .env.example .env
.venv/bin/python -m app.seed          # clean seed (drops and rebuilds!)
.venv/bin/uvicorn app.main:app --port 8002 --reload

# frontend -> http://localhost:3002
cd ../frontend
npm install
npm run dev                            # or: npm run build && npm start
```

- Store: http://localhost:3002 · Admin: http://localhost:3002/admin · API docs: http://localhost:8002/docs
- **Demo admin: `admin@prakriti.demo` / `Admin1234!`** — change it before launch.
- Customers sign in with a phone OTP only. While `DEBUG=true` the 4-digit demo code is returned by
  the API / shown in the flow; set `DEBUG=false` in `backend/.env` before launch.
- Coupons: `WELCOME10` (10% off), `PRAKRITI100` (৳100 off, subtotal ≥ ৳1,000).
- API contract: `CONTRACT.md`. Backend smoke tests: `backend/tests_smoke.py` (server running; re-seed after).

## How checkout money works

Nothing is preselected. The customer must pick a delivery area first, and only then do payment
methods appear:

| Delivery area | Default charge |
|---|---|
| ঢাকা সিটির ভিতরে — Inside Dhaka City | ৳50 |
| ঢাকা সিটির বাইরে — Outside Dhaka City | ৳80 |
| ঢাকা জেলার বাইরে — Outside District | ৳100 |

Transaction fee = `ceil((subtotal − discount + shipping) × %)` — **COD 0%, bKash 1.5%, online
banking 2.5%**. Worked example (verified live): subtotal ৳2,000 + ৳50 delivery = ৳2,050 →
bKash fee **৳31** (ceil 30.75), online fee **৳52** (ceil 51.25). No area selected → shipping ৳0,
fee ৳0. There is no free-shipping tier and no district dropdown, by design. Auto re-order
(প্রতি ১/২/৩ মাসে) creates a subscription the customer can pause in My Account and you can see in
Admin → Subscriptions; it does not charge anyone automatically — you call first.

## Settings you fill in later — Admin → Settings, field by field

Everything below is a form field in the admin; no code edit is needed to store the values. Secrets
come back masked as `••••` and are never sent to the storefront (`/settings/public` is an allow-list).
**Honest status:** demo OTP, cash on delivery and manual bKash (Send Money + TrxID) work today.
Real SMS, the bKash Tokenized API and SSLCommerz/Stripe are *settings-ready stubs* in
`backend/app/providers.py` — each has one clearly marked TODO HTTP call to implement once you have
merchant keys. Filling the keys alone does not make a gateway live.

**Store** — name, Bengali name, tagline, phone, WhatsApp number, email, address, hours, currency
symbol, default variant (`largest` — the biggest weight is preselected, Naturo-style), products per
page (25), easy-return days (7).
*Note:* the storefront header/footer phone, WhatsApp and email are currently constants in
`frontend/src/lib/api.ts` and `frontend/src/components/shell.tsx`; checkout shipping/fees/bKash
number do read the settings live. Change the display numbers in those two files until they are wired.

**Shipping** — `shipping.inside_dhaka_city` / `outside_dhaka_city` / `outside_district` (৳ amounts),
the three Bengali labels, and a delivery note. Checkout reflects these immediately.

**OTP / SMS** — `otp.provider` (`demo|twilio|bulksmsbd|ssl_wireless`), `otp.api_key` (secret),
`otp.api_secret` (secret), `otp.sender_id`, `otp.template` (must contain `{code}`), `otp.length` (4),
`otp.expiry_minutes` (5), `otp.country_code` (+88).

**Cash on delivery** — enabled, fee % (0), note.

**bKash** — enabled, mode (`manual|api`), manual number (shown in checkout), account type
(Personal/Merchant), fee % (1.5), and for the API: app key, app secret, username, password (all
secret) and base URL.

**Online payment** — enabled, provider (`sslcommerz|stripe`), fee % (2.5), SSLCommerz store ID,
store password (secret), sandbox on/off; Stripe publishable + secret keys. Until the gateway call is
implemented, online orders are saved as `pending` and the checkout tells the customer a payment link
will be sent.

**Subscription** — enabled, months offered (`1,2,3`), Bengali note, remind-days-before.
**Hakim** — enabled, name, Bengali title, hours, phone, disclaimer.
**SMTP** — host, port, username, password (secret), from email/name (no mail is sent yet).
**Social / chat** — Facebook, Messenger, WhatsApp URL, YouTube, Instagram, chat enabled, Bengali tooltip.

## Images — replacing them with your own

57 original generated photos live in `frontend/public/images/` (`hero/`, `banners/`, `products/`,
`story/`, `store/`, `blog/`; see `images/manifest.json`). No Naturo (or any reference site) photo,
logo or banner is used; labels are blank/leaf-only and Bengali text is HTML over the photo, so you
can swap files one-for-one at the same path and size and nothing else changes. Product photos are
assigned per product in `backend/app/catalog.py` (38 photos shared across 112 products) and can also
be changed per product in Admin → Products (image path). Before launch, replace at least the hero,
Hakim and best-seller photos with real photography.

## Before launch checklist

1. Change the admin password, set a real `JWT_SECRET`, `DEBUG=false`, real phone/WhatsApp/bKash numbers.
2. Implement the SMS + gateway calls in `backend/app/providers.py` with your merchant keys, or stay
   on COD + manual bKash.
3. Verify every marketing claim in the copy (lab testing, returns, delivery times, Hakim credentials
   and consultation numbers, prices/compare-at prices) — they are plausible demo copy, not your facts.
4. Real product photos, real catalogue/prices/stock, privacy/terms reviewed for your business.
5. Move to PostgreSQL (`DATABASE_URL`) for real traffic; add Alembic migrations before you have data
   you cannot lose (`app.seed` rebuilds the schema and wipes orders).
6. Put it behind HTTPS, set `CORS_ORIGINS` and `NEXT_PUBLIC_API_URL` to your domains.

## Account v2 (20 Dec 2026)

Full customer account, modelled on a real signed-in reference account (structure only, original
brand/data): `/my-account` dashboard (mint welcome, 9 stat tiles incl. Money Spent + Cart Items,
recent active orders), `/my-orders` (search, status pills with counts, order cards, 680px detail
modal, review/report modals), `/tracking` (4-stage stepper + parcel timeline), `/my-reorders`
(auto-reorder subscriptions: change date, pause/resume), `/my-coupons` (Available/Claimed/Used/
Expired, claim + checkout auto-apply of the best claimed coupon), `/my-hakim-consultation`,
`/my-reviews`, `/my-profile` (verified profile, saved addresses with default, add/edit dialogs).
Statuses: `pending | on_hold | processing | shipped | delivered | cancelled` (legacy `confirmed`
maps to `processing`; set them in Admin → Orders). Times are stored UTC and shown in Asia/Dhaka.
Seeded coupons: WELCOME10, PRAKRITI100, HONEY50, FRESH15, COMBO200 (+ HARVEST20 expired demo) —
edit them in Admin. No demo customer is seeded; log in with any BD number (demo OTP code is shown
only while `DEBUG=true` — set `DEBUG=false` and a real SMS provider before launch).
API: `ACCOUNT_CONTRACT.md`; tests: `backend/tests_account.py` (85 checks, needs a clean DB).
