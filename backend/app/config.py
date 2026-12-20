import os
from pathlib import Path

def _load_dotenv():
    for p in (Path(__file__).resolve().parents[1] / ".env", Path.cwd() / ".env"):
        if p.exists():
            for line in p.read_text().splitlines():
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))
            break

_load_dotenv()
BASE = Path(__file__).resolve().parents[1]
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{BASE / 'prakriti.db'}")
# Hosts like Render give postgres:// URLs; SQLAlchemy needs the psycopg driver name.
for _p in ("postgres://", "postgresql://"):
    if DATABASE_URL.startswith(_p):
        DATABASE_URL = "postgresql+psycopg://" + DATABASE_URL[len(_p):]
        break
DB_SCHEMA = os.getenv("DB_SCHEMA", "").strip()  # Postgres only
DEBUG = os.getenv("DEBUG", "true").lower() in ("1", "true", "yes")
JWT_SECRET = os.getenv("JWT_SECRET", "prakriti-dev-secret-change-me")
JWT_EXPIRE_DAYS = int(os.getenv("JWT_EXPIRE_DAYS", "30"))
PORT = int(os.getenv("PORT", "8002"))
CORS_ORIGINS = [o.strip() for o in os.getenv(
    "CORS_ORIGINS",
    "http://localhost:3002,http://127.0.0.1:3002").split(",") if o.strip()]
