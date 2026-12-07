from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from shop.models import Category, Product

DATA = {
    "Electronics": [("Wireless Earbuds", 1999, 25, "Bluetooth 5.3, 24-hour battery with case."),
                    ("Smart Watch", 3499, 12, "AMOLED display, heart-rate and sleep tracking."),
                    ("Power Bank 20000mAh", 1799, 40, "Fast charging, dual USB-C ports.")],
    "Fashion": [("Cotton Kurta", 899, 30, "Breathable pure cotton, relaxed fit."),
                ("Canvas Sneakers", 1299, 18, "Lightweight everyday sneakers."),
                ("Leather Wallet", 599, 50, "Slim bifold with six card slots.")],
    "Home & Kitchen": [("Steel Water Bottle", 449, 60, "1 litre, keeps drinks cold for 24 hours."),
                       ("Non-stick Cookware Set", 2499, 9, "3-piece induction-friendly set."),
                       ("Ceramic Mug Set", 699, 35, "Set of four, microwave safe.")],
}

class Command(BaseCommand):
    help = "Create sample categories, products and an admin user."

    def handle(self, *a, **k):
        for cat, items in DATA.items():
            c, _ = Category.objects.get_or_create(name=cat, defaults={"description": f"Shop {cat.lower()}"})
            for name, price, stock, desc in items:
                Product.objects.get_or_create(name=name, defaults={
                    "category": c, "price": price, "stock": stock, "description": desc,
                    "image_url": f"https://picsum.photos/seed/{name.replace(' ', '')}/600/600"})
        if not User.objects.filter(username="admin").exists():
            User.objects.create_superuser("admin", "admin@example.com", "Admin@12345")
        self.stdout.write(self.style.SUCCESS("Seeded. Admin login: admin / Admin@12345"))
