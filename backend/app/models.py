from datetime import datetime, timezone
from sqlalchemy import (Boolean, Column, DateTime, Float, ForeignKey, Integer,
                        JSON, String, Table, Text, UniqueConstraint)
from sqlalchemy.orm import relationship
from .database import Base

def now():
    return datetime.now(timezone.utc).replace(tzinfo=None)

product_categories = Table(
    "product_categories", Base.metadata,
    Column("product_id", ForeignKey("products.id", ondelete="CASCADE"), primary_key=True),
    Column("category_id", ForeignKey("categories.id", ondelete="CASCADE"), primary_key=True))

class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True)
    slug = Column(String(80), unique=True, index=True)
    name = Column(String(120)); name_bn = Column(String(120))
    sort_order = Column(Integer, default=0)

class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True)
    slug = Column(String(160), unique=True, index=True)
    title_bn = Column(String(220)); title_en = Column(String(220))
    category_id = Column(Integer, ForeignKey("categories.id"))
    image = Column(String(300)); images = Column(JSON, default=list)
    short_bn = Column(Text); short_en = Column(Text)
    description_bn = Column(Text); description_en = Column(Text)
    benefits = Column(JSON, default=list)
    is_combo = Column(Boolean, default=False); is_new = Column(Boolean, default=False)
    is_popular = Column(Boolean, default=False); is_best_selling = Column(Boolean, default=False)
    active = Column(Boolean, default=True); sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=now)
    category = relationship("Category")
    categories = relationship("Category", secondary=product_categories)
    variants = relationship("Variant", back_populates="product",
                            cascade="all, delete-orphan", order_by="Variant.sort_order")

class Variant(Base):
    __tablename__ = "variants"
    id = Column(Integer, primary_key=True)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), index=True)
    weight = Column(String(40)); weight_bn = Column(String(60))
    price = Column(Float); compare_at = Column(Float, nullable=True)
    stock = Column(Integer, default=0); sku = Column(String(80))
    is_default = Column(Boolean, default=False); sort_order = Column(Integer, default=0)
    product = relationship("Product", back_populates="variants")

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    phone = Column(String(30), unique=True, nullable=True, index=True)
    email = Column(String(160), unique=True, nullable=True, index=True)
    name = Column(String(160), default=""); address = Column(Text, default="")
    password_hash = Column(String(300), nullable=True)
    role = Column(String(20), default="customer")
    created_at = Column(DateTime, default=now)

class OTPCode(Base):
    __tablename__ = "otp_codes"
    id = Column(Integer, primary_key=True)
    phone = Column(String(30), index=True); code_hash = Column(String(100))
    expires_at = Column(DateTime); used = Column(Boolean, default=False)
    attempts = Column(Integer, default=0)  # wrong guesses; the code dies at 5
    created_at = Column(DateTime, default=now)

class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True)
    order_number = Column(String(40), unique=True, index=True)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    name = Column(String(160)); mobile = Column(String(30), index=True)
    address = Column(Text); email = Column(String(160), default=""); note = Column(Text, default="")
    shipping_zone = Column(String(40)); payment_method = Column(String(30))
    coupon_code = Column(String(60), default=""); bkash_trxid = Column(String(80), default="")
    subtotal = Column(Float); shipping = Column(Float); discount = Column(Float, default=0)
    fee = Column(Float, default=0); total = Column(Float)
    # pending | on_hold | processing | shipped | delivered | cancelled
    # (legacy "confirmed"/"packed" rows are mapped to processing on read)
    status = Column(String(30), default="pending")
    created_at = Column(DateTime, default=now)
    updated_at = Column(DateTime, default=now, onupdate=now)
    items = relationship("OrderItem", cascade="all, delete-orphan")

class OrderItem(Base):
    __tablename__ = "order_items"
    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"))
    variant_id = Column(Integer, nullable=True); product_slug = Column(String(160))
    title = Column(String(300)); weight = Column(String(40)); image = Column(String(300))
    price = Column(Float); qty = Column(Integer); line_total = Column(Float)

class Coupon(Base):
    __tablename__ = "coupons"
    id = Column(Integer, primary_key=True)
    code = Column(String(60), unique=True, index=True)
    type = Column(String(20), default="percent")  # percent | fixed
    value = Column(Float); min_subtotal = Column(Float, default=0)
    description = Column(Text, default="")
    expires_at = Column(DateTime, nullable=True)  # None = no expiry
    active = Column(Boolean, default=True)

class CouponClaim(Base):
    """One customer's wallet row for a coupon: claimed -> used (expired is
    derived from Coupon.expires_at, never stored). Code is snapshotted so a
    deleted/recreated coupon cannot silently re-attach to an old claim."""
    __tablename__ = "coupon_claims"
    __table_args__ = (UniqueConstraint("customer_id", "code",
                                       name="uq_coupon_claim_customer_code"),)
    id = Column(Integer, primary_key=True)
    customer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    coupon_id = Column(Integer, ForeignKey("coupons.id"), nullable=True)
    code = Column(String(60), index=True)
    status = Column(String(20), default="claimed")  # claimed | used
    claimed_at = Column(DateTime, default=now)
    used_at = Column(DateTime, nullable=True)
    order_number = Column(String(40), default="")  # order that used it

class Review(Base):
    __tablename__ = "reviews"
    __table_args__ = (UniqueConstraint("customer_id", "order_number", "product_slug",
                                       name="uq_review_customer_order_product"),)
    id = Column(Integer, primary_key=True)
    customer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    order_id = Column(Integer, nullable=True)
    order_number = Column(String(40), index=True)
    product_slug = Column(String(160), default="")
    product_title = Column(String(300), default="")  # snapshot from the order line
    image = Column(String(300), default="")
    rating = Column(Integer, default=5)  # 1..5
    title = Column(String(260), default=""); body = Column(Text, default="")
    created_at = Column(DateTime, default=now)
    updated_at = Column(DateTime, default=now, onupdate=now)

class SavedAddress(Base):
    __tablename__ = "saved_addresses"
    id = Column(Integer, primary_key=True)
    customer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    label = Column(String(80), default="Home")
    name = Column(String(160), default=""); phone = Column(String(30), default="")
    address = Column(Text, default="")
    district = Column(String(120), default=""); upazila = Column(String(120), default="")
    is_default = Column(Boolean, default=False)
    created_at = Column(DateTime, default=now)

class Subscription(Base):
    __tablename__ = "subscriptions"
    id = Column(Integer, primary_key=True)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    order_id = Column(Integer, nullable=True); order_number = Column(String(40), default="")
    phone = Column(String(30), index=True); months = Column(Integer)
    items = Column(JSON, default=list); status = Column(String(30), default="active")
    next_order_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=now)

class BlogPost(Base):
    __tablename__ = "blog_posts"
    id = Column(Integer, primary_key=True)
    slug = Column(String(180), unique=True, index=True)
    title = Column(String(260)); title_bn = Column(String(260))
    excerpt = Column(Text); image = Column(String(300))
    category = Column(String(80)); author = Column(String(120), default="Prakriti Team")
    body_bn = Column(Text); body_en = Column(Text)
    read_minutes = Column(Integer, default=4); active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=now)

class HakimCondition(Base):
    __tablename__ = "hakim_conditions"
    id = Column(Integer, primary_key=True)
    slug = Column(String(100), unique=True, index=True)
    name = Column(String(160)); name_bn = Column(String(160))
    description = Column(Text); image = Column(String(300)); sort_order = Column(Integer, default=0)

class Consultation(Base):
    __tablename__ = "consultations"
    id = Column(Integer, primary_key=True)
    name = Column(String(160)); phone = Column(String(30)); age = Column(String(20), default="")
    condition = Column(String(120), default=""); problem = Column(Text, default="")
    preferred_time = Column(String(120), default=""); status = Column(String(30), default="new")
    created_at = Column(DateTime, default=now)

class Lead(Base):
    # also the support-ticket table: account order reports land here as
    # type="order_report" so they show up in Admin -> Leads with the rest
    __tablename__ = "leads"
    id = Column(Integer, primary_key=True)
    type = Column(String(40), index=True); name = Column(String(160), default="")
    phone = Column(String(30), default=""); email = Column(String(160), default="")
    subject = Column(String(260), default=""); message = Column(Text, default="")
    order_number = Column(String(40), default=""); status = Column(String(30), default="new")
    created_at = Column(DateTime, default=now)

class Setting(Base):
    __tablename__ = "settings"
    key = Column(String(120), primary_key=True)
    group = Column(String(60)); label = Column(String(200))
    value = Column(Text, default=""); is_secret = Column(Boolean, default=False)
    sort_order = Column(Integer, default=0)
