"""
Django settings for the Haat e-commerce lab project.
Storefront: shop app (templates + static).  CMS: Django admin themed with Unfold.
"""
from pathlib import Path

from django.templatetags.static import static
from django.urls import reverse_lazy

BASE_DIR = Path(__file__).resolve().parent.parent

# Lab project settings — do not use this key / DEBUG in production.
SECRET_KEY = "django-insecure-haat-lab-project-change-me-47^&*$j15^jehd*s9b4nd"
DEBUG = True
ALLOWED_HOSTS = ["*"]

INSTALLED_APPS = [
    # Unfold must come before django.contrib.admin
    "unfold",
    "unfold.contrib.filters",
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "django.contrib.humanize",
    "shop",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "haat.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],  # project-level overrides (admin dashboard)
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "haat.wsgi.application"

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",
    }
}

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "Asia/Dhaka"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# ---------------------------------------------------------------------------
# Unfold admin (the CMS)
# ---------------------------------------------------------------------------
UNFOLD = {
    "SITE_TITLE": "Haat Admin",
    "SITE_HEADER": "Haat.",
    "SITE_SUBHEADER": "Store CMS",
    "SITE_URL": "/",
    "SITE_SYMBOL": "storefront",
    "SITE_FAVICONS": [
        {"rel": "icon", "type": "image/svg+xml", "href": lambda request: static("shop/favicon.svg")},
    ],
    "SHOW_HISTORY": True,
    "SHOW_VIEW_ON_SITE": True,
    "DASHBOARD_CALLBACK": "shop.dashboard.dashboard_callback",
    "COLORS": {
        # Haat teal (#0f4c4a family) as the primary colour
        "primary": {
            "50": "#effaf8",
            "100": "#d7f2ee",
            "200": "#b0e4dc",
            "300": "#7fcfc4",
            "400": "#4db3a7",
            "500": "#2e978c",
            "600": "#1f7a72",
            "700": "#18625c",
            "800": "#134f4b",
            "900": "#0f4c4a",
            "950": "#082d2c",
        },
    },
    "SIDEBAR": {
        "show_search": True,
        "show_all_applications": False,
        "navigation": [
            {
                "title": "Store",
                "separator": True,
                "items": [
                    {"title": "Dashboard", "icon": "dashboard", "link": reverse_lazy("admin:index")},
                    {"title": "Products", "icon": "inventory_2", "link": reverse_lazy("admin:shop_product_changelist")},
                    {"title": "Categories", "icon": "category", "link": reverse_lazy("admin:shop_category_changelist")},
                    {"title": "Banners & offers", "icon": "view_carousel", "link": reverse_lazy("admin:shop_banner_changelist")},
                    {
                        "title": "Orders",
                        "icon": "receipt_long",
                        "link": reverse_lazy("admin:shop_order_changelist"),
                        "badge": "shop.dashboard.pending_orders_badge",
                    },
                    {"title": "Store settings", "icon": "settings", "link": reverse_lazy("admin:shop_storesettings_changelist")},
                ],
            },
            {
                "title": "Tools",
                "separator": True,
                "items": [
                    {"title": "View storefront", "icon": "open_in_new", "link": "/"},
                    {"title": "Export store data (JSON)", "icon": "download", "link": reverse_lazy("export_data")},
                ],
            },
            {
                "title": "Users & access",
                "separator": True,
                "collapsible": True,
                "items": [
                    {"title": "Users", "icon": "person", "link": reverse_lazy("admin:auth_user_changelist")},
                    {"title": "Groups", "icon": "group", "link": reverse_lazy("admin:auth_group_changelist")},
                ],
            },
        ],
    },
}

LOGIN_URL = "admin:login"
LOGIN_REDIRECT_URL = "admin:index"
