<<<<<<< HEAD
# Haat — E-Commerce Shopping Website (Django)

A responsive e-commerce website built with **Django**, using **Unfold** as the admin panel / CMS.

**Project by:** Nabil Hasan

## How to run

**Windows, one click:** double-click `run.bat`. It sets up everything and starts the server.

**Manually:**
```bash
python -m venv .venv
.venv\Scripts\activate            # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_store       # sample products, banners, orders + admin user
python manage.py runserver
```

- Storefront: http://127.0.0.1:8000/
- Admin (CMS): http://127.0.0.1:8000/admin/ (username `admin`, password `admin123`)

To reset the store to the sample data: `python manage.py seed_store --reset`

## Storefront features
- Promotional banner slider (auto-play, arrows, dots), managed from the CMS
- New arrivals section
- All products with live search, category filters and sorting (featured, newest, price, name, rating)
- Product details popup with rating, stock status and quantity picker
- Wishlist (heart button)
- Cart drawer with quantity controls, delivery charge and free-delivery progress
- Checkout (name, phone, address, Cash on Delivery / bKash / Nagad / Card) that **saves a real order in the database**
- Fully responsive: mobile, tablet and desktop

## Admin panel (Unfold CMS)
- **Dashboard:** total products, orders, revenue, low-stock count, products by category, low-stock alert, orders by status, recent orders
- **Products:** search, filters (category, stock level, new, featured), edit stock and flags inline, image upload or image URL, emoji icon, card colour, live preview, bulk actions
- **Categories:** add and rename product categories
- **Banners & offers:** homepage slider banners with preview, order (position) and show/hide
- **Orders:** filter by status, payment and date; change status one by one or in bulk; edit order items (the total is recalculated automatically); a badge shows pending orders
- **Store settings:** store name, tagline, announcement bar, contact phone and email, delivery charge, free-delivery limit
- **Export store data (JSON)**, plus users & groups

## How it works
| Part | Where |
|---|---|
| Models: `StoreSettings`, `Category`, `Product`, `Banner`, `Order`, `OrderItem` | `shop/models.py` |
| Storefront page, checkout API, JSON export | `shop/views.py`, `haat/urls.py` |
| Storefront template / CSS / JS | `shop/templates/shop/index.html`, `shop/static/shop/` |
| Unfold admin configuration | `shop/admin.py`, `UNFOLD` in `haat/settings.py` |
| Admin dashboard | `shop/dashboard.py`, `templates/admin/index.html` |
| Sample data command | `shop/management/commands/seed_store.py` |

- Products, banners and settings come from the database. Django renders them into the page as JSON, so search, filtering and sorting happen instantly in the browser.
- The cart and wishlist are kept in the browser (`localStorage`).
- At checkout the cart is sent to `/api/checkout/`. Django re-checks stock, calculates prices, delivery and total on the server, saves the order and reduces stock, all inside one database transaction.
- Any change made in the admin appears on the storefront on the next page load.

The original plain HTML/CSS/JS version (`index.html`, `style.css`, `script.js` in this folder) is kept as the design reference.
=======
# Haat.-website
>>>>>>> a09ed940df6b7f2bd89bfc00eab2570cbd8675b6
