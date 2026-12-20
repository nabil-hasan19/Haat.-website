"""The CMS: Django admin themed with Unfold."""
from django.contrib import admin, messages
from django.contrib.auth.admin import GroupAdmin as BaseGroupAdmin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import Group, User
from django.shortcuts import redirect
from django.utils.html import format_html
from unfold.admin import ModelAdmin, TabularInline
from unfold.decorators import action, display
from unfold.forms import AdminPasswordChangeForm, UserChangeForm, UserCreationForm
from unfold.widgets import UnfoldAdminColorInputWidget

from .dashboard import LOW_STOCK, STATUS_VARIANTS, money
from .models import Banner, Category, Order, OrderItem, Product, StoreSettings


admin.site.site_header = "Haat Admin"
admin.site.index_title = "Dashboard"


# ---------------------------------------------------------------------------
# Users & groups — re-registered so they use the Unfold look too
# ---------------------------------------------------------------------------
admin.site.unregister(User)
admin.site.unregister(Group)


@admin.register(User)
class UserAdmin(BaseUserAdmin, ModelAdmin):
    form = UserChangeForm
    add_form = UserCreationForm
    change_password_form = AdminPasswordChangeForm


@admin.register(Group)
class GroupAdmin(BaseGroupAdmin, ModelAdmin):
    pass


# ---------------------------------------------------------------------------
# Categories
# ---------------------------------------------------------------------------
@admin.register(Category)
class CategoryAdmin(ModelAdmin):
    list_display = ["name", "product_count"]
    search_fields = ["name"]

    @display(description="Products")
    def product_count(self, obj):
        return obj.products.count()


# ---------------------------------------------------------------------------
# Products
# ---------------------------------------------------------------------------
class StockLevelFilter(admin.SimpleListFilter):
    title = "stock level"
    parameter_name = "stock_level"

    def lookups(self, request, model_admin):
        return [("low", f"Low (≤ {LOW_STOCK}) or out"), ("out", "Out of stock"), ("ok", "In stock")]

    def queryset(self, request, queryset):
        if self.value() == "low":
            return queryset.filter(stock__lte=LOW_STOCK)
        if self.value() == "out":
            return queryset.filter(stock=0)
        if self.value() == "ok":
            return queryset.filter(stock__gt=LOW_STOCK)
        return queryset


@admin.register(Product)
class ProductAdmin(ModelAdmin):
    list_display = ["product", "price_display", "stock", "stock_status", "is_new", "featured", "rating"]
    list_display_links = ["product"]
    list_editable = ["stock", "is_new", "featured"]
    list_filter = ["category", StockLevelFilter, "is_new", "featured"]
    list_filter_submit = True
    search_fields = ["name", "category__name", "description"]
    list_per_page = 25
    autocomplete_fields = ["category"]
    readonly_fields = ["preview"]
    actions = ["mark_new", "unmark_new", "mark_featured", "unmark_featured"]
    fieldsets = [
        ("Product details", {"fields": ["name", "category", "description"]}),
        ("Price & stock", {"fields": [("price", "old_price"), ("stock", "rating")]}),
        ("Image & card style", {"fields": ["preview", "image", "image_url", ("icon", "color")]}),
        ("Visibility", {"fields": [("is_new", "featured")]}),
    ]

    def formfield_for_dbfield(self, db_field, request, **kwargs):
        if db_field.name == "color":
            kwargs["widget"] = UnfoldAdminColorInputWidget
        return super().formfield_for_dbfield(db_field, request, **kwargs)

    @display(description="Product", header=True, ordering="name")
    def product(self, obj):
        return [obj.name, obj.category.name, obj.icon,
                {"path": obj.image_src, "squared": True} if obj.image_src else None]

    @display(description="Price", ordering="price")
    def price_display(self, obj):
        if obj.discount:
            return format_html("<strong>{}</strong> <s style='opacity:.55'>{}</s> <small>-{}%</small>",
                               money(obj.price), money(obj.old_price), obj.discount)
        return format_html("<strong>{}</strong>", money(obj.price))

    @display(description="Stock status", label={"In stock": "success", "Low stock": "warning", "Out of stock": "danger"})
    def stock_status(self, obj):
        if obj.stock <= 0:
            return "Out of stock"
        return "Low stock" if obj.stock <= LOW_STOCK else "In stock"

    @display(description="Preview")
    def preview(self, obj):
        if not obj or not obj.pk:
            return "Save the product to see a preview."
        return format_html(
            '<div style="display:flex;gap:14px;align-items:center">{}<div><strong>{}</strong><br>{}</div></div>',
            obj.thumb_html(72), obj.name, money(obj.price),
        )

    @action(description="Show in New arrivals")
    def mark_new(self, request, queryset):
        self.message_user(request, f"{queryset.update(is_new=True)} product(s) added to New arrivals.")

    @action(description="Remove from New arrivals")
    def unmark_new(self, request, queryset):
        self.message_user(request, f"{queryset.update(is_new=False)} product(s) removed from New arrivals.")

    @action(description="Mark as featured")
    def mark_featured(self, request, queryset):
        self.message_user(request, f"{queryset.update(featured=True)} product(s) marked as featured.")

    @action(description="Remove featured")
    def unmark_featured(self, request, queryset):
        self.message_user(request, f"{queryset.update(featured=False)} product(s) un-featured.")


# ---------------------------------------------------------------------------
# Banners
# ---------------------------------------------------------------------------
@admin.register(Banner)
class BannerAdmin(ModelAdmin):
    list_display = ["banner", "button_text", "position", "is_active"]
    list_editable = ["position", "is_active"]
    list_filter = ["is_active"]
    search_fields = ["title", "text"]
    readonly_fields = ["preview"]
    fieldsets = [
        ("Content", {"fields": ["title", "text", "button_text"]}),
        ("Look", {"fields": ["preview", ("icon", "color"), "image", "image_url"]}),
        ("Placement", {"fields": [("position", "is_active")]}),
    ]

    def formfield_for_dbfield(self, db_field, request, **kwargs):
        if db_field.name == "color":
            kwargs["widget"] = UnfoldAdminColorInputWidget
        return super().formfield_for_dbfield(db_field, request, **kwargs)

    @display(description="Banner", header=True, ordering="title")
    def banner(self, obj):
        return [obj.title, obj.text, obj.icon,
                {"path": obj.image_src, "squared": True} if obj.image_src else None]

    @display(description="Preview")
    def preview(self, obj):
        if not obj or not obj.pk:
            return "Save the banner to see a preview."
        bg = f"background-color:{obj.color};"
        if obj.image_src:
            bg += (f"background-image:linear-gradient(90deg,rgba(0,0,0,.55),rgba(0,0,0,.1)),"
                   f"url('{obj.image_src}');background-size:cover;background-position:center;")
        return format_html(
            '<div style="{}color:#fff;border-radius:14px;padding:22px 24px;display:flex;gap:16px;'
            'align-items:center;max-width:620px"><span style="font-size:2.4rem">{}</span>'
            '<div><strong style="font-size:1.15rem">{}</strong><br>{}<br>'
            '<span style="display:inline-block;margin-top:8px;background:#f2a93b;color:#1b1b1b;'
            'padding:5px 12px;border-radius:99px;font-weight:700">{}</span></div></div>',
            bg, obj.icon, obj.title, obj.text, obj.button_text,
        )


# ---------------------------------------------------------------------------
# Orders
# ---------------------------------------------------------------------------
class OrderItemInline(TabularInline):
    model = OrderItem
    extra = 0
    fields = ["product", "name", "price", "qty", "line_total_display"]
    readonly_fields = ["line_total_display"]
    autocomplete_fields = ["product"]

    @display(description="Line total")
    def line_total_display(self, obj):
        return money(obj.line_total) if obj and obj.pk else "—"


@admin.register(Order)
class OrderAdmin(ModelAdmin):
    list_display = ["code", "customer_info", "created_at", "items_display", "payment", "total_display", "status_label"]
    list_display_links = ["code", "customer_info"]
    list_filter = ["status", "payment", "created_at"]
    list_filter_submit = True
    search_fields = ["code", "customer", "phone", "address"]
    date_hierarchy = "created_at"
    inlines = [OrderItemInline]
    readonly_fields = ["code", "created_at", "subtotal_display", "total_display"]
    actions = ["mark_confirmed", "mark_shipped", "mark_delivered", "mark_cancelled"]
    fieldsets = [
        ("Order", {"fields": [("code", "created_at"), "status"]}),
        ("Customer", {"fields": [("customer", "phone"), "address", "payment"]}),
        ("Amount", {"fields": [("subtotal_display", "delivery", "total_display")],
                    "description": "The total is recalculated from the items below when you save."}),
    ]

    def get_queryset(self, request):
        return super().get_queryset(request).prefetch_related("items")

    def save_related(self, request, form, formsets, change):
        super().save_related(request, form, formsets, change)
        form.instance.recalc_total()

    @display(description="Customer", header=True, ordering="customer")
    def customer_info(self, obj):
        initials = "".join(w[0] for w in obj.customer.split()[:2]).upper()
        return [obj.customer, f"{obj.phone} · {obj.address}", initials]

    @display(description="Items")
    def items_display(self, obj):
        return f"{obj.item_count} item(s)"

    @display(description="Subtotal")
    def subtotal_display(self, obj):
        return money(obj.subtotal) if obj.pk else "—"

    @display(description="Total", ordering="total")
    def total_display(self, obj):
        return format_html("<strong>{}</strong>", money(obj.total))

    @display(description="Status", ordering="status", label=STATUS_VARIANTS)
    def status_label(self, obj):
        return obj.status

    def _set_status(self, request, queryset, status):
        n = queryset.update(status=status)
        self.message_user(request, f"{n} order(s) marked as {status}.", messages.SUCCESS)

    @action(description="Mark as Confirmed")
    def mark_confirmed(self, request, queryset):
        self._set_status(request, queryset, Order.Status.CONFIRMED)

    @action(description="Mark as Shipped")
    def mark_shipped(self, request, queryset):
        self._set_status(request, queryset, Order.Status.SHIPPED)

    @action(description="Mark as Delivered")
    def mark_delivered(self, request, queryset):
        self._set_status(request, queryset, Order.Status.DELIVERED)

    @action(description="Mark as Cancelled")
    def mark_cancelled(self, request, queryset):
        self._set_status(request, queryset, Order.Status.CANCELLED)


# ---------------------------------------------------------------------------
# Store settings (single row)
# ---------------------------------------------------------------------------
@admin.register(StoreSettings)
class StoreSettingsAdmin(ModelAdmin):
    fieldsets = [
        ("Store information", {"fields": [("name", "tagline"), "announce"]}),
        ("Contact", {"fields": [("phone", "email")]}),
        ("Delivery rules", {"fields": [("delivery_charge", "free_delivery_over")]}),
    ]

    def has_add_permission(self, request):
        return not StoreSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

    def changelist_view(self, request, extra_context=None):
        obj = StoreSettings.load()
        return redirect("admin:shop_storesettings_change", obj.pk)
