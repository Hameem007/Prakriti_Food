from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from . import config

class Base(DeclarativeBase):
    pass

kwargs = {"connect_args": {"check_same_thread": False}} if config.DATABASE_URL.startswith("sqlite") else {"pool_pre_ping": True}
if config.DB_SCHEMA and not config.DATABASE_URL.startswith("sqlite"):
    # Keep every table in its own Postgres schema, so the app can share a
    # database with other projects without touching their tables.
    if not config.DB_SCHEMA.replace("_", "").isalnum():
        raise ValueError("DB_SCHEMA must be letters, digits or _")
    _boot = create_engine(config.DATABASE_URL, pool_pre_ping=True)
    with _boot.begin() as _c:
        _c.execute(text(f'CREATE SCHEMA IF NOT EXISTS "{config.DB_SCHEMA}"'))
    _boot.dispose()
    kwargs["connect_args"] = {"options": f"-csearch_path={config.DB_SCHEMA}"}
engine = create_engine(config.DATABASE_URL, **kwargs)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def db_kind():
    return "postgresql" if "postgres" in config.DATABASE_URL else "sqlite"

# Columns added after the first release. Base.metadata.create_all() creates
# the new TABLES (coupon_claims, reviews, saved_addresses) on an existing
# database, but it never alters a table that already exists — without this,
# an upgraded SQLite file would fail on orders.updated_at / coupons.expires_at.
# Names/types are hard-coded here, never taken from input.
_ADDED_COLUMNS = {
    "orders": {"updated_at": "datetime"},
    "coupons": {"description": "text", "expires_at": "datetime"},
    "otp_codes": {"attempts": "int"},
}

def ensure_added_columns():
    """Idempotent mini-migration, safe on SQLite and PostgreSQL."""
    insp = inspect(engine)
    existing_tables = set(insp.get_table_names())
    stamp = "TIMESTAMP" if engine.dialect.name == "postgresql" else "DATETIME"
    types = {"datetime": stamp, "text": "TEXT", "int": "INTEGER DEFAULT 0"}
    with engine.begin() as conn:
        for table, columns in _ADDED_COLUMNS.items():
            if table not in existing_tables:
                continue
            have = {c["name"] for c in insp.get_columns(table)}
            for column, kind in columns.items():
                if column not in have:
                    conn.execute(text(
                        f"ALTER TABLE {table} ADD COLUMN {column} {types[kind]}"))
