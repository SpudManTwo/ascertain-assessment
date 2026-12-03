import logging
import time
import uuid
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .data.db import SessionLocal
from .routers import notes, patients
from .data.seed import seed

logger = logging.getLogger("uvicorn.error")
logging.getLogger("app.request").setLevel(logging.INFO)
if not logging.getLogger("app.request").handlers:
    _h = logging.StreamHandler()
    _h.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))
    logging.getLogger("app.request").addHandler(_h)
    logging.getLogger("app.request").propagate = False


@asynccontextmanager
async def lifespan(_: FastAPI):
    if settings.seed_on_startup:
        with SessionLocal() as db:
            count = seed(db)
            if count:
                logger.info("Seeded %d patients", count)
    yield


app = FastAPI(title="Ascertain Patient API", version="1.0.0", lifespan=lifespan)

request_logger = logging.getLogger("app.request")


@app.middleware("http")
async def log_requests(request: Request, call_next):
    request_id = request.headers.get("x-request-id") or uuid.uuid4().hex[:12]
    start = time.perf_counter()
    try:
        response = await call_next(request)
    except Exception:
        request_logger.exception(
            "%s %s -> 500 (%.1f ms) id=%s",
            request.method,
            request.url.path,
            (time.perf_counter() - start) * 1000,
            request_id,
        )
        raise
    response.headers["X-Request-ID"] = request_id
    request_logger.info(
        "%s %s -> %d (%.1f ms) id=%s",
        request.method,
        request.url.path,
        response.status_code,
        (time.perf_counter() - start) * 1000,
        request_id,
    )
    return response

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["health"])
def health():
    return {"status": "ok"}


app.include_router(patients.router)
app.include_router(notes.router)
