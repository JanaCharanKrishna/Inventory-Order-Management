from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.cache import invalidate_dashboard_cache
from app.database import SessionLocal, init_db
from app.routes import customers, dashboard, orders, products
from app.seed import seed_sample_data


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncGenerator[None, None]:
    init_db()
    if settings.seed_sample_data:
        db = SessionLocal()
        try:
            if seed_sample_data(db):
                invalidate_dashboard_cache()
        except Exception:
            db.rollback()
            raise
        finally:
            db.close()
    yield


settings = get_settings()

app = FastAPI(
    title="Inventory & Order Management API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.parsed_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)
app.include_router(dashboard.router)


@app.get("/", tags=["Health"])
def root() -> dict[str, str]:
    return {
        "message": "Inventory & Order Management API",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health() -> dict[str, str]:
    return {"status": "ok"}
