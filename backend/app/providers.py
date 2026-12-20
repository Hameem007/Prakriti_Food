"""OTP / payment providers.

Working today: demo OTP (code returned only when DEBUG), COD, manual bKash (TrxID).
Settings-ready stubs: Twilio / BulkSMSBD / SSL Wireless SMS, bKash Tokenized API,
SSLCommerz, Stripe. Fill the keys in Admin > Settings and implement the one HTTP
call marked TODO in each stub — no schema or endpoint change needed.
"""
import logging
from . import config
from .settings_service import all_settings

log = logging.getLogger("prakriti.providers")

def send_otp(db, phone: str, code: str) -> dict:
    s = all_settings(db)
    provider = s.get("otp.provider", "demo")
    message = s.get("otp.template", "Your code is {code}").replace("{code}", code)
    if provider == "demo" or not s.get("otp.api_key"):
        log.info("DEMO OTP for %s: %s", phone, code)
        return {"provider": "demo", "demo_code": code if config.DEBUG else None}
    # TODO(real SMS): POST to the chosen provider with otp.api_key / otp.api_secret /
    # otp.sender_id and `message`. Twilio: api.twilio.com Messages; BulkSMSBD:
    # bulksmsbd.net/api/smsapi; SSL Wireless: smsplus.sslwireless.com.
    log.warning("SMS provider %s configured but sender not implemented; message=%r", provider, message)
    return {"provider": provider, "demo_code": code if config.DEBUG else None}

def bkash_create_payment(db, order) -> dict:
    s = all_settings(db)
    if s.get("payment.bkash_mode") != "api" or not s.get("payment.bkash_app_key"):
        return {"mode": "manual", "number": s.get("payment.bkash_number", ""),
                "instruction": "Send money and enter the TrxID."}
    # TODO(bKash API): grant token at payment.bkash_base_url/tokenized/checkout/token/grant
    # with app_key/app_secret/username/password, then create + execute payment.
    return {"mode": "api", "status": "not_implemented"}

def online_create_payment(db, order) -> dict:
    s = all_settings(db)
    provider = s.get("payment.online_provider", "sslcommerz")
    ready = bool(s.get("payment.sslcommerz_store_id")) if provider == "sslcommerz" \
        else bool(s.get("payment.stripe_secret_key"))
    if not ready:
        return {"provider": provider, "status": "settings_missing",
                "instruction": "Online payment keys are not configured yet; order saved as pending."}
    # TODO(SSLCommerz): POST sandbox.sslcommerz.com/gwprocess/v4/api.php with store_id/passwd,
    # total_amount, tran_id=order_number. TODO(Stripe): create a Checkout Session.
    return {"provider": provider, "status": "not_implemented"}
