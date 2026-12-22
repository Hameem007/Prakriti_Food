"""Smoke tests against a running server:  python tests_smoke.py [base]
Creates a test order/lead/consultation — re-run `python -m app.seed` afterwards for a clean DB.
"""
import json, sys, urllib.request, urllib.error

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8002/api"
fails = []

def call(method, path, body=None, token=None):
    req = urllib.request.Request(BASE + path, method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Content-Type": "application/json",
                 **({"Authorization": f"Bearer {token}"} if token else {})})
    try:
        with urllib.request.urlopen(req) as r:
            return r.status, json.loads(r.read() or b"null")
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"null")

def check(name, cond, detail=""):
    print(("PASS " if cond else "FAIL ") + name, detail)
    if not cond:
        fails.append(name)

_, h = call("GET", "/health"); check("health 112", h["ok"] and h["products"] == 112, h)
_, cats = call("GET", "/categories")
counts = {c["slug"]: c["count"] for c in cats}
check("15 categories", len(cats) == 15, counts)
check("spec counts", (counts["popular"], counts["honey"], counts["functional-food"],
      counts["super-food"], counts["wellness"], counts["combo"], counts["dates"])
      == (39, 21, 12, 12, 8, 5, 3), counts)
_, home = call("GET", "/home")
check("home sections", [len(home[k]) for k in ("best_selling","super_food","honey",
      "wellness","new_arrivals","all_products")] == [6,12,6,8,6,20],
      {k: len(v) for k, v in home.items()})
_, listing = call("GET", "/products?per_page=25")
check("listing 25/p, 112", listing["total"] == 112 and len(listing["items"]) == 25
      and listing["pages"] == 5, (listing["total"], listing["pages"], listing["price_min"], listing["price_max"]))
check("price range 20..3950", listing["price_min"] == 20 and listing["price_max"] == 3950)
_, allp = call("GET", "/products?per_page=200")
combos = [p for p in allp["items"] if p["is_combo"]]
check("combos single SKU", len(combos) == 5 and all(len(p["variants"]) == 1 for p in combos))
check("some out of stock", sum(1 for p in allp["items"] if not p["in_stock"]) >= 5,
      sum(1 for p in allp["items"] if not p["in_stock"]))
check("Bengali-first titles", all(" | " in p["title"] and p["title"].split(" | ")[0] == p["title_bn"]
      for p in allp["items"]))

_, kh = call("GET", "/products/sundarban-khalisha-honey")
dv = [v for v in kh["variants"] if v["is_default"]][0]
check("default = largest 1kg", dv["weight"] == "1kg" and kh["price"] == dv["price"] == 1450,
      [(v["weight"], v["weight_bn"], v["price"]) for v in kh["variants"]])
check("PDP related/fbt/recently", len(kh["related"]) == 20 and len(kh["fbt"]) == 5 and kh["recently"])
_, w = call("GET", "/products?category=honey&weights=500g&per_page=50")
k500 = [p for p in w["items"] if p["slug"] == "sundarban-khalisha-honey"][0]
check("weight filter switches price", k500["matched_variant"]["weight"] == "500g"
      and k500["price"] == k500["matched_variant"]["price"] == 810 and k500["price"] != 1450,
      (k500["price"], [x["weight"] for x in w["weights"]]))
_, s = call("GET", "/search/suggest?q=honey")
check("suggest all honey matches", len(s["items"]) >= 20, len(s["items"]))

# --- exact fee example: Khalisha 1kg 1450 + Flax 1kg 550 = 2000, +50 shipping = 2050
flax = [p for p in allp["items"] if p["slug"] == "flax-seeds"][0]
items = [{"variant_id": dv["id"], "qty": 1},
         {"variant_id": [v for v in flax["variants"] if v["is_default"]][0]["id"], "qty": 1}]
_, q0 = call("POST", "/checkout/quote", {"items": items, "shipping_zone": None, "payment_method": None})
check("no shipping -> 0/0", (q0["subtotal"], q0["shipping"], q0["fee"], q0["total"]) == (2000, 0, 0, 2000), q0)
fees = {}
for method in ("cod", "bkash", "online"):
    _, q = call("POST", "/checkout/quote", {"items": items, "shipping_zone": "inside_dhaka_city",
                                            "payment_method": method})
    fees[method] = (q["fee"], q["fee_percent"], q["total"])
check("FEE EXAMPLE 2050 -> bkash31 online52", fees == {"cod": (0, 0.0, 2050),
      "bkash": (31, 1.5, 2081), "online": (52, 2.5, 2102)}, fees)
zones = {}
for z in ("inside_dhaka_city", "outside_dhaka_city", "outside_district"):
    _, q = call("POST", "/checkout/quote", {"items": items, "shipping_zone": z, "payment_method": "cod"})
    zones[z] = q["shipping"]
check("shipping 50/80/100", list(zones.values()) == [50, 80, 100], zones)
_, qc = call("POST", "/checkout/quote", {"items": items, "shipping_zone": "inside_dhaka_city",
             "payment_method": "bkash", "coupon": "WELCOME10"})
check("coupon 10% then fee", (qc["discount"], qc["fee"], qc["total"]) == (200, 28, 1878), qc)
_, qc2 = call("POST", "/checkout/quote", {"items": items, "shipping_zone": "inside_dhaka_city",
              "payment_method": "cod", "coupon": "PRAKRITI100"})
check("coupon 100 off", (qc2["discount"], qc2["total"]) == (100, 1950), qc2)

stock_before = dv["stock"]
code, order = call("POST", "/orders", {"name": "Test Buyer", "mobile": "01712345678",
    "address": "House 1, Dhaka", "shipping_zone": "inside_dhaka_city", "payment_method": "cod",
    "auto_reorder_months": 2, "items": items})
check("COD order 201 + subscription", code == 201 and order["total"] == 2050
      and order["subscription"]["months"] == 2 and order["subscription"]["status"] == "active",
      (order.get("order_number"), order.get("total"), order.get("subscription")))
_, kh2 = call("GET", "/products/sundarban-khalisha-honey")
check("stock decremented", [v for v in kh2["variants"] if v["id"] == dv["id"]][0]["stock"] == stock_before - 1)
bad, _ = call("POST", "/orders", {"name": "x", "mobile": "01712345678", "address": "y", "items": items})
check("order needs shipping+payment", bad == 400, bad)
_, tr = call("GET", f"/orders/track?order_number={order['order_number']}&phone=01712345678")
check("track 4-stage + events", tr["order_number"] == order["order_number"]
      and len(tr["timeline"]) == 4 and tr["tracking_events"]
      and tr["tracking_events"][0]["label_bn"], tr.get("timeline"))
nf, _ = call("GET", f"/orders/track?order_number={order['order_number']}&phone=01999999999")
check("track wrong phone 404", nf == 404)

_, otp = call("POST", "/auth/otp/request", {"phone": "+8801712345678"})
check("OTP 4-digit 5min demo", len(otp["demo_code"]) == 4 and otp["expires_in"] == 300, otp)
_, auth = call("POST", "/auth/otp/verify", {"phone": "01712345678", "code": otp["demo_code"]})
tok = auth["token"]
_, me_orders = call("GET", "/me/orders", token=tok)
_, me_subs = call("GET", "/me/subscriptions", token=tok)
check("me orders+subs", me_orders["total"] == 1 and len(me_orders["items"]) == 1
      and me_orders["counts"]["all"] == 1 and len(me_subs) == 1, me_orders.get("counts"))
_, paused = call("PATCH", f"/me/subscriptions/{me_subs[0]['id']}", {"status": "paused"}, token=tok)
check("pause subscription", paused["status"] == "paused")

_, conds = call("GET", "/hakim/conditions"); check("7 hakim conditions", len(conds) == 7)
c_code, cons = call("POST", "/hakim/consultations", {"name": "Test", "phone": "01712345678",
    "age": "34", "condition": "digestion", "problem": "gas", "preferred_time": "morning"})
check("consultation 201", c_code == 201, cons)
_, blog = call("GET", "/blog"); check("blog 15, 12/p", blog["total"] == 15 and len(blog["items"]) == 12)
l_code, _ = call("POST", "/leads", {"type": "complaint", "name": "T", "phone": "01712345678",
                                    "message": "late", "order_number": order["order_number"]})
check("lead 201", l_code == 201)

_, pub = call("GET", "/settings/public")
leaked = [k for k in pub if any(x in k for x in ("secret", "password", "api_key", "store_id", "smtp"))]
check("public settings no leak", not leaked and pub["fees"] == {"cod": 0.0, "bkash": 1.5, "online": 2.5},
      (leaked, pub["shipping_tiers"]))

_, adm = call("POST", "/admin/login", {"email": "admin@prakriti.demo", "password": "Admin1234!"})
atok = adm["token"]
_, stats = call("GET", "/admin/stats", token=atok)
check("admin stats", stats["products"] == 112 and stats["orders"] >= 1,
      {k: stats[k] for k in ("products","variants","orders","subscriptions","consultations","leads")})
call("PATCH", "/admin/settings", {"values": {"otp.api_key": "TESTSECRET123"}}, token=atok)
_, st = call("GET", "/admin/settings", token=atok)
key = [x for x in st["settings"] if x["key"] == "otp.api_key"][0]
_, pub2 = call("GET", "/settings/public")
check("secret masked + not public", key["value"] == "••••" and "TESTSECRET123" not in json.dumps(pub2)
      and "TESTSECRET123" not in json.dumps(st), (key, len(st["settings"]), st["groups"]))
call("PATCH", "/admin/settings", {"values": {"otp.api_key": "••••"}}, token=atok)
_, st2 = call("GET", "/admin/settings", token=atok)
check("masked patch keeps secret", [x for x in st2["settings"] if x["key"] == "otp.api_key"][0]["value"] == "••••")
call("PATCH", "/admin/settings", {"values": {"otp.api_key": ""}}, token=atok)
c_code, np = call("POST", "/admin/products", {"title_bn": "পরীক্ষা", "title_en": "Smoke Test Item",
    "category_slug": "others", "variants": [{"weight": "250g", "price": 100, "stock": 3},
                                             {"weight": "500g", "price": 180, "stock": 3}]}, token=atok)
_, np2 = call("PATCH", f"/admin/products/{np['id']}", {"title_en": "Smoke Test Item 2"}, token=atok)
d_code, _ = call("DELETE", f"/admin/products/{np['id']}", token=atok)
check("admin product CRUD", c_code == 201 and np["price"] == 180 and np2["title_en"].endswith("2") and d_code == 200)
for path in ("/admin/orders", "/admin/customers", "/admin/subscriptions", "/admin/consultations",
             "/admin/blog", "/admin/coupons", "/admin/leads", "/admin/categories", "/admin/products"):
    sc, data = call("GET", path, token=atok)
    check(f"GET {path}", sc == 200 and isinstance(data, list), len(data) if isinstance(data, list) else data)
no, _ = call("GET", "/admin/stats"); check("admin needs auth", no == 401)
cust, _ = call("GET", "/admin/stats", token=tok); check("customer is not admin", cust == 403)

# --- regressions (bug-fix pass) ---
np, _ = call("GET", f"/orders/track?order_number={order['order_number']}")
check("track needs phone", np == 400, np)
dup, _ = call("POST", "/admin/coupons", {"code": "welcome10", "value": 5}, token=atok)
check("duplicate coupon 400", dup == 400, dup)
blank, _ = call("POST", "/admin/coupons", {"code": " ", "value": 5}, token=atok)
check("blank coupon 400", blank == 400, blank)
over, _ = call("POST", "/admin/coupons", {"code": "OVER", "type": "percent", "value": 150}, token=atok)
check("percent > 100 rejected", over == 400, over)
_, kh3 = call("GET", "/products/sundarban-khalisha-honey")
_, edited = call("PATCH", f"/admin/products/{kh3['id']}",
                 {"category_slug": kh3["category"]["slug"], "price": 1499, "stock": 40}, token=atok)
check("admin price/stock edit applies", edited["price"] == 1499
      and [v for v in edited["variants"] if v["is_default"]][0]["stock"] == 40
      and set(edited["categories"]) == set(kh3["categories"]), (edited["price"], edited["categories"]))
call("PATCH", f"/admin/products/{kh3['id']}", {"price": dv["price"]}, token=atok)
b1, p1 = call("POST", "/admin/blog", {"title": "", "title_bn": "পরীক্ষা"}, token=atok)
b2, p2 = call("POST", "/admin/blog", {"title": "", "title_bn": "পরীক্ষা ২"}, token=atok)
check("blog without English title x2", b1 == b2 == 201 and p1["slug"] != p2["slug"], (b1, b2))
for p in (p1, p2):
    if isinstance(p, dict) and p.get("id"):
        call("DELETE", f"/admin/blog/{p['id']}", token=atok)
_, before = call("GET", "/products/sundarban-khalisha-honey")
s0 = [v for v in before["variants"] if v["id"] == dv["id"]][0]["stock"]
call("PATCH", f"/admin/orders/{order['id']}", {"status": "cancelled"}, token=atok)
_, after = call("GET", "/products/sundarban-khalisha-honey")
check("cancel restores stock", [v for v in after["variants"] if v["id"] == dv["id"]][0]["stock"] == s0 + 1)
call("PATCH", f"/admin/orders/{order['id']}", {"status": "pending"}, token=atok)
_, again = call("GET", "/products/sundarban-khalisha-honey")
check("un-cancel takes stock again", [v for v in again["variants"] if v["id"] == dv["id"]][0]["stock"] == s0)
_, otp3 = call("POST", "/auth/otp/request", {"phone": "01755555555"})
for _i in range(5):
    call("POST", "/auth/otp/verify", {"phone": "01755555555", "code": "x"})
burned, _ = call("POST", "/auth/otp/verify", {"phone": "01755555555", "code": otp3["demo_code"]})
check("OTP dies after 5 wrong guesses", burned == 401, burned)
again_code, _ = call("POST", "/auth/otp/request", {"phone": "01755555555"})
check("OTP resend cooldown", again_code == 429, again_code)

print("\n" + ("ALL PASS" if not fails else f"FAILURES: {fails}"))
sys.exit(1 if fails else 0)
