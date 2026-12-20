"""Seed the database only when it has no products yet (safe to run on every deploy)."""
from sqlalchemy import inspect, text

from .database import engine
from . import seed

if __name__ == "__main__":
    has_data = False
    if inspect(engine).has_table("products"):
        with engine.connect() as c:
            has_data = (c.execute(text("SELECT COUNT(*) FROM products")).scalar() or 0) > 0
    if has_data:
        print("Database already seeded - skipping.")
    else:
        seed.seed()
