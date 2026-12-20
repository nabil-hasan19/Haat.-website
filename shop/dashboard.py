"""Data for the Unfold admin dashboard (admin/index.html)."""
from django.db.models import Count, Sum
from django.urls import reverse

from .models import Order, Product

LOW_STOCK = 8
STATUS_VARIANTS = {
    "Pending": "warning",
    "Confirmed": "info",
    "Shipped": "primary",
    "Delivered": "success",
    "Cancelled": "danger",
}


def money(n):
    return f"৳{int(n or 0):,}"


def pending_orders_badge(request):
    n = Order.objects.filter(status=Order.Status.PENDING).count()
    return n or None


def dashboard_callback(request, context):
    orders = Order.objects.all()
    pending = orders.filter(status=Order.Status.PENDING).count()
    revenue = orders.exclude(status=Order.Status.CANCELLED).aggregate(s=Sum("total"))["s"] or 0
    low_stock = Product.objects.filter(stock__lte=LOW_STOCK).order_by("stock")

    stats = [
        {"icon": "inventory_2", "value": Product.objects.count(), "label": "Total products",
         "link": reverse("admin:shop_product_changelist")},
        {"icon": "receipt_long", "value": orders.count(), "label": f"Total orders ({pending} pending)",
         "link": reverse("admin:shop_order_changelist")},
        {"icon": "payments", "value": money(revenue), "label": "Total revenue (excl. cancelled)",
         "link": reverse("admin:shop_order_changelist")},
        {"icon": "warning", "value": low_stock.count(), "label": "Low / out of stock",
         "link": reverse("admin:shop_product_changelist") + "?stock_level=low"},
    ]

    cats = (Product.objects.values("category__name")
            .annotate(n=Count("id")).order_by("-n", "category__name"))
    biggest = max([c["n"] for c in cats] or [1])
    category_bars = [
        {"name": c["category__name"], "count": c["n"], "percent": round(c["n"] / biggest * 100)}
        for c in cats
    ]

    status_counts = dict(orders.values_list("status").annotate(n=Count("id")))
    order_status = [
        {"status": s.value, "count": status_counts.get(s.value, 0), "variant": STATUS_VARIANTS[s.value]}
        for s in Order.Status
    ]

    recent = orders.prefetch_related("items")[:5]
    recent_orders = {
        "headers": ["Order", "Customer", "Date", "Items", "Payment", "Total", "Status"],
        "rows": [
            [o.code, o.customer, o.created_at.strftime("%Y-%m-%d"), o.item_count,
             o.payment, money(o.total), o.status]
            for o in recent
        ],
    }

    context.update({
        "stats": stats,
        "category_bars": category_bars,
        "order_status": order_status,
        "low_stock": [
            {"name": p.name, "icon": p.icon, "stock": p.stock,
             "link": reverse("admin:shop_product_change", args=[p.pk])}
            for p in low_stock
        ],
        "recent_orders": recent_orders,
        "has_orders": orders.exists(),
    })
    return context
