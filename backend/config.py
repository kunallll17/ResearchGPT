"""
config.py — Centralised settings loaded from .env
"""
import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env from the project root (one level above this file)
_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(_ROOT / ".env")

# ── API Keys ──────────────────────────────────────────────────────────────────
GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")

# ── Storage Paths ─────────────────────────────────────────────────────────────
CHROMA_PERSIST_DIR: str = os.getenv(
    "CHROMA_PERSIST_DIR",
    str(_ROOT / "data" / "chroma_db"),
)
UPLOAD_DIR: str = os.getenv(
    "UPLOAD_DIR",
    str(_ROOT / "data" / "uploads"),
)

# ── Chunking Parameters ───────────────────────────────────────────────────────
CHUNK_SIZE: int = 800
CHUNK_OVERLAP: int = 150

# ── Model Names ───────────────────────────────────────────────────────────────
EMBEDDING_MODEL: str = os.getenv("GEMINI_EMBEDDING_MODEL", "models/gemini-embedding-001")
GENERATION_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")

# ── App Meta ─────────────────────────────────────────────────────────────────
APP_VERSION: str = "1.0.0"

# Ensure storage directories exist
Path(CHROMA_PERSIST_DIR).mkdir(parents=True, exist_ok=True)
Path(UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
