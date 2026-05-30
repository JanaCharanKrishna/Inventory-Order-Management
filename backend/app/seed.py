from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Customer, Order, OrderItem, Product


SAMPLE_PRODUCTS = [
    {
        "name": "Barcode Scanner",
        "sku": "BRCD-SCN-100",
        "price": Decimal("89.00"),
        "quantity_in_stock": 6,
    },
    {
        "name": "Thermal Label Roll",
        "sku": "LBL-THERM-250",
        "price": Decimal("14.50"),
        "quantity_in_stock": 80,
    },
    {
        "name": "Inventory Tablet",
        "sku": "TAB-STOCK-8",
        "price": Decimal("229.99"),
        "quantity_in_stock": 12,
    },
    {
        "name": "Packing Tape",
        "sku": "PACK-TAPE-48",
        "price": Decimal("4.25"),
        "quantity_in_stock": 24,
    },
    {
        "name": "Warehouse Safety Gloves",
        "sku": "SAFE-GLV-M",
        "price": Decimal("11.75"),
        "quantity_in_stock": 4,
    },
]

SAMPLE_CUSTOMERS = [
    {
        "full_name": "Maya Operations",
        "email": "maya.ops@example.com",
        "phone_number": "+1-555-0101",
    },
    {
        "full_name": "Northstar Retail",
        "email": "orders@northstar-retail.com",
        "phone_number": "+1-555-0102",
    },
    {
        "full_name": "Harbor Logistics",
        "email": "supply@harborlogistics.com",
        "phone_number": "+1-555-0103",
    },
]

SAMPLE_ORDERS = [
    {
        "customer_email": "maya.ops@example.com",
        "items": [
            {"sku": "BRCD-SCN-100", "quantity": 2},
            {"sku": "PACK-TAPE-48", "quantity": 3},
        ],
    },
    {
        "customer_email": "orders@northstar-retail.com",
        "items": [
            {"sku": "LBL-THERM-250", "quantity": 12},
            {"sku": "TAB-STOCK-8", "quantity": 1},
        ],
    },
]


def seed_sample_data(db: Session) -> bool:
    existing_records = sum(
        db.scalar(select(func.count()).select_from(model)) or 0
        for model in (Product, Customer, Order)
    )
    if existing_records:
        return False

    products_by_sku: dict[str, Product] = {}
    for payload in SAMPLE_PRODUCTS:
        product = Product(**payload)
        db.add(product)
        products_by_sku[payload["sku"]] = product

    customers_by_email: dict[str, Customer] = {}
    for payload in SAMPLE_CUSTOMERS:
        customer = Customer(**payload)
        db.add(customer)
        customers_by_email[payload["email"]] = customer

    db.flush()

    for order_payload in SAMPLE_ORDERS:
        customer = customers_by_email[order_payload["customer_email"]]
        order = Order(
            customer_id=customer.id,
            customer_name=customer.full_name,
            customer_email=customer.email,
            total_amount=Decimal("0.00"),
        )
        db.add(order)
        db.flush()

        total_amount = Decimal("0.00")
        for item_payload in order_payload["items"]:
            product = products_by_sku[item_payload["sku"]]
            quantity = item_payload["quantity"]
            line_total = product.price * quantity
            product.quantity_in_stock -= quantity
            total_amount += line_total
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

        order.total_amount = total_amount

    db.commit()
    return True
