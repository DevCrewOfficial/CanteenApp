from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy import extract, func
from sqlalchemy.orm import Session

from auth_stub import verify_management_role
from database import get_db
from models import MenuItem, Order, OrderItem


router = APIRouter(
    prefix="/api/management",
    tags=["Management"],
    dependencies=[Depends(verify_management_role)],
)


def get_start_date(period: str):
    now = datetime.now()
    if period == "today":
        return now.replace(hour=0, minute=0, second=0, microsecond=0)
    if period == "month":
        return now - timedelta(days=30)
    return now - timedelta(days=7)


@router.get("/overview")
def get_overview(
    period: str = Query("week", enum=["today", "week", "month"]),
    db: Session = Depends(get_db),
):
    start_date = get_start_date(period)

    completed_orders = (
        db.query(Order)
        .filter(
            Order.status == "completed",
            Order.created_at >= start_date,
        )
        .all()
    )
    cancelled_count = (
        db.query(Order)
        .filter(
            Order.status == "cancelled",
            Order.created_at >= start_date,
        )
        .count()
    )

    total_revenue = sum(order.total_amount for order in completed_orders)
    total_orders = len(completed_orders)
    average_order_value = (
        round(total_revenue / total_orders, 2) if total_orders > 0 else 0.0
    )

    return {
        "period": period,
        "total_revenue": total_revenue,
        "completed_orders": total_orders,
        "cancelled_orders": cancelled_count,
        "average_order_value": average_order_value,
    }


@router.get("/top-items")
def get_top_items(limit: int = 5, db: Session = Depends(get_db)):
    results = (
        db.query(
            OrderItem.name,
            func.sum(OrderItem.quantity).label("units_sold"),
            func.sum(OrderItem.quantity * OrderItem.price).label("revenue"),
        )
        .join(Order, Order.id == OrderItem.order_id)
        .filter(Order.status == "completed")
        .group_by(OrderItem.name)
        .order_by(func.sum(OrderItem.quantity).desc())
        .limit(limit)
        .all()
    )

    return [
        {
            "name": row.name,
            "units_sold": int(row.units_sold),
            "revenue": float(row.revenue),
        }
        for row in results
    ]


@router.get("/peak-hours")
def get_peak_hours(db: Session = Depends(get_db)):
    results = (
        db.query(
            extract("hour", Order.created_at).label("hour"),
            func.count(Order.id).label("order_count"),
            func.sum(Order.total_amount).label("revenue"),
        )
        .filter(Order.status == "completed")
        .group_by(extract("hour", Order.created_at))
        .order_by(extract("hour", Order.created_at))
        .all()
    )

    return [
        {
            "hour": f"{int(row.hour):02d}:00",
            "orders": row.order_count,
            "revenue": float(row.revenue),
        }
        for row in results
    ]


@router.get("/category-split")
def get_category_split(db: Session = Depends(get_db)):
    results = (
        db.query(
            MenuItem.category,
            func.sum(OrderItem.quantity * OrderItem.price).label("revenue"),
        )
        .join(OrderItem, OrderItem.item_id == MenuItem.id)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(Order.status == "completed")
        .group_by(MenuItem.category)
        .all()
    )

    return [
        {"category": row.category, "revenue": float(row.revenue)}
        for row in results
    ]
