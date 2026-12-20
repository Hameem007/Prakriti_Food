# Prakriti প্রকৃতি — build report (19 Dec 2026)

**Stack: Next.js 15 (TypeScript + Tailwind) frontend, port 3002 + Python FastAPI backend, port 8002.**
SQLite default, PostgreSQL via `DATABASE_URL`. Real code, not a prototype. Naturo-style structure and
look; original brand (Prakriti), copy and photography — no reference-site photos, logo, banners,
prices or text.

## Parts built

1. **Foundation + photos** — contract (`CONTRACT.md`), design tokens (deep green #0B3D2E, bright
   #3FA34D, mustard #F2A900, cream #FBF7EC, mint, red order, WhatsApp green), Poppins + Hind Siliguri,
   57 original photos (reused Harvest originals + newly generated saffron, herbs, mango, Hakim,
   shilajit, ashwagandha, black seed, protein, wellness, promos, hero-5).
2. **Shell** — sticky 2-row green header (leaf roundel + PRAKRITI প্রকৃতি + tagline, white pill search
   with all-matches autocomplete and yellow highlight, Order Track / Sign In / Cart badge / More),
   scrollable 15-category nav with arrows, fade and mustard active underline (the reference overflow
   bug fixed), 5-column green footer, mustard right-edge cart tab, green speed-dial.
3. **Home** — 66/33 hero (5 campaign slides) + Hakim banner + overlapping Blog pill, trust strip,
   Best Selling 6 horizontal, 2 promotions, Super Food 12, Honey 6 + View All, Wellness 8, 1 Hakim
   promotion, New Arrival 6, All Products chips + 20 vertical with load-more, Why 3, Hakim panel,
   contact band. Centred headings, mustard bar, no badges/stars/hearts anywhere.
4. **Catalog / search** — breadcrumb, centred H1, sidebar (Bengali weight pills that switch the
   variant price, price sliders, availability), sort (recommended/price/newest/name), 25 per page,
   search results + empty state.
5. **PDP + variant modal** — white mega-card, vertical thumbs, Bengali-first title, strike compare-at,
   weight chips with the **largest variant default**, qty boxes, 2×2 Add / red Order Now / green
   WhatsApp / Call, bilingual details, related + recently viewed. Every card "Buy now" opens the cream
   variant modal (radio rows, no qty, even for single-variant combos).
6. **Cart / checkout / subscription** — cream drawer with "You'll also love"; large Bengali checkout
   modal, **no delivery area preselected**, payment appears only after shipping, 50/80/100 tiers,
   ceil fees (bKash 1.5%, online 2.5%), expandable coupon, 5 frequently-bought-together checkboxes
   (tick opens the nested variant modal), auto re-order 1/2/3 months, pre-checked terms, total in the
   confirm button.
7. **OTP / account / Hakim / tracking** — phone-only 4-digit OTP (5 min), orders + subscriptions in
   My Account, 7 Hakim condition cards with consultation form, order tracking, complaint/returns.
8. **Admin / settings / blog / static / SEO / QA** — dashboard, products, orders, customers,
   subscriptions, consultations, blog, coupons, leads, 71 grouped settings with masked secrets;
   15-article blog, about/contact/FAQ/policies/how-to-order, branded 404, sitemap/robots;
   `start.bat`/`stop.bat`, README, clean zip.

Backend: 112 products, 306 variants, 15 categories (Popular 39, Honey 21, Functional 12, Super 12,
Wellness 8, Combo 5, Dates 3…), Bengali-first titles, prices ৳20–3,950, some out of stock.

## Integration QA evidence (19 Dec 2026, production build, backend 8002 + frontend 3002)

- **Routes (curl):** 200 for `/ /shop /category/honey /search?search=honey
  /product/sundarban-khalisha-honey /blog /hakim-consultation /my-account /tracking /faq /admin
  /admin/settings /cart /about-us /contact-us /how-to-order /complaint /product-returns
  /privacy-policy /cookie-policy /terms-and-conditions /return-and-refund-policy /sitemap.xml
  /robots.txt`; **404** for an unknown page and an unknown product.
- **E2E API: 29/29 checks passed.** Health (112), PDP largest-default + 5 FBT + 20 related, quotes
  (COD ৳1,500; bKash fee ৳23; online fee ৳38; no area → shipping 0/fee 0), the reference example
  reproduced with real variants (**subtotal ৳2,000 + ৳50 = ৳2,050 → bKash ৳31, online ৳52**), OTP
  request/verify, COD order 201 with a 2-month subscription, tracking by order number + phone (wrong
  phone rejected), bKash + WELCOME10 order (discount ৳145, fee ৳22, total ৳1,427), My Account
  orders/subscriptions, Hakim consultation 201, admin login/stats, a secret written then read back
  masked (`••••`) and absent from `/settings/public`, coupon create/delete, order status patch,
  blog/Hakim/suggest/weight-filter/sort/home/categories. Database reseeded clean afterwards.
- **Browser QA (headless Chromium via Playwright, 1440×900 + 390×844, real clicks):** home top + full
  + 6 scrolls, collection, shop, PDP + below, variant modal (Buy now click), cart drawer (real
  Add-to-cart), checkout before and after selecting a delivery area, blog, Hakim, My Account, admin
  login/dashboard/settings, mobile home/scroll/product. Home 8,618px at 1440, 68 images, **0 broken
  images, 0 demo/placeholder/undefined/NaN text, no horizontal overflow desktop or mobile** after
  fixes. All 10 admin sections and 9 extra storefront pages rendered with no page errors. The only
  console error in the QA environment was the Google Fonts request failing through its proxy, so
  screenshots show fallback Bengali (Noto) rather than Hind Siliguri; on a normal connection the
  webfonts load.
- **Screenshots:** `qa-screenshots/after/` (and `before/` for the first pass) — not included in the zip.

## Fixes found by looking (first pass → fixed → re-screenshotted)

1. **Admin dashboard crashed** ("Application error"): the list helper treated `stats.products = 112`
   as a list and called `.filter` on a number. Guarded with `Array.isArray`; backend also now returns
   `pending_orders`, which the dashboard card needed.
2. **Checkout FBT included the item already in the cart, pre-ticked.** Now uses the real
   `/products/{slug}` FBT for the first cart product, cart excluded.
3. **Checkout ignored Admin settings** (hardcoded 50/80/100, 1.5/2.5%, bKash number). It now reads
   `/settings/public` (tiers, Bengali labels, fees, enabled methods, bKash number), constants only as
   an offline fallback.
4. **Mismatched photos:** the mango-orchard promo said "খাঁটি তেল / তেল কিনুন" (mustard oil); hero
   slide 4 (spices) sold chia/moringa; blog cards cycled 4 crops so Oil showed rice hands, Chia showed
   honey jars and Ghee a beekeeper; every PDP gallery had a duplicate thumbnail plus a story photo by
   rotation (a rice field on the honey PDP). All remapped to category-correct photos.
5. **Mobile 30px horizontal overflow** — header icons pushed "More" off-screen. Bengali wordmark hides
   under 430px, tighter gaps, smaller cart tab; footer payment strip padded clear of the chat button;
   admin settings groups ordered store → shipping → OTP → COD → bKash → online…; image manifest note
   corrected to state the actual QA scope.

## Honest gaps

- **Not live integrations:** real SMS OTP, bKash Tokenized API, SSLCommerz/Stripe and SMTP are
  settings-ready stubs with one marked TODO call each in `backend/app/providers.py`. Working today:
  demo OTP (DEBUG only), COD, manual bKash TrxID. Online orders save as `pending`.
- **`start.bat` / `stop.bat` were not tested on Windows.** They are the fixed Harvest scripts adapted
  to ports 3002/8002, `prakriti.db` and `.env.local.example` (error code captured before `popd`,
  Python 3.11+ / Node 20+ checks, install/seed markers, seed only if the DB is missing, wait + open
  browser), but this build ran on Linux.
- Header/footer phone, WhatsApp, email and address are still frontend constants, not yet read from
  Admin settings (checkout money fields are). Demo numbers throughout.
- 38 product photos shared across 112 products, so siblings repeat a pack shot and PDP galleries are
  category photos, not that exact SKU; hero text is HTML over photography, not baked banner art, and
  the 5 slides are original campaigns. Images were spot-checked in rendered screenshots, not each
  file at full resolution.
- Copy claims (lab-tested batches, double refund, 24–48h delivery, Hakim experience/consultation
  counts, compare-at prices, blog bodies) are plausible demo content the owner must verify or replace.
  Product "video" links have no real videos; recently-viewed is catalogue-based.
- Admin product editing is a compact form (titles/category/image/price/stock), not a full variant
  editor; no image upload, no Alembic migrations, no email/SMS notifications, no analytics.
- Px/colour values are estimated from the audit, not measured from Naturo's CSS. Small deliberate
  differences: hero slide indicators are visible, nav has arrows/fade, branded 404, save-amount pill
  on the PDP.
- Frontend fetches client-side (with Bengali connection states), so SEO for product pages is limited
  until server rendering of catalogue data is added.

## Account v2 — integration QA (20 Dec 2026)

Backend + frontend run together in production mode (`next build` + `next start` 3002, uvicorn 8002)
with a rich demo customer created through the real API: OTP login, profile, 2 addresses (default),
8 orders covering pending×2/on_hold/processing/shipped/delivered×2/cancelled, active monthly
subscription, coupons claimed + PRAKRITI100 used at checkout, 2 delivered reviews, 2 Hakim
bookings, 1 order report. Verified: `tests_account.py` **85/85 pass** on a clean DB; build passes
(30 routes); all account routes 200; UI smoke — coupon claim (Available→Claimed), order search
narrows to 1, detail-modal Reorder puts both items in the cart, subscription Active; no localhost
4xx/5xx in the browser. 20 screenshots in `qa-screenshots/account-v2/` (dashboard, orders, detail
+ review modals, tracking, reorder, coupons claimed, Hakim, reviews, profile, add-address dialog,
mobile dashboard/orders/profile/tracking) — looked at, not just captured.

Bugs found and fixed in QA: (1) **mobile account pages overflowed to 1040px** — the shell grid had
no `minmax(0,1fr)` base column so the nowrap nav stretched everything; now 393px at a 390 viewport
(the residual 3px is the pre-existing site header, also on /tracking). (2) Orders status pills
clipped "Cancelled" off-screen in a hidden-scrollbar row — now wrap, and tightened to fit one row
on desktop. (3) Mobile stat tiles were one huge column — now 2-column. (4) Review "update" modal
opened blank with 5 stars — now prefills the existing rating/title/body. (5) Admin order-status
dropdown still offered legacy `confirmed` and lacked `on_hold` — now the six v2 statuses.
Floating cart is hidden on account/tracking (checked with items in cart); no cream strip; Dhaka
times render correctly; OTP demo-code chip only appears when the backend returns `demo_code`,
which only happens with `DEBUG=true`.

Honest gaps: tracking events are generated from order status, not a real courier feed (no rider
name/number); subscription "next delivery" does not auto-create an order — the shop calls to
confirm, as the copy says; checkout coupon auto-apply was verified at API level + claim in UI, not
a full UI checkout; review photos not supported; Hakim bookings are matched by phone; dates in
screenshots are all "today" because the demo data was created in one run. DB was reset clean after
QA (no demo customer in the zip). `.bat` files still not tested on Windows.
