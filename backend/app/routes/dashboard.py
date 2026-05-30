from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Customer, Order, Product
from app.schemas import DashboardSummary

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(
    low_stock_threshold: int = Query(default=5, ge=0),
    db: Session = Depends(get_db),
) -> DashboardSummary:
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
    return DashboardSummary(
        total_products=total_products,
        total_customers=total_customers,
        total_orders=total_orders,
        low_stock_count=len(low_stock_products),
        low_stock_products=low_stock_products,
    )
