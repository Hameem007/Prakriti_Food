from sqlalchemy import select
from . import models as m
from .content import PUBLIC_KEYS

MASK = "••••"

def all_settings(db) -> dict:
    return {s.key: s.value for s in db.scalars(select(m.Setting))}

def get(db, key, default=""):
    s = db.get(m.Setting, key)
    return s.value if s is not None and s.value != "" else default

def num(db, key, default=0.0) -> float:
    try:
        return float(get(db, key, str(default)))
    except ValueError:
        return float(default)

def truthy(v) -> bool:
    return str(v).lower() in ("1", "true", "yes", "on")

def public_settings(db) -> dict:
    """Flat safe dict. Allow-list only; secrets can never leak through here."""
    vals = all_settings(db)
    out = {k: vals.get(k, "") for k in PUBLIC_KEYS}
    # convenience shapes the storefront uses directly
    out["shipping_tiers"] = [
        {"zone": z, "fee": num(db, f"shipping.{z}", d),
         "label_bn": vals.get(f"shipping.{z}_bn", "")}
        for z, d in (("inside_dhaka_city", 50), ("outside_dhaka_city", 80), ("outside_district", 100))]
    out["fees"] = {"cod": num(db, "payment.cod_fee_percent", 0),
                   "bkash": num(db, "payment.bkash_fee_percent", 1.5),
                   "online": num(db, "payment.online_fee_percent", 2.5)}
    out["payments"] = {
        "cod": {"enabled": truthy(vals.get("payment.cod_enabled", "true"))},
        "bkash": {"enabled": truthy(vals.get("payment.bkash_enabled", "true")),
                  "mode": vals.get("payment.bkash_mode", "manual"),
                  "number": vals.get("payment.bkash_number", ""),
                  "account_type": vals.get("payment.bkash_account_type", "")},
        "online": {"enabled": truthy(vals.get("payment.online_enabled", "true")),
                   "provider": vals.get("payment.online_provider", "sslcommerz")}}
    return out

def admin_settings(db):
    items = []
    for s in db.scalars(select(m.Setting).order_by(m.Setting.group, m.Setting.sort_order)):
        items.append({"key": s.key, "group": s.group, "label": s.label,
                      "value": (MASK if s.value else "") if s.is_secret else s.value,
                      "is_secret": bool(s.is_secret)})
    return items

def update_settings(db, values: dict):
    changed = []
    for k, v in (values or {}).items():
        s = db.get(m.Setting, k)
        if s is None or v is None:
            continue
        v = str(v)
        if s.is_secret and (v == MASK or set(v) <= {"•", "*"} and v):
            continue  # masked placeholder sent back unchanged
        if s.value != v:
            s.value = v; changed.append(k)
    db.commit()
    return changed
