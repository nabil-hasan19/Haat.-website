import json

from django.contrib.admin.views.decorators import staff_member_required
from django.db import transaction
from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.http import require_POST

from .models import Banner, Order, OrderItem, Product, StoreSettings


def store_data():
    """Everything the storefront JavaScript needs, as plain JSON-able data."""
    s = StoreSettings.load()
    return {
        "settings": {
            "name": s.name,
            "delivery": s.delivery_charge,
            "freeOver": s.free_delivery_over,
        },
        "banners": [
            {
                "id": b.pk, "title": b.title, "text": b.text, "btn": b.button_text,
                "icon": b.icon, "color": b.color, "img": b.image_src,
            }
            for b in Banner.objects.filter(is_active=True)
        ],
        "products": [p.to_dict() for p in Product.objects.select_related("category")],
    }


def index(request):
    data = store_data()
    products = data["products"]
    return render(request, "shop/index.html", {
        "store": StoreSettings.load(),
        "store_data": data,
        "product_count": len(products),
        "category_count": len({p["cat"] for p in products}),
    })


@require_POST
def checkout(request):
    """Create an order from the cart sent by the storefront.

    Prices, delivery and totals are calculated here on the server (never
    trusted from the browser) and stock is reduced inside a transaction.
    """
    try:
        payload = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid request."}, status=400)

    customer = str(payload.get("customer", "")).strip()
    phone = str(payload.get("phone", "")).strip()
    address = str(payload.get("address", "")).strip()
    payment = payload.get("payment", Order.Payment.COD)
    items = payload.get("items") or []

    if not (customer and phone and address):
        return JsonResponse({"error": "Please fill in your name, phone and address."}, status=400)
    if payment not in Order.Payment.values:
        payment = Order.Payment.COD
    if not items:
        return JsonResponse({"error": "Your cart is empty."}, status=400)

    settings = StoreSettings.load()
    with transaction.atomic():
        lines = []
        for item in items:
            try:
                pid, qty = int(item["id"]), int(item["qty"])
            except (KeyError, TypeError, ValueError):
                return JsonResponse({"error": "Invalid cart item."}, status=400)
            if qty < 1:
                continue
            product = Product.objects.select_for_update().filter(pk=pid).first()
            if product is None:
                return JsonResponse({"error": "A product in your cart no longer exists."}, status=400)
            if qty > product.stock:
                return JsonResponse(
                    {"error": f"Only {product.stock} of “{product.name}” left in stock."}, status=400)
            lines.append((product, qty))

        if not lines:
            return JsonResponse({"error": "Your cart is empty."}, status=400)

        subtotal = sum(p.price * q for p, q in lines)
        delivery = settings.delivery_for(subtotal)
        order = Order.objects.create(
            customer=customer, phone=phone, address=address, payment=payment,
            delivery=delivery, total=subtotal + delivery,
        )
        for product, qty in lines:
            OrderItem.objects.create(order=order, product=product, name=product.name,
                                     price=product.price, qty=qty)
            product.stock -= qty
            product.save(update_fields=["stock"])

    return JsonResponse({
        "order": {
            "id": order.code, "customer": order.customer, "phone": order.phone,
            "payment": order.payment, "total": order.total,
        },
        # fresh product data so the page shows the new stock levels
        "products": store_data()["products"],
    })


@staff_member_required
def export_data(request):
    """Download every product, banner, order and the settings as JSON (admin only)."""
    s = StoreSettings.load()
    data = store_data()
    data["settings"] = {
        "name": s.name, "tagline": s.tagline, "announce": s.announce, "phone": s.phone,
        "email": s.email, "delivery": s.delivery_charge, "freeOver": s.free_delivery_over,
    }
    data["banners"] = [
        {"id": b.pk, "title": b.title, "text": b.text, "btn": b.button_text, "icon": b.icon,
         "color": b.color, "img": b.image_src, "active": b.is_active}
        for b in Banner.objects.all()
    ]
    data["orders"] = [
        {
            "id": o.code, "date": o.created_at.date().isoformat(), "customer": o.customer,
            "phone": o.phone, "address": o.address, "payment": o.payment, "status": o.status,
            "items": [{"name": i.name, "price": i.price, "qty": i.qty} for i in o.items.all()],
            "delivery": o.delivery, "total": o.total,
        }
        for o in Order.objects.prefetch_related("items")
    ]
    response = JsonResponse(data, json_dumps_params={"indent": 2, "ensure_ascii": False})
    response["Content-Disposition"] = 'attachment; filename="haat-store-data.json"'
    return response
