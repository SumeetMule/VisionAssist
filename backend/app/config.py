
import os
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]

MODEL_PATH = Path(
    os.getenv(
        "MODEL_PATH",
        str(BASE / "models" / "WOTR_recovered.pt")
    )
)

MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "8"))

FRONTEND_ORIGINS = [
    x.strip()
    for x in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173"
    ).split(",")
    if x.strip()
]
