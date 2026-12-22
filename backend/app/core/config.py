import os
from pydantic import BaseModel

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DB_FILE = os.path.join(BASE_DIR, "examination_system.db").replace("\\", "/")

class Settings(BaseModel):
    PROJECT_NAME: str = "Centralized Examination Management and Student Portal"
    UNIVERSITY_NAME: str = "REVA University, Bengaluru"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "reva-exam-secret-key-2026-mca-project-auth-token-secure")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # SQLite absolute path to root database file, portable to MySQL/PostgreSQL
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{DB_FILE}")
    UPLOAD_DIR: str = os.path.join(BASE_DIR, "uploads")

settings = Settings()
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
