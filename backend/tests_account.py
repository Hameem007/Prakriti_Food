"""Account v2 tests against a running server on a CLEAN seeded DB.

    python -m app.seed && uvicorn app.main:app --port 8002
    python tests_account.py [base]

Creates two demo customers, orders in every status, a coupon wallet, reviews,
addresses, a hakim consultation and a subscription — so re-run
`python -m app.seed` afterwards for a clean DB. Shapes: ../ACCOUNT_CONTRACT.md
"""
import json, sys, urllib.error, urllib.request

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8002/api"
fails, total_checks = [], 0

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
    global total_checks
    total_checks += 1
    print(("PASS " if cond else "FAIL ") + name, detail)
    if not cond:
        fails.append(name)

def sign_in(phone):
    _, otp = call("POST", "/auth/otp/request", {"phone": phone})
    _, auth = call("POST", "/auth/otp/verify", {"phone": phone, "code": otp["demo_code"]})
    return auth["token"], auth["user"]

_, h = call("GET", "/health"); check("health", h["ok"] and h["products"] == 112, h)
tok, user = sign_in("01812345678")
tok_b, _ = sign_in("01912345678")
_, adm = call("POST", "/admin/login",
              {"email": "admin@prakriti.demo", "password": "Admin1234!"})
atok = adm["token"]

# --- profile: phone locked, member_since, ISO Z ---
code, me = call("PATCH", "/me", {"name": "Demo Customer", "email": "demo@example.com",
                                 "address": "House 1, Dhaka", "phone": "01700000000",
                                 "mobile": "01700000000", "role": "admin"}, tok)
check("profile phone locked", code == 200 and me["phone"] == "01812345678"
      and me["role"] == "customer" and me["name"] == "Demo Customer", me)
check("member_since ISO Z", me["member_since"] == me["created_at"]
      and me["member_since"].endswith("Z"), me["member_since"])
code, _ = call("PATCH", "/me", {"email": "demo@example.com"}, tok_b)
check("email taken 400", code == 400, code)
for path in ("/me/stats", "/me/coupons", "/me/orders", "/me/addresses", "/me/hakim"):
    code, _ = call("GET", path)
    check(f"unauth {path} 401", code == 401, code)

# --- orders in every status (+ a legacy confirmed) ---
_, listing = call("GET", "/products?per_page=200")
def pick(pred, skip=()):
    for p in listing["items"]:
        if p["slug"] in skip:
            continue
        for v in p["variants"]:
            if pred(p, v):
                return p, v
    raise SystemExit("no suitable variant")
main_p, main_v = pick(lambda p, v: v["stock"] >= 25 and 200 <= v["price"] <= 900)
other_p, other_v = pick(lambda p, v: v["stock"] >= 5, skip=(main_p["slug"],))
big_p, big_v = pick(lambda p, v: v["stock"] >= 5 and v["price"] >= 1000,
                    skip=(main_p["slug"], other_p["slug"]))
solo_p, solo_v = pick(lambda p, v: v["stock"] >= 3,
                      skip=(main_p["slug"], other_p["slug"], big_p["slug"]))
print("variants:", main_p["slug"], main_v["weight"], main_v["price"], "|",
      other_p["slug"], "| big", big_p["slug"], big_v["price"], "| solo", solo_p["slug"])

def order(variant, token=tok, phone="01812345678", **extra):
    body = {"name": "Demo Customer", "mobile": phone, "address": "House 1, Mirpur, Dhaka",
            "shipping_zone": "inside_dhaka_city", "payment_method": "cod",
            "items": [{"variant_id": variant["id"], "qty": 1}], **extra}
    return call("POST", "/orders", body, token)

orders = []
code, o = order(main_v, auto_reorder_months=2, note="Call before delivery")
check("order+subscription 201", code == 201 and o["subscription"]["interval_months"] == 2
      and o["subscription"]["next_date"] and o["status"] == "pending"
      and o["reviewed"] is False and o["updated_at"].endswith("Z"), o.get("subscription"))
orders.append(o)
for _ in range(6):
    orders.append(order(main_v)[1])
orders.append(order(other_v)[1])          # 8th: a different product, for search
wanted = ["delivered", "pending", "on_hold", "processing", "shipped",
          "cancelled", "confirmed", "pending"]
patched = []
for o, status in zip(orders, wanted):
    code, out = call("PATCH", f"/admin/orders/{o['id']}", {"status": status}, atok)
    patched.append(out)
    check(f"admin status {status}", code == 200 and out["status"] ==
          ("processing" if status == "confirmed" else status), out["status"])
code, bad = call("PATCH", f"/admin/orders/{orders[0]['id']}", {"status": "lost"}, atok)
check("admin unknown status 400", code == 400, bad)
delivered, pending, on_hold = orders[0], orders[1], orders[2]
shipped, cancelled = orders[4], orders[5]

# --- stats ---
_, st = call("GET", "/me/stats", token=tok)
expect = {"total_orders": 8, "pending": 2, "on_hold": 1, "processing": 2,
          "shipped": 1, "delivered": 1, "cancelled": 1}
check("stats counts", all(st[k] == v for k, v in expect.items()),
      {k: st[k] for k in expect})
check("money_spent = non-cancelled", st["money_spent"] ==
      sum(o["total"] for i, o in enumerate(orders) if i != 5)
      and st["delivered_spent"] == delivered["total"],
      (st["money_spent"], st["delivered_spent"]))
check("active_orders recent 5 of 6", len(st["active_orders"]) == 5
      and st["active_orders"][0]["order_number"] == orders[7]["order_number"]
      and all(o["status"] in ("pending", "on_hold", "processing", "shipped")
              for o in st["active_orders"]),
      [o["status"] for o in st["active_orders"]])
_, astats = call("GET", "/admin/stats", token=atok)
check("admin orders_by_status six canonical", astats["orders_by_status"] ==
      {"pending": 2, "on_hold": 1, "processing": 2, "shipped": 1,
       "delivered": 1, "cancelled": 1}, astats["orders_by_status"])

# --- orders list: shape, filter, search, counts, pagination ---
_, page = call("GET", "/me/orders", token=tok)
check("orders shape+counts", page["total"] == 8 and len(page["items"]) == 8
      and page["counts"] == {"all": 8, "pending": 2, "on_hold": 1, "processing": 2,
                             "shipped": 1, "delivered": 1, "cancelled": 1},
      page["counts"])
o0 = page["items"][0]
check("order obj fields", all(k in o0 for k in
      ("id", "order_number", "status", "total", "subtotal", "shipping", "discount",
       "fee", "payment_method", "shipping_zone", "name", "mobile", "address", "email",
       "note", "coupon", "items", "created_at", "updated_at", "tracking_events",
       "reviewed"))
      and all(k in o0["items"][0] for k in ("variant_id", "product_slug", "title",
                                            "weight", "price", "qty", "line_total", "image")),
      sorted(o0))
_, f = call("GET", "/me/orders?status=processing", token=tok)
check("filter processing (incl. legacy)", f["total"] == 2 and f["counts"]["all"] == 8
      and all(o["status"] == "processing" for o in f["items"]))
_, f2 = call("GET", "/me/orders?status=confirmed", token=tok)
check("filter confirmed alias", f2["total"] == 2)
code, _ = call("GET", "/me/orders?status=lost", token=tok)
check("filter unknown 400", code == 400)
_, s1 = call("GET", f"/me/orders?search=%23{delivered['order_number']}", token=tok)
check("search #order id", s1["total"] == 1 and s1["counts"]["all"] == 1
      and s1["counts"]["delivered"] == 1, s1["counts"])
_, s2 = call("GET", f"/me/orders?search={other_p['slug']}", token=tok)
check("search product", s2["total"] == 1
      and s2["items"][0]["order_number"] == orders[7]["order_number"])
_, s3 = call("GET", "/me/orders?search=PRK000000nope", token=tok)
check("search no match", s3["total"] == 0 and s3["items"] == [] and s3["counts"]["all"] == 0)
_, p2 = call("GET", "/me/orders?per_page=3&page=2", token=tok)
check("pagination", p2["total"] == 8 and p2["pages"] == 3 and len(p2["items"]) == 3
      and p2["items"][0]["order_number"] == orders[4]["order_number"],
      [o["order_number"] for o in p2["items"]])
_, detail = call("GET", f"/me/orders/{delivered['order_number'].lower()}", token=tok)
check("order detail", detail["order_number"] == delivered["order_number"]
      and detail["note"] == "Call before delivery" and detail["status"] == "delivered")
code, _ = call("GET", f"/me/orders/{delivered['order_number']}", token=tok_b)
check("other customer order 404", code == 404)
_, empty = call("GET", "/me/orders", token=tok_b)
check("new customer empty orders", empty["total"] == 0 and empty["counts"]["all"] == 0)

# --- tracking events ---
ev = detail["tracking_events"]
check("delivered courier events", [e["status"] for e in ev] ==
      ["pending", "processing", "processing", "shipped", "shipped", "delivered"]
      and all(e["label"] and e["label_bn"] and e["description"] and e["at"].endswith("Z")
              for e in ev)
      and [e["at"] for e in ev] == sorted(e["at"] for e in ev)
      and ev[0]["at"] == detail["created_at"],
      [(e["label"], e["label_bn"]) for e in ev])
for o, last, count in ((pending, "pending", 1), (on_hold, "on_hold", 2),
                       (shipped, "shipped", 5), (cancelled, "cancelled", 2)):
    _, d = call("GET", f"/me/orders/{o['order_number']}", token=tok)
    check(f"events {last}", len(d["tracking_events"]) == count
          and d["tracking_events"][-1]["status"] == last,
          [e["label"] for e in d["tracking_events"]])
_, tr = call("GET", f"/orders/track?order_number={delivered['order_number']}&phone=01812345678")
check("public tracking events+stepper", len(tr["tracking_events"]) == 6
      and [t["label"] for t in tr["timeline"]] ==
      ["Ordered", "Processing", "Under Delivery", "Delivered"]
      and all(t["done"] for t in tr["timeline"]), tr["timeline"])

# --- reorder ---
code, re_order = call("POST", f"/me/orders/{delivered['order_number']}/reorder", None, tok)  # no body
check("reorder cart lines", code == 200 and len(re_order["items"]) == 1
      and re_order["unavailable"] == []
      and re_order["items"][0]["variant_id"] == main_v["id"]
      and re_order["items"][0]["price"] == main_v["price"]
      and re_order["items"][0]["product_slug"] == main_p["slug"]
      and re_order["items"][0]["image"], re_order)
_, b_order = order(solo_v, token=tok_b, phone="01912345678")
call("PATCH", f"/admin/products/{solo_p['id']}", {"active": False}, atok)
_, gone = call("POST", f"/me/orders/{b_order['order_number']}/reorder", {}, tok_b)
check("reorder unavailable", gone["items"] == [] and len(gone["unavailable"]) == 1
      and gone["unavailable"][0]["reason"], gone["unavailable"])
call("PATCH", f"/admin/products/{solo_p['id']}", {"active": True}, atok)

# --- reviews ---
code, err = call("POST", "/me/reviews", {"order_number": pending["order_number"],
                                         "rating": 5, "body": "early"}, tok)
check("review pending 400", code == 400, err)
code, rv = call("POST", "/me/reviews",
                {"order_number": delivered["order_number"], "rating": 5,
                 "title": "খুব ভালো", "body": "Fresh and well packed."}, tok)
check("review delivered 201", code == 201 and rv["rating"] == 5
      and rv["product_slug"] == main_p["slug"] and rv["title_product"]
      and rv["image"] and rv["created_at"].endswith("Z"), rv)
code, rv2 = call("POST", "/me/reviews",
                 {"order_number": delivered["order_number"], "rating": 4,
                  "product_slug": main_p["slug"], "title": "ভালো",
                  "body": "Good, delivery took a day extra."}, tok)
_, reviews = call("GET", "/me/reviews", token=tok)
check("review upsert same row", code == 201 and rv2["id"] == rv["id"]
      and len(reviews) == 1 and reviews[0]["rating"] == 4, reviews)
for name, body, token, want in (
        ("rating 9", {"order_number": delivered["order_number"], "rating": 9}, tok, 400),
        ("product not in order", {"order_number": delivered["order_number"], "rating": 5,
                                  "product_slug": other_p["slug"]}, tok, 400),
        ("other customer", {"order_number": delivered["order_number"], "rating": 5}, tok_b, 404)):
    code, _ = call("POST", "/me/reviews", body, token)
    check(f"review {name} {want}", code == want, code)
_, d = call("GET", f"/me/orders/{delivered['order_number']}", token=tok)
_, pd = call("GET", f"/me/orders/{pending['order_number']}", token=tok)
check("reviewed flag", d["reviewed"] is True and pd["reviewed"] is False)

# --- report a problem ---
code, ticket = call("POST", f"/me/orders/{shipped['order_number']}/report",
                    {"subject": "Parcel is late", "message": "No call from the rider yet."}, tok)
check("report ticket 201", code == 201 and ticket["type"] == "order_report"
      and ticket["status"] == "new" and ticket["order_number"] == shipped["order_number"],
      ticket)
code, _ = call("POST", f"/me/orders/{shipped['order_number']}/report", {}, tok)
check("empty report 400", code == 400)
_, leads = call("GET", "/admin/leads", token=atok)
check("ticket in admin leads", any(l["type"] == "order_report"
      and l["order_number"] == shipped["order_number"] for l in leads))

# --- coupon wallet ---
_, w = call("GET", "/me/coupons", token=tok)
check("wallet seed", {c["code"] for c in w["available"]} ==
      {"WELCOME10", "PRAKRITI100", "HONEY50", "FRESH15", "COMBO200"}
      and [c["code"] for c in w["expired"]] == ["HARVEST20"]
      and w["claimed"] == [] and w["used"] == []
      and all(c["description"] and c["expires_at"] for c in w["available"]),
      {k: [c["code"] for c in v] for k, v in w.items()})
_, auto = call("GET", "/me/coupons/auto", token=tok)
check("auto nothing claimed", auto["code"] is None, auto)
for c in ("HONEY50", "PRAKRITI100"):
    code, claimed = call("POST", f"/me/coupons/{c}/claim", {}, tok)
    check(f"claim {c}", code == 200 and claimed["status"] == "claimed"
          and claimed["claimed_at"], claimed)
for subtotal, want in ((400, None), (600, "HONEY50"), (1500, "PRAKRITI100")):
    _, auto = call("GET", f"/me/coupons/auto?subtotal={subtotal}", token=tok)
    check(f"auto subtotal {subtotal}", auto["code"] == want, auto)
_, auto = call("GET", "/me/coupons/auto", token=tok)
check("auto bare = lowest minimum", auto["code"] == "HONEY50", auto["code"])
call("POST", "/me/coupons/welcome10/claim", {}, tok)
code, again = call("POST", "/me/coupons/WELCOME10/claim", {}, tok)
_, auto = call("GET", "/me/coupons/auto", token=tok)
check("claim twice idempotent + bare auto", code == 200 and again["status"] == "claimed"
      and auto["code"] == "WELCOME10", auto["code"])
code, _ = call("POST", "/me/coupons/HARVEST20/claim", {}, tok)
check("claim expired 400", code == 400)
code, _ = call("POST", "/me/coupons/NOPE99/claim", {}, tok)
check("claim unknown 404", code == 404)
_, q = call("POST", "/checkout/quote",
            {"items": [{"variant_id": big_v["id"], "qty": 2}],
             "shipping_zone": "inside_dhaka_city", "payment_method": "cod",
             "coupon": "HARVEST20"})
check("expired coupon rejected in quote", q["discount"] == 0
      and "expired" in (q["coupon_error"] or ""), q["coupon_error"])
code, used_order = order(big_v, coupon="PRAKRITI100")
check("claimed coupon at checkout", code == 201 and used_order["discount"] == 100
      and used_order["coupon"] == "PRAKRITI100",
      (used_order.get("subtotal"), used_order.get("discount"), used_order.get("total")))
_, w = call("GET", "/me/coupons", token=tok)
check("coupon moved to used", [c["code"] for c in w["used"]] == ["PRAKRITI100"]
      and w["used"][0]["used_at"] and w["used"][0]["order_number"] == used_order["order_number"]
      and "PRAKRITI100" not in [c["code"] for c in w["claimed"]],
      {k: [c["code"] for c in v] for k, v in w.items()})
code, err = order(big_v, coupon="PRAKRITI100")
check("used coupon reuse 400", code == 400, err)
code, guest = order(big_v, token=None, coupon="HONEY50")   # guest, same phone typed
_, w = call("GET", "/me/coupons", token=tok)
check("guest checkout cannot burn a claimed coupon", code == 201
      and "HONEY50" in [c["code"] for c in w["claimed"]],
      (code, [c["code"] for c in w["claimed"]]))

code, nc = call("POST", "/admin/coupons",
                {"code": "test77", "type": "fixed", "value": 77, "min_subtotal": 700,
                 "description": "Test coupon", "expires_at": "2027-05-01"}, atok)
check("admin coupon expiry+description", code == 201 and nc["code"] == "TEST77"
      and nc["expires_at"].startswith("2027-05-01") and nc["expired"] is False, nc)
_, nc2 = call("PATCH", f"/admin/coupons/{nc['id']}", {"expires_at": None}, atok)
check("admin coupon clear expiry", nc2["expires_at"] is None)
call("DELETE", f"/admin/coupons/{nc['id']}", token=atok)

# --- addresses ---
code, home = call("POST", "/me/addresses",
                  {"label": "Home", "name": "Demo Customer", "phone": "01812345678",
                   "address": "House 1, Road 5", "district": "Dhaka", "upazila": "Mirpur"}, tok)
check("first address is default", code == 201 and home["is_default"] is True, home)
code, office = call("POST", "/me/addresses",
                    {"label": "Office", "address": "Level 4, Gulshan Avenue",
                     "district": "Dhaka", "upazila": "Gulshan"}, tok)
check("second address not default", code == 201 and office["is_default"] is False
      and office["name"] == "Demo Customer" and office["phone"] == "01812345678", office)
_, made = call("POST", f"/me/addresses/{office['id']}/default", {}, tok)
_, rows = call("GET", "/me/addresses", token=tok)
check("set default, default first", made["is_default"] is True
      and [a["label"] for a in rows] == ["Office", "Home"]
      and sum(a["is_default"] for a in rows) == 1, rows)
_, me = call("GET", "/me", token=tok)
check("profile prefill follows default", me["address"] == "Level 4, Gulshan Avenue, Gulshan, Dhaka",
      me["address"])
_, edited = call("PATCH", f"/me/addresses/{home['id']}",
                 {"label": "বাসা", "district": "Dhaka", "upazila": "Pallabi"}, tok)
check("patch address", edited["label"] == "বাসা" and edited["upazila"] == "Pallabi")
code, _ = call("POST", "/me/addresses", {"label": "Empty"}, tok)
check("address required 400", code == 400)
code, _ = call("PATCH", f"/me/addresses/{home['id']}", {"label": "Stolen"}, tok_b)
check("other customer address 404", code == 404)
code, after = call("DELETE", f"/me/addresses/{office['id']}", token=tok)
check("deleting default promotes the rest", code == 200
      and len(after["addresses"]) == 1 and after["addresses"][0]["is_default"] is True,
      after["addresses"])

# --- hakim ---
call("POST", "/hakim/consultations", {"name": "Demo Customer", "phone": "01812345678",
     "age": "34", "condition": "digestion", "problem": "Gas after meals",
     "preferred_time": "Morning"})
call("POST", "/hakim/consultations", {"name": "Someone Else", "phone": "01799999999",
     "condition": "sleep", "problem": "x"})
_, hakim = call("GET", "/me/hakim", token=tok)
check("my hakim by phone only", len(hakim) == 1 and hakim[0]["condition"] == "digestion"
      and hakim[0]["preferred_time"] == "Morning" and hakim[0]["created_at"].endswith("Z"),
      hakim)

# --- subscription date + toggle ---
_, subs = call("GET", "/me/subscriptions", token=tok)
s = subs[0]
check("subscription shape", len(subs) == 1 and s["interval_months"] == 2
      and s["months"] == 2 and s["next_date"] == s["next_order_date"]
      and s["total"] == delivered["total"] and s["items"][0]["image"]
      and s["items"][0]["price"] == main_v["price"], s)
code, paused = call("PATCH", f"/me/subscriptions/{s['id']}",
                    {"status": "paused", "next_date": "2027-02-01"}, tok)
check("subscription pause + change date", code == 200 and paused["status"] == "paused"
      and paused["next_date"].startswith("2027-02-01"), paused["next_date"])
_, back = call("PATCH", f"/me/subscriptions/{s['id']}",
               {"status": "active", "interval_months": 3}, tok)
check("subscription back on", back["status"] == "active" and back["interval_months"] == 3)
code, _ = call("PATCH", f"/me/subscriptions/{s['id']}", {"status": "off"}, tok)
check("subscription bad status 400", code == 400)
code, _ = call("PATCH", f"/me/subscriptions/{s['id']}", {"status": "paused"}, tok_b)
check("other customer subscription 404", code == 404)

print(f"\n{total_checks} checks — " + ("ALL PASS" if not fails else f"FAILURES: {fails}"))
sys.exit(1 if fails else 0)
