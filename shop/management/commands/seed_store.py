"""Load the sample store (products, banners, orders, settings) and a demo admin user.

    python manage.py seed_store           # only fills an empty store
    python manage.py seed_store --reset   # wipes products/banners/orders and reloads samples
"""
from datetime import datetime

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from shop.models import Banner, Category, Order, OrderItem, Product, StoreSettings


def img(photo_id):
    return f"https://images.unsplash.com/{photo_id}?auto=format&fit=crop&w=900&q=80"


SETTINGS = {
    "name": "Haat",
    "tagline": "Modern online shopping, made simple.",
    "announce": "🎉 Winter Sale is live — up to 40% off + free delivery on orders over ৳2,000",
    "phone": "+880 1700-000000",
    "email": "support@haat.com.bd",
    "delivery_charge": 60,
    "free_delivery_over": 2000,
}

BANNERS = [
    ("Winter Sale: up to 40% off", "Fashion, electronics and home essentials at their lowest prices of the season.",
     "Shop the sale", "🧥", "#0f4c4a", "photo-1441986300917-64674bd600d8"),
    ("New tech just landed", "Smart watches, headphones and speakers — with free delivery over ৳2,000.",
     "Explore electronics", "⌚", "#3b2f63", "photo-1498049794561-7780e7231661"),
    ("Home refresh week", "Lamps, mugs, chairs and bottles to make your space feel new again.",
     "Refresh your home", "🏠", "#9a5a12", "photo-1586023492125-27b2c045efd7"),
]

# name, category, price, old, stock, rating, icon, color, photo, is_new, featured, description
PRODUCTS = [
    ("Wireless Headphones", "Electronics", 3200, 4000, 24, 4.8, "🎧", "#dff1ef", "photo-1505740420928-5e560c06d30e", True, True,
     "Bluetooth 5.3, 30-hour battery, soft ear cushions and clear noise isolation for music and calls."),
    ("Smart Watch Series 8", "Electronics", 5500, 6500, 18, 4.7, "⌚", "#e8e4f5", "photo-1523275335684-37898b6baf30", True, True,
     "Heart-rate and sleep tracking, step counter, call notifications and up to 7 days of battery."),
    ("Premium Cotton Panjabi", "Fashion", 1800, 2400, 40, 4.9, "👘", "#fbe9d0", "photo-1596755094514-f87e34085b2c", True, True,
     "Soft breathable cotton with neat stitching — perfect for Eid, festivals and formal days."),
    ("Running Shoes", "Fashion", 2900, 3500, 15, 4.6, "👟", "#fde0dc", "photo-1542291026-7eec264c27ff", False, True,
     "Lightweight breathable mesh with a cushioned sole, built for daily runs and long walks."),
    ("Leather Backpack", "Fashion", 2400, 0, 12, 4.7, "🎒", "#eadfce", "photo-1553062407-98eeb64c6a62", True, False,
     "Fits a 15-inch laptop with padded protection, water-resistant lining and anti-theft pocket."),
    ("Ceramic Mug Set (4 pcs)", "Home", 950, 1200, 35, 4.5, "☕", "#f6ecd4", "photo-1514228742587-6b1558fcca3d", False, False,
     "Set of 4 microwave-safe ceramic mugs with a smooth matte finish."),
    ("Modern Table Lamp", "Home", 1400, 0, 9, 4.6, "💡", "#fff3c4", "photo-1507473885765-e6ed057f782c", False, False,
     "Warm LED light with adjustable brightness — ideal for study desks and bedside tables."),
    ("Bluetooth Speaker", "Electronics", 2100, 2600, 21, 4.7, "🔊", "#d9ecf7", "photo-1608043152269-423dbba4e7e1", False, True,
     "Waterproof body, 12-hour playtime and deep, room-filling bass."),
    ("Story Book Bundle", "Books", 780, 0, 28, 4.9, "📚", "#e2f0d9", "photo-1544716278-ca5e3f4abd8c", True, False,
     "Five bestselling novels in one value pack — a perfect gift for book lovers."),
    ("Study Notebook Pack (6 pcs)", "Books", 320, 400, 60, 4.4, "📓", "#f3e0ef", "photo-1531346878377-a5be20888e57", False, False,
     "Pack of 6 ruled notebooks, 200 smooth pages each. Great for school and university."),
    ("Polarized Sunglasses", "Fashion", 1100, 1500, 26, 4.5, "🕶️", "#dde3ea", "photo-1572635196237-14b3f281503f", False, False,
     "UV400 protection with a polarized lens and a lightweight, comfortable frame."),
    ("Insulated Steel Bottle", "Home", 650, 0, 44, 4.8, "🧴", "#d6f0f0", "photo-1602143407151-7111542de6e8", True, False,
     "Keeps drinks cold for 24 hours or hot for 12. Leak-proof, BPA-free, 750ml."),
    ("Mechanical Keyboard", "Electronics", 3800, 4500, 7, 4.8, "⌨️", "#e4e7f5", "photo-1587829741301-dc798b83add3", True, True,
     "Hot-swappable switches, RGB backlight and a solid aluminium frame for work and gaming."),
    ("French Perfume 50ml", "Beauty", 1950, 2600, 16, 4.6, "🌸", "#fbe4ec", "photo-1541643600914-78b084683601", False, False,
     "Long-lasting floral fragrance with notes of jasmine, vanilla and sandalwood."),
    ("Vitamin C Face Serum", "Beauty", 850, 1100, 32, 4.7, "✨", "#fff0d6", "photo-1620916566398-39f1143ab7be", True, False,
     "Brightening vitamin C serum for an even, healthy glow. Suitable for all skin types."),
    ("Comfort Lounge Chair", "Home", 8900, 11500, 5, 4.9, "🪑", "#e8ded2", "photo-1592078615290-033ee584e267", False, True,
     "Ergonomic lounge chair with premium fabric and solid wooden legs."),
]

# date, customer, phone, address, payment, status, delivery, [(product name, qty)]
ORDERS = [
    ("2026-12-13", "Tanvir Rahman", "01712345678", "Mirpur 10, Dhaka", "Cash on Delivery", "Delivered", 0,
     [("Wireless Headphones", 1)]),
    ("2026-12-14", "Farhana Akter", "01898765432", "Uttara Sector 7, Dhaka", "bKash", "Shipped", 0,
     [("Premium Cotton Panjabi", 2), ("Ceramic Mug Set (4 pcs)", 1)]),
    ("2026-12-15", "Ariful Islam", "01911223344", "Dhanmondi 27, Dhaka", "Cash on Delivery", "Pending", 60,
     [("Study Notebook Pack (6 pcs)", 2)]),
]


class Command(BaseCommand):
    help = "Load sample products, banners, orders and settings, and create the demo admin user."

    def add_arguments(self, parser):
        parser.add_argument("--reset", action="store_true",
                            help="Delete existing products, categories, banners and orders first.")

    @transaction.atomic
    def handle(self, *args, reset=False, **options):
        if reset:
            OrderItem.objects.all().delete()
            Order.objects.all().delete()
            Product.objects.all().delete()
            Category.objects.all().delete()
            Banner.objects.all().delete()
            StoreSettings.objects.all().delete()
            self.stdout.write("Cleared existing store data.")

        StoreSettings.objects.update_or_create(pk=1, defaults=SETTINGS)

        if not Banner.objects.exists():
            for pos, (title, text, btn, icon, color, photo) in enumerate(BANNERS):
                Banner.objects.create(title=title, text=text, button_text=btn, icon=icon,
                                      color=color, image_url=img(photo), position=pos)

        if not Product.objects.exists():
            # created in reverse so the newest-first ordering matches the original list
            for (name, cat, price, old, stock, rating, icon, color, photo, is_new, featured, desc) in reversed(PRODUCTS):
                Product.objects.create(
                    name=name, category=Category.objects.get_or_create(name=cat)[0], price=price,
                    old_price=old, stock=stock, rating=rating, icon=icon, color=color,
                    image_url=img(photo), is_new=is_new, featured=featured, description=desc,
                )

        if not Order.objects.exists():
            for (date, customer, phone, address, payment, status, delivery, items) in ORDERS:
                order = Order.objects.create(customer=customer, phone=phone, address=address,
                                             payment=payment, status=status, delivery=delivery)
                for pname, qty in items:
                    product = Product.objects.filter(name=pname).first()
                    OrderItem.objects.create(order=order, product=product, name=pname,
                                             price=product.price if product else 0, qty=qty)
                order.recalc_total()
                day = timezone.make_aware(datetime.fromisoformat(date + "T10:30"))
                Order.objects.filter(pk=order.pk).update(created_at=day)

        User = get_user_model()
        if not User.objects.filter(username="admin").exists():
            User.objects.create_superuser("admin", "admin@example.com", "admin123")
            self.stdout.write("Created admin user  →  username: admin   password: admin123")

        self.stdout.write(self.style.SUCCESS(
            f"Store ready: {Product.objects.count()} products, {Category.objects.count()} categories, "
            f"{Banner.objects.count()} banners, {Order.objects.count()} orders."))
