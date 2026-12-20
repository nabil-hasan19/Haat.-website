from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils.html import format_html

DEFAULT_PRODUCT_ICON = "🛍️"
DEFAULT_BANNER_ICON = "🎉"


class StoreSettings(models.Model):
    """Single row that holds store-wide settings (edited from the CMS)."""

    name = models.CharField("Store name", max_length=60, default="Haat")
    tagline = models.CharField(max_length=160, blank=True, default="Modern online shopping, made simple.")
    announce = models.CharField("Announcement bar text", max_length=200, blank=True)
    phone = models.CharField("Contact phone", max_length=40, blank=True, default="+880 1700-000000")
    email = models.EmailField("Contact email", blank=True, default="support@haat.com.bd")
    delivery_charge = models.PositiveIntegerField("Delivery charge (৳)", default=60)
    free_delivery_over = models.PositiveIntegerField("Free delivery over (৳)", default=2000)

    class Meta:
        verbose_name = "Store settings"
        verbose_name_plural = "Store settings"

    def __str__(self):
        return f"{self.name} settings"

    def save(self, *args, **kwargs):
        self.pk = 1  # always one row
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def delivery_for(self, subtotal):
        if subtotal <= 0 or subtotal >= self.free_delivery_over:
            return 0
        return self.delivery_charge


class Category(models.Model):
    name = models.CharField(max_length=60, unique=True)

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "Categories"

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField("Product name", max_length=120)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    price = models.PositiveIntegerField("Price (৳)", validators=[MinValueValidator(1)])
    old_price = models.PositiveIntegerField("Old price (৳)", default=0, blank=True,
                                            help_text="Optional. If higher than the price, a discount badge is shown.")
    stock = models.PositiveIntegerField("Stock quantity", default=20)
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=4.5,
                                 validators=[MinValueValidator(0), MaxValueValidator(5)])
    image = models.ImageField(upload_to="products/", blank=True,
                              help_text="Upload a picture, or use an image URL below.")
    image_url = models.URLField("Image URL", blank=True, max_length=500)
    icon = models.CharField("Icon (emoji)", max_length=8, default=DEFAULT_PRODUCT_ICON,
                            help_text="Shown when there is no image.")
    color = models.CharField("Card background colour", max_length=7, default="#dff1ef")
    description = models.TextField(blank=True)
    is_new = models.BooleanField("Show in “New arrivals”", default=False)
    featured = models.BooleanField("Featured product", default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return self.name

    def get_absolute_url(self):
        return f"/#product-{self.pk}"

    @property
    def image_src(self):
        if self.image:
            return self.image.url
        return self.image_url

    @property
    def discount(self):
        if self.old_price and self.old_price > self.price:
            return round((1 - self.price / self.old_price) * 100)
        return 0

    def to_dict(self):
        return {
            "id": self.pk,
            "name": self.name,
            "cat": self.category.name,
            "price": self.price,
            "old": self.old_price,
            "stock": self.stock,
            "rating": float(self.rating),
            "icon": self.icon or DEFAULT_PRODUCT_ICON,
            "color": self.color,
            "img": self.image_src,
            "isNew": self.is_new,
            "featured": self.featured,
            "desc": self.description,
        }

    def thumb_html(self, size=40):
        style = f"width:{size}px;height:{size}px;border-radius:8px;object-fit:cover;"
        if self.image_src:
            return format_html('<img src="{}" style="{}" alt="">', self.image_src, style)
        return format_html(
            '<span style="{}display:inline-grid;place-items:center;background:{};font-size:{}px">{}</span>',
            style, self.color, size // 2, self.icon,
        )


class Banner(models.Model):
    title = models.CharField("Headline", max_length=120)
    text = models.CharField("Supporting text", max_length=240, blank=True)
    button_text = models.CharField(max_length=40, default="Shop now")
    icon = models.CharField("Icon (emoji)", max_length=8, default=DEFAULT_BANNER_ICON)
    color = models.CharField("Background colour", max_length=7, default="#0f4c4a")
    image = models.ImageField(upload_to="banners/", blank=True)
    image_url = models.URLField("Background image URL", blank=True, max_length=500)
    position = models.PositiveIntegerField(default=0, help_text="Lower numbers show first.")
    is_active = models.BooleanField("Show on homepage", default=True)

    class Meta:
        ordering = ["position", "id"]
        verbose_name = "Banner"
        verbose_name_plural = "Banners & offers"

    def __str__(self):
        return self.title

    @property
    def image_src(self):
        if self.image:
            return self.image.url
        return self.image_url


class Order(models.Model):
    class Status(models.TextChoices):
        PENDING = "Pending"
        CONFIRMED = "Confirmed"
        SHIPPED = "Shipped"
        DELIVERED = "Delivered"
        CANCELLED = "Cancelled"

    class Payment(models.TextChoices):
        COD = "Cash on Delivery", "Cash on Delivery"
        BKASH = "bKash", "bKash"
        NAGAD = "Nagad", "Nagad"
        CARD = "Card", "Card"

    code = models.CharField("Order ID", max_length=20, unique=True, editable=False)
    customer = models.CharField("Customer name", max_length=120)
    phone = models.CharField(max_length=20)
    address = models.TextField("Delivery address")
    payment = models.CharField(max_length=20, choices=Payment.choices, default=Payment.COD)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    delivery = models.PositiveIntegerField("Delivery charge (৳)", default=0)
    total = models.PositiveIntegerField("Total (৳)", default=0)
    created_at = models.DateTimeField("Date", auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return self.code or "New order"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if not self.code:
            self.code = f"ORD-{1000 + self.pk}"
            super().save(update_fields=["code"])

    @property
    def subtotal(self):
        return sum(i.line_total for i in self.items.all())

    @property
    def item_count(self):
        return sum(i.qty for i in self.items.all())

    def recalc_total(self):
        self.total = self.subtotal + self.delivery
        self.save(update_fields=["total"])


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, blank=True)
    name = models.CharField(max_length=120, blank=True,
                            help_text="Product name at the time of order (filled automatically).")
    price = models.PositiveIntegerField("Unit price (৳)", null=True, blank=True,
                                        help_text="Leave empty to use the product's current price.")
    qty = models.PositiveIntegerField("Quantity", default=1, validators=[MinValueValidator(1)])

    def __str__(self):
        return f"{self.name} × {self.qty}"

    def save(self, *args, **kwargs):
        if self.product:
            if not self.name:
                self.name = self.product.name
            if self.price is None:
                self.price = self.product.price
        super().save(*args, **kwargs)

    @property
    def line_total(self):
        return (self.price or 0) * (self.qty or 0)
