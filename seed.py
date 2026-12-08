import random
from datetime import datetime, timedelta

from database import Base, SessionLocal, engine
from models import MenuItem, Order, OrderItem, User


Base.metadata.create_all(bind=engine)
db = SessionLocal()


def seed_data():
    if db.query(MenuItem).first():
        print("Database already seeded.")
        db.close()
        return

    db.add_all(
        [
            User(
                name="Dean Admin",
                email="management@college.edu",
                role="management",
            ),
            User(name="Student One", email="student1@college.edu", role="user"),
        ]
    )

    menu = [
        MenuItem(name="Masala Dosa", category="Breakfast", price=50.0),
        MenuItem(name="Idli Sambar", category="Breakfast", price=35.0),
        MenuItem(name="Veg Meals", category="Lunch", price=80.0),
        MenuItem(name="Chicken Biryani", category="Lunch", price=120.0),
        MenuItem(name="Samosa (2 pcs)", category="Snacks", price=25.0),
        MenuItem(name="Veg Puff", category="Snacks", price=20.0),
        MenuItem(name="Cold Coffee", category="Beverages", price=45.0),
        MenuItem(name="Masala Chai", category="Beverages", price=15.0),
    ]
    db.add_all(menu)
    db.commit()

    now = datetime.now()
    rush_hours = [9, 10, 12, 13, 13, 16, 17]

    for _ in range(40):
        days_ago = random.randint(0, 6)
        hour = random.choice(rush_hours)
        order_time = (now - timedelta(days=days_ago)).replace(
            hour=hour,
            minute=random.randint(0, 59),
            second=0,
        )
        status = random.choices(
            ["completed", "cancelled"],
            weights=[88, 12],
        )[0]

        chosen_items = random.sample(menu, k=random.randint(1, 3))
        order_items = []
        total = 0.0

        for item in chosen_items:
            quantity = random.randint(1, 3)
            total += item.price * quantity
            order_items.append(
                OrderItem(
                    item_id=item.id,
                    name=item.name,
                    quantity=quantity,
                    price=item.price,
                )
            )

        db.add(
            Order(
                user_id=2,
                total_amount=total,
                status=status,
                created_at=order_time,
                items=order_items,
            )
        )

    db.commit()
    db.close()
    print("Seeded 8 menu items and 40 sample orders successfully!")


if __name__ == "__main__":
    seed_data()
