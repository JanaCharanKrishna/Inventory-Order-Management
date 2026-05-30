from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.cache import invalidate_dashboard_cache
from app.database import get_db
from app.models import Customer, Order, OrderItem, Product
from app.schemas import OrderCreate, OrderOut

router = APIRouter(prefix="/orders", tags=["Orders"])


def _load_order(order_id: int, db: Session) -> Order | None:
    return db.scalar(
        select(Order)
        .options(selectinload(Order.items))
        .where(Order.id == order_id)
    )


def get_order_or_404(order_id: int, db: Session) -> Order:
    order = _load_order(order_id, db)
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return order


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)) -> Order:
    customer = db.get(Customer, payload.customer_id)
    if customer is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found")

    requested_quantities: dict[int, int] = {}
    for item in payload.items:
        requested_quantities[item.product_id] = requested_quantities.get(item.product_id, 0) + item.quantity

    products = list(
        db.scalars(
            select(Product)
            .where(Product.id.in_(requested_quantities.keys()))
            .with_for_update()
        ).all()
    )
    products_by_id = {product.id: product for product in products}
    missing_product_ids = sorted(set(requested_quantities) - set(products_by_id))
    if missing_product_ids:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product not found: {missing_product_ids[0]}",
        )

    for product_id, quantity in requested_quantities.items():
        product = products_by_id[product_id]
        if product.quantity_in_stock < quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Insufficient stock for {product.name} ({product.sku}). "
                    f"Available: {product.quantity_in_stock}, requested: {quantity}"
                ),
            )

    order = Order(
        customer_id=customer.id,
        customer_name=customer.full_name,
        customer_email=customer.email,
        total_amount=Decimal("0.00"),
    )
    db.add(order)
    db.flush()

    total = Decimal("0.00")
    for product_id, quantity in requested_quantities.items():
        product = products_by_id[product_id]
        line_total = product.price * quantity
        product.quantity_in_stock -= quantity
        total += line_total
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=product.id,
                product_name=product.name,
                product_sku=product.sku,
                quantity=quantity,
                unit_price=product.price,
                line_total=line_total,
            )
        )

    order.total_amount = total
    db.commit()
    invalidate_dashboard_cache()
    return get_order_or_404(order.id, db)


@router.get("", response_model=list[OrderOut])
def list_orders(db: Session = Depends(get_db)) -> list[Order]:
    return list(
        db.scalars(
            select(Order)
            .options(selectinload(Order.items))
            .order_by(Order.id.desc())
        ).all()
    )


@router.get("/{order_id}", response_model=OrderOut)
def get_order(order_id: int, db: Session = Depends(get_db)) -> Order:
    return get_order_or_404(order_id, db)


@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_order(order_id: int, db: Session = Depends(get_db)) -> Response:
    order = get_order_or_404(order_id, db)
    for item in order.items:
        if item.product_id is None:
            continue
        product = db.get(Product, item.product_id)
        if product is not None:
            product.quantity_in_stock += item.quantity
    db.delete(order)
    db.commit()
    invalidate_dashboard_cache()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
