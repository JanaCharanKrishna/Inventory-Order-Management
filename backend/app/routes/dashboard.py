from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.cache import cache_get_json, cache_set_json
from app.config import get_settings
from app.database import get_db
from app.models import Customer, Order, Product
from app.schemas import DashboardSummary

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(
    low_stock_threshold: Annotated[int, Query(ge=0)] = 5,
    db: Session = Depends(get_db),
) -> DashboardSummary:
    settings = get_settings()
    cache_key = f"dashboard:summary:{low_stock_threshold}"
    cached_summary = cache_get_json(cache_key)
    if cached_summary is not None:
        return DashboardSummary.model_validate(cached_summary)

    total_products = db.scalar(select(func.count()).select_from(Product)) or 0
    total_customers = db.scalar(select(func.count()).select_from(Customer)) or 0
    total_orders = db.scalar(select(func.count()).select_from(Order)) or 0
    low_stock_products = list(
        db.scalars(
            select(Product)
            .where(Product.quantity_in_stock <= low_stock_threshold)
            .order_by(Product.quantity_in_stock.asc(), Product.name.asc())
        ).all()
    )
    summary = DashboardSummary(
        total_products=total_products,
        total_customers=total_customers,
        total_orders=total_orders,
        low_stock_count=len(low_stock_products),
        low_stock_products=low_stock_products,
    )
    cache_set_json(
        cache_key,
        summary.model_dump(mode="json"),
        settings.dashboard_cache_ttl_seconds,
    )
    return summary
