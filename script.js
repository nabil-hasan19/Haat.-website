/* ============================================================
   Haat — E-Commerce Shopping Website
   Plain JavaScript. Data lives in localStorage so the admin
   panel and the storefront always stay in sync without a
   backend. Later, load/save can be swapped for API calls.
   ============================================================ */

/* ---------- Sample data (used on first visit / reset) ---------- */
const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const SAMPLE = {
  settings: {
    name: "Haat",
    tagline: "Modern online shopping, made simple.",
    announce: "🎉 Winter Sale is live — up to 40% off + free delivery on orders over ৳2,000",
    phone: "+880 1700-000000",
    email: "support@haat.com.bd",
    delivery: 60,
    freeOver: 2000,
    password: "admin123",
  },
  banners: [
    { id: 1, title: "Winter Sale: up to 40% off", text: "Fashion, electronics and home essentials at their lowest prices of the season.", btn: "Shop the sale", icon: "🧥", color: "#0f4c4a", img: img("photo-1441986300917-64674bd600d8") },
    { id: 2, title: "New tech just landed", text: "Smart watches, headphones and speakers — with free delivery over ৳2,000.", btn: "Explore electronics", icon: "⌚", color: "#3b2f63", img: img("photo-1498049794561-7780e7231661") },
    { id: 3, title: "Home refresh week", text: "Lamps, mugs, chairs and bottles to make your space feel new again.", btn: "Refresh your home", icon: "🏠", color: "#9a5a12", img: img("photo-1586023492125-27b2c045efd7") },
  ],
  products: [
    { id: 1,  name: "Wireless Headphones", cat: "Electronics", price: 3200, old: 4000, stock: 24, rating: 4.8, icon: "🎧", color: "#dff1ef", img: img("photo-1505740420928-5e560c06d30e"), isNew: true,  featured: true,  desc: "Bluetooth 5.3, 30-hour battery, soft ear cushions and clear noise isolation for music and calls." },
    { id: 2,  name: "Smart Watch Series 8", cat: "Electronics", price: 5500, old: 6500, stock: 18, rating: 4.7, icon: "⌚", color: "#e8e4f5", img: img("photo-1523275335684-37898b6baf30"), isNew: true,  featured: true,  desc: "Heart-rate and sleep tracking, step counter, call notifications and up to 7 days of battery." },
    { id: 3,  name: "Premium Cotton Panjabi", cat: "Fashion", price: 1800, old: 2400, stock: 40, rating: 4.9, icon: "👘", color: "#fbe9d0", img: img("photo-1596755094514-f87e34085b2c"), isNew: true,  featured: true,  desc: "Soft breathable cotton with neat stitching — perfect for Eid, festivals and formal days." },
    { id: 4,  name: "Running Shoes", cat: "Fashion", price: 2900, old: 3500, stock: 15, rating: 4.6, icon: "👟", color: "#fde0dc", img: img("photo-1542291026-7eec264c27ff"), isNew: false, featured: true,  desc: "Lightweight breathable mesh with a cushioned sole, built for daily runs and long walks." },
    { id: 5,  name: "Leather Backpack", cat: "Fashion", price: 2400, old: 0,    stock: 12, rating: 4.7, icon: "🎒", color: "#eadfce", img: img("photo-1553062407-98eeb64c6a62"), isNew: true,  featured: false, desc: "Fits a 15-inch laptop with padded protection, water-resistant lining and anti-theft pocket." },
    { id: 6,  name: "Ceramic Mug Set (4 pcs)", cat: "Home", price: 950, old: 1200, stock: 35, rating: 4.5, icon: "☕", color: "#f6ecd4", img: img("photo-1514228742587-6b1558fcca3d"), isNew: false, featured: false, desc: "Set of 4 microwave-safe ceramic mugs with a smooth matte finish." },
    { id: 7,  name: "Modern Table Lamp", cat: "Home", price: 1400, old: 0,    stock: 9,  rating: 4.6, icon: "💡", color: "#fff3c4", img: img("photo-1507473885765-e6ed057f782c"), isNew: false, featured: false, desc: "Warm LED light with adjustable brightness — ideal for study desks and bedside tables." },
    { id: 8,  name: "Bluetooth Speaker", cat: "Electronics", price: 2100, old: 2600, stock: 21, rating: 4.7, icon: "🔊", color: "#d9ecf7", img: img("photo-1608043152269-423dbba4e7e1"), isNew: false, featured: true,  desc: "Waterproof body, 12-hour playtime and deep, room-filling bass." },
    { id: 9,  name: "Story Book Bundle", cat: "Books", price: 780, old: 0,    stock: 28, rating: 4.9, icon: "📚", color: "#e2f0d9", img: img("photo-1544716278-ca5e3f4abd8c"), isNew: true,  featured: false, desc: "Five bestselling novels in one value pack — a perfect gift for book lovers." },
    { id: 10, name: "Study Notebook Pack (6 pcs)", cat: "Books", price: 320, old: 400, stock: 60, rating: 4.4, icon: "📓", color: "#f3e0ef", img: img("photo-1531346878377-a5be20888e57"), isNew: false, featured: false, desc: "Pack of 6 ruled notebooks, 200 smooth pages each. Great for school and university." },
    { id: 11, name: "Polarized Sunglasses", cat: "Fashion", price: 1100, old: 1500, stock: 26, rating: 4.5, icon: "🕶️", color: "#dde3ea", img: img("photo-1572635196237-14b3f281503f"), isNew: false, featured: false, desc: "UV400 protection with a polarized lens and a lightweight, comfortable frame." },
    { id: 12, name: "Insulated Steel Bottle", cat: "Home", price: 650, old: 0,    stock: 44, rating: 4.8, icon: "🧴", color: "#d6f0f0", img: img("photo-1602143407151-7111542de6e8"), isNew: true,  featured: false, desc: "Keeps drinks cold for 24 hours or hot for 12. Leak-proof, BPA-free, 750ml." },
    { id: 13, name: "Mechanical Keyboard", cat: "Electronics", price: 3800, old: 4500, stock: 7,  rating: 4.8, icon: "⌨️", color: "#e4e7f5", img: img("photo-1587829741301-dc798b83add3"), isNew: true,  featured: true,  desc: "Hot-swappable switches, RGB backlight and a solid aluminium frame for work and gaming." },
    { id: 14, name: "French Perfume 50ml", cat: "Beauty", price: 1950, old: 2600, stock: 16, rating: 4.6, icon: "🌸", color: "#fbe4ec", img: img("photo-1541643600914-78b084683601"), isNew: false, featured: false, desc: "Long-lasting floral fragrance with notes of jasmine, vanilla and sandalwood." },
    { id: 15, name: "Vitamin C Face Serum", cat: "Beauty", price: 850, old: 1100, stock: 32, rating: 4.7, icon: "✨", color: "#fff0d6", img: img("photo-1620916566398-39f1143ab7be"), isNew: true,  featured: false, desc: "Brightening vitamin C serum for an even, healthy glow. Suitable for all skin types." },
    { id: 16, name: "Comfort Lounge Chair", cat: "Home", price: 8900, old: 11500, stock: 5, rating: 4.9, icon: "🪑", color: "#e8ded2", img: img("photo-1592078615290-033ee584e267"), isNew: false, featured: true,  desc: "Ergonomic lounge chair with premium fabric and solid wooden legs." },
  ],
  orders: [
    { id: "ORD-1001", date: "2026-12-13", customer: "Tanvir Rahman", phone: "01712345678", address: "Mirpur 10, Dhaka", payment: "Cash on Delivery", status: "Delivered",
      items: [{ name: "Wireless Headphones", price: 3200, qty: 1 }], delivery: 0, total: 3200 },
    { id: "ORD-1002", date: "2026-12-14", customer: "Farhana Akter", phone: "01898765432", address: "Uttara Sector 7, Dhaka", payment: "bKash", status: "Shipped",
      items: [{ name: "Premium Cotton Panjabi", price: 1800, qty: 2 }, { name: "Ceramic Mug Set (4 pcs)", price: 950, qty: 1 }], delivery: 0, total: 4550 },
    { id: "ORD-1003", date: "2026-12-15", customer: "Ariful Islam", phone: "01911223344", address: "Dhanmondi 27, Dhaka", payment: "Cash on Delivery", status: "Pending",
      items: [{ name: "Study Notebook Pack (6 pcs)", price: 320, qty: 2 }], delivery: 60, total: 700 },
  ],
};

/* ---------- State: load from localStorage, else sample data ---------- */
const DB_KEY = "haat-store-v1";
let db;
try { db = JSON.parse(localStorage.getItem(DB_KEY)) || structuredClone(SAMPLE); }
catch { db = structuredClone(SAMPLE); }
if (!db.settings || !db.products) db = structuredClone(SAMPLE);

let cart = JSON.parse(localStorage.getItem("haat-cart") || "[]");       // [{id, qty}]
let wishlist = JSON.parse(localStorage.getItem("haat-wishlist") || "[]"); // [id]
let activeCat = "All";
let slide = 0, slideTimer = null;
let detailQty = 1;

const $ = (s) => document.querySelector(s);
const money = (n) => "৳" + Number(n || 0).toLocaleString("en-US");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const productById = (id) => db.products.find((p) => p.id === Number(id));

function save() { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
function saveCart() { localStorage.setItem("haat-cart", JSON.stringify(cart)); }
function saveWishlist() { localStorage.setItem("haat-wishlist", JSON.stringify(wishlist)); }

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ============================================================
   STOREFRONT
   ============================================================ */
function applySettings() {
  const s = db.settings;
  document.title = `${s.name} — E-Commerce Shopping Website`;
  $("#announce").textContent = s.announce;
  $("#logo").innerHTML = `${esc(s.name)}<span>.</span>`;
  $("#footLogo").innerHTML = `${esc(s.name)}<span>.</span>`;
  $("#adminLogo").innerHTML = `${esc(s.name)}<span>.</span>`;
  $("#footName").textContent = s.name;
  $("#footTagline").textContent = s.tagline;
  $("#contactPhone").textContent = s.phone;
  $("#contactEmail").textContent = s.email;
  $("#footDelivery").textContent = `Free delivery on orders over ${money(s.freeOver)}.`;
  $("#statProducts").textContent = db.products.length;
  $("#statCats").textContent = new Set(db.products.map((p) => p.cat)).size;
}

/* ----- Banner slider ----- */
function renderBanners() {
  const banners = db.banners;
  $("#slides").innerHTML = banners.map((b) => `
    <div class="slide" style="background-color:${esc(b.color)};${b.img ? `background-image:url('${esc(b.img)}')` : ""}">
      <div><h1>${esc(b.title)}</h1><p>${esc(b.text)}</p><a href="#shop" class="btn">${esc(b.btn || "Shop now")}</a></div>
      <div class="art" aria-hidden="true">${esc(b.icon || "🎉")}</div>
    </div>`).join("");
  $("#dots").innerHTML = banners.map((_, i) => `<button data-i="${i}" aria-label="Offer ${i + 1}"></button>`).join("");
  document.querySelector(".hero").style.display = banners.length ? "" : "none";
  goTo(0);
}
function goTo(i) {
  if (!db.banners.length) return;
  slide = (i + db.banners.length) % db.banners.length;
  $("#slides").style.transform = `translateX(-${slide * 100}%)`;
  document.querySelectorAll("#dots button").forEach((d, k) => d.classList.toggle("on", k === slide));
  clearInterval(slideTimer);
  slideTimer = setInterval(() => goTo(slide + 1), 5000);
}
$("#prev").onclick = () => goTo(slide - 1);
$("#next").onclick = () => goTo(slide + 1);
$("#dots").onclick = (e) => { if (e.target.dataset.i !== undefined) goTo(+e.target.dataset.i); };

/* ----- Product cards ----- */
function thumbHTML(p) {
  return p.img
    ? `<img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" onerror="this.remove()">`
    : `<span aria-hidden="true">${esc(p.icon || "🛍️")}</span>`;
}
function stars(rating) {
  const full = Math.round(rating || 0);
  return `<span class="stars">${"★".repeat(full)}${"☆".repeat(5 - full)} <small>${Number(rating || 0).toFixed(1)}</small></span>`;
}
function cardHTML(p, i = 0) {
  const discount = p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0;
  const badge = p.stock <= 0 ? `<span class="badge out">Out of stock</span>`
    : discount ? `<span class="badge">-${discount}% OFF</span>`
    : p.isNew ? `<span class="badge new">New</span>` : "";
  const wished = wishlist.includes(p.id);
  const stockNote = p.stock <= 0 ? `<span class="stock-note low">Currently unavailable</span>`
    : p.stock <= 8 ? `<span class="stock-note low">Only ${p.stock} left in stock</span>`
    : `<span class="stock-note">In stock</span>`;
  return `
  <article class="card" style="animation-delay:${Math.min(i, 10) * 45}ms">
    <div class="thumb" style="background:${esc(p.color || "#eef3f2")}" data-view="${p.id}">
      ${badge}
      <button class="wish ${wished ? "on" : ""}" data-wish="${p.id}" aria-label="Toggle wishlist" title="Wishlist">${wished ? "♥" : "♡"}</button>
      ${thumbHTML(p)}
    </div>
    <div class="info">
      <span class="cat">${esc(p.cat)}</span>
      <h3 data-view="${p.id}">${esc(p.name)}</h3>
      ${stars(p.rating)}
      ${stockNote}
      <div class="price">${money(p.price)}${p.old > p.price ? `<s>${money(p.old)}</s>` : ""}</div>
      <button class="add" data-add="${p.id}" ${p.stock <= 0 ? "disabled" : ""}>${p.stock <= 0 ? "Out of stock" : "Add to cart"}</button>
    </div>
  </article>`;
}

function renderFilters() {
  const cats = ["All", ...new Set(db.products.map((p) => p.cat))];
  if (!cats.includes(activeCat)) activeCat = "All";
  $("#filters").innerHTML = cats.map((c) =>
    `<button class="${c === activeCat ? "on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  $("#catList").innerHTML = cats.slice(1).map((c) => `<option value="${esc(c)}">`).join("");
}

function visibleProducts() {
  const q = $("#search").value.trim().toLowerCase();
  let list = db.products.filter((p) =>
    (activeCat === "All" || p.cat === activeCat) &&
    (p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q) || (p.desc || "").toLowerCase().includes(q)));
  const sort = $("#sort").value;
  const by = {
    featured: (a, b) => (b.featured - a.featured) || (b.rating - a.rating),
    new: (a, b) => (b.isNew - a.isNew) || (b.id - a.id),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name),
    rating: (a, b) => b.rating - a.rating,
  };
  return list.sort(by[sort] || by.featured);
}

function renderProducts() {
  const list = visibleProducts();
  $("#grid").innerHTML = list.map(cardHTML).join("");
  $("#empty").hidden = list.length > 0;
  $("#resultCount").textContent = `Showing ${list.length} of ${db.products.length} products${activeCat !== "All" ? ` in ${activeCat}` : ""}`;
  const fresh = db.products.filter((p) => p.isNew).slice(0, 8);
  $("#newGrid").innerHTML = fresh.length ? fresh.map(cardHTML).join("")
    : `<p class="muted">No new arrivals right now — check back soon.</p>`;
}

$("#filters").onclick = (e) => {
  if (!e.target.dataset.cat) return;
  activeCat = e.target.dataset.cat;
  renderFilters(); renderProducts();
};
$("#search").oninput = renderProducts;
$("#sort").onchange = renderProducts;
$("#clearFilters").onclick = () => {
  $("#search").value = ""; activeCat = "All";
  renderFilters(); renderProducts();
};

/* ----- Wishlist ----- */
function toggleWish(id) {
  id = Number(id);
  if (wishlist.includes(id)) { wishlist = wishlist.filter((x) => x !== id); toast("Removed from wishlist"); }
  else { wishlist.push(id); toast("Added to wishlist ♥"); }
  saveWishlist(); renderProducts(); renderWishCount();
}
function renderWishCount() { $("#wishCount").textContent = wishlist.length; }
$("#wishBtn").onclick = () => {
  if (!wishlist.length) return toast("Your wishlist is empty — tap ♡ on any product");
  const names = wishlist.map((id) => productById(id)?.name).filter(Boolean);
  toast(`Wishlist: ${names.join(", ")}`);
};

/* ----- Product details ----- */
function showDetail(id) {
  const p = productById(id);
  if (!p) return;
  detailQty = 1;
  $("#detailBody").innerHTML = `
    <div class="detail">
      <div class="thumb" style="background:${esc(p.color || "#eef3f2")}">${thumbHTML(p)}</div>
      <div>
        <span class="cat">${esc(p.cat)}</span>
        <h3>${esc(p.name)}</h3>
        ${stars(p.rating)}
        <div class="price">${money(p.price)}${p.old > p.price ? `<s>${money(p.old)}</s>` : ""}</div>
        <p class="desc">${esc(p.desc || "No description available.")}</p>
        <p class="stock-note ${p.stock <= 8 ? "low" : ""}">${p.stock > 0 ? `${p.stock} available in stock` : "Out of stock"}</p>
        <div class="detail-actions" style="margin-top:16px">
          <div class="qty-picker">
            <button id="dDec" aria-label="Decrease quantity">−</button><span id="dQty">1</span>
            <button id="dInc" aria-label="Increase quantity">+</button>
          </div>
          <button class="btn" id="dAdd" ${p.stock <= 0 ? "disabled" : ""}>Add to cart</button>
          <button class="btn ghost" data-wish="${p.id}">${wishlist.includes(p.id) ? "♥ Wishlisted" : "♡ Wishlist"}</button>
        </div>
      </div>
    </div>`;
  $("#dDec").onclick = () => { detailQty = Math.max(1, detailQty - 1); $("#dQty").textContent = detailQty; };
  $("#dInc").onclick = () => { detailQty = Math.min(p.stock || 1, detailQty + 1); $("#dQty").textContent = detailQty; };
  $("#dAdd").onclick = () => { addToCart(p.id, detailQty); $("#detail").close(); openCart(); };
  $("#detail").showModal();
}

/* ----- Cart ----- */
function addToCart(id, qty = 1) {
  const p = productById(id);
  if (!p || p.stock <= 0) return toast("Sorry, this product is out of stock");
  const item = cart.find((c) => c.id === p.id);
  const next = (item ? item.qty : 0) + qty;
  if (next > p.stock) return toast(`Only ${p.stock} available in stock`);
  item ? (item.qty = next) : cart.push({ id: p.id, qty });
  saveCart(); renderCart();
  toast(`${p.name} added to cart 🛒`);
}
function cartTotals() {
  const subtotal = cart.reduce((sum, c) => sum + (productById(c.id)?.price || 0) * c.qty, 0);
  const delivery = subtotal === 0 || subtotal >= db.settings.freeOver ? 0 : db.settings.delivery;
  return { subtotal, delivery, total: subtotal + delivery };
}
function renderCart() {
  cart = cart.filter((c) => productById(c.id));
  $("#cartCount").textContent = cart.reduce((s, c) => s + c.qty, 0);
  const { subtotal, delivery, total } = cartTotals();
  $("#cartItems").innerHTML = cart.length ? cart.map((c) => {
    const p = productById(c.id);
    return `
    <div class="row">
      <div class="mini" style="background:${esc(p.color || "#eef3f2")}">${thumbHTML(p)}</div>
      <div>
        <strong>${esc(p.name)}</strong>
        <div class="cat">${money(p.price)} each</div>
        <div class="qty">
          <button data-dec="${p.id}" aria-label="Decrease">−</button>${c.qty}
          <button data-inc="${p.id}" aria-label="Increase">+</button>
          <strong>${money(p.price * c.qty)}</strong>
        </div>
      </div>
      <button class="rm" data-rm="${p.id}">Remove</button>
    </div>`;
  }).join("") : `<div class="empty" style="border:0"><p class="empty-icon">🛒</p><h3>Your cart is empty</h3><p>Add something you like from the shop.</p></div>`;
  $("#subTotal").textContent = money(subtotal);
  $("#deliveryFee").textContent = delivery === 0 ? (subtotal ? "FREE" : money(0)) : money(delivery);
  $("#total").textContent = money(total);
  $("#freeNote").textContent = !subtotal ? ""
    : delivery === 0 ? "🎉 You unlocked FREE delivery!"
    : `Add ${money(db.settings.freeOver - subtotal)} more for free delivery`;
}
$("#cartItems").onclick = (e) => {
  const d = e.target.dataset;
  if (d.inc) { const it = cart.find((c) => c.id == d.inc); if (it.qty < productById(it.id).stock) it.qty++; else toast("No more stock available"); }
  if (d.dec) { const it = cart.find((c) => c.id == d.dec); it.qty--; if (it.qty < 1) cart = cart.filter((c) => c !== it); }
  if (d.rm) cart = cart.filter((c) => c.id != d.rm);
  if (d.inc || d.dec || d.rm) { saveCart(); renderCart(); }
};
function openCart() { $("#cart").classList.add("open"); $("#scrim").hidden = false; }
function closeCart() { $("#cart").classList.remove("open"); $("#scrim").hidden = true; }
$("#cartBtn").onclick = openCart;
$("#cartClose").onclick = closeCart;
$("#scrim").onclick = closeCart;

/* ----- Checkout → creates an order the admin can see ----- */
$("#checkout").onclick = () => {
  if (!cart.length) return toast("Your cart is empty");
  const { subtotal, delivery, total } = cartTotals();
  $("#checkoutSummary").textContent =
    `${cart.reduce((s, c) => s + c.qty, 0)} item(s) · Subtotal ${money(subtotal)} · Delivery ${delivery ? money(delivery) : "FREE"} · Total ${money(total)}`;
  closeCart();
  $("#checkoutDialog").showModal();
};
$("#checkoutForm").onsubmit = (e) => {
  e.preventDefault();
  const { delivery, total } = cartTotals();
  const order = {
    id: "ORD-" + (1000 + db.orders.length + 1),
    date: new Date().toISOString().slice(0, 10),
    customer: $("#c-name").value.trim(),
    phone: $("#c-phone").value.trim(),
    address: $("#c-address").value.trim(),
    payment: $("#c-payment").value,
    status: "Pending",
    items: cart.map((c) => { const p = productById(c.id); return { name: p.name, price: p.price, qty: c.qty }; }),
    delivery, total,
  };
  cart.forEach((c) => { productById(c.id).stock -= c.qty; }); // reduce stock
  db.orders.unshift(order);
  save();
  cart = []; saveCart();
  renderCart(); renderProducts(); renderAdmin();
  $("#checkoutDialog").close();
  $("#successText").innerHTML =
    `Thank you, <strong>${esc(order.customer)}</strong>! Your order <strong>${order.id}</strong> (${money(order.total)}, ${esc(order.payment)}) has been received. We will call ${esc(order.phone)} to confirm delivery.`;
  $("#successDialog").showModal();
  e.target.reset();
};

/* ----- Global clicks: add / view / wishlist / close dialogs ----- */
document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  const wish = e.target.closest("[data-wish]");
  const view = e.target.closest("[data-view]");
  const close = e.target.closest("[data-close]");
  if (add) addToCart(+add.dataset.add);
  else if (wish) { e.stopPropagation(); toggleWish(wish.dataset.wish); }
  else if (view) showDetail(+view.dataset.view);
  if (close) close.closest("dialog")?.close();
});
document.querySelectorAll("dialog").forEach((d) =>
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));

/* ============================================================
   ADMIN PANEL
   ============================================================ */
const isAdmin = () => sessionStorage.getItem("haat-admin") === "1";

function openAdmin() {
  if (!isAdmin()) { $("#loginDialog").showModal(); setTimeout(() => $("#loginPass").focus(), 60); return; }
  $("#storeView").hidden = true;
  $("#adminView").hidden = false;
  window.scrollTo(0, 0);
  renderAdmin();
}
function closeAdmin() {
  $("#adminView").hidden = true;
  $("#storeView").hidden = false;
  renderAll();
  window.scrollTo(0, 0);
}
$("#adminBtn").onclick = openAdmin;
$("#footAdmin").onclick = (e) => { e.preventDefault(); openAdmin(); };
$("#backToStore").onclick = closeAdmin;
$("#logoutBtn").onclick = () => { sessionStorage.removeItem("haat-admin"); closeAdmin(); toast("Logged out of admin panel"); };
$("#loginForm").onsubmit = (e) => {
  e.preventDefault();
  const ok = $("#loginUser").value.trim() === "admin" && $("#loginPass").value === db.settings.password;
  $("#loginError").hidden = ok;
  if (!ok) return;
  sessionStorage.setItem("haat-admin", "1");
  $("#loginPass").value = "";
  $("#loginDialog").close();
  openAdmin();
  toast("Welcome back, Admin 👋");
};

/* ----- Admin tabs ----- */
const TAB_TITLES = {
  dashboard: ["Dashboard", "Welcome back, Admin. Here is your store at a glance."],
  products: ["Products", "Search, edit or delete any product in your store."],
  add: ["Add product", "Fill in the details — the new product appears on the store instantly."],
  banners: ["Banners & offers", "Control the promotional banners on the homepage."],
  orders: ["Orders", "Track customer orders and update their status."],
  settings: ["Store settings", "Customize your store name, contact info and delivery rules."],
};
function showTab(tab) {
  document.querySelectorAll("#adminNav button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  document.querySelectorAll(".admin-tab").forEach((s) => (s.hidden = s.id !== "tab-" + tab));
  $("#adminTitle").textContent = TAB_TITLES[tab][0];
  $("#adminSubtitle").textContent = TAB_TITLES[tab][1];
  if (tab === "settings") fillSettings();
  renderAdmin();
}
$("#adminNav").onclick = (e) => { const b = e.target.closest("[data-tab]"); if (b) showTab(b.dataset.tab); };
$("#quickAdd").onclick = () => { resetProductForm(); showTab("add"); };

/* ----- Dashboard ----- */
function orderRow(o) {
  return `<div class="mini-row">
    <span><strong>${esc(o.id)}</strong> · ${esc(o.customer)}<br><small class="muted">${esc(o.date)} · ${o.items.reduce((s, i) => s + i.qty, 0)} item(s) · ${esc(o.payment)}</small></span>
    <span style="text-align:right"><strong>${money(o.total)}</strong><br><span class="status ${esc(o.status)}">${esc(o.status)}</span></span>
  </div>`;
}
function renderDashboard() {
  const revenue = db.orders.filter((o) => o.status !== "Cancelled").reduce((s, o) => s + o.total, 0);
  const pending = db.orders.filter((o) => o.status === "Pending").length;
  const low = db.products.filter((p) => p.stock <= 8);
  $("#statGrid").innerHTML = [
    ["📦", db.products.length, "Total products"],
    ["🧾", db.orders.length, `Total orders (${pending} pending)`],
    ["💰", money(revenue), "Total revenue"],
    ["⚠️", low.length, "Low / out of stock"],
  ].map(([icon, value, label]) => `
    <div class="stat-card"><span class="icon">${icon}</span><strong>${value}</strong><span>${label}</span></div>`).join("");

  const cats = {};
  db.products.forEach((p) => (cats[p.cat] = (cats[p.cat] || 0) + 1));
  const max = Math.max(1, ...Object.values(cats));
  $("#catBars").innerHTML = Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([cat, n]) => `
    <div class="bar-row"><span>${esc(cat)}</span><span class="bar"><i style="width:${(n / max) * 100}%"></i></span><span>${n}</span></div>`).join("")
    || `<p class="muted">No products yet.</p>`;

  $("#lowStock").innerHTML = low.length ? low.map((p) => `
    <div class="mini-row"><span>${esc(p.icon || "🛍️")} <strong>${esc(p.name)}</strong></span>
    <span class="tag ${p.stock <= 0 ? "red" : "amber"}">${p.stock <= 0 ? "Out of stock" : p.stock + " left"}</span></div>`).join("")
    : `<p class="muted">✅ All products are well stocked.</p>`;

  $("#recentOrders").innerHTML = db.orders.length
    ? db.orders.slice(0, 5).map(orderRow).join("")
    : `<p class="muted">No orders yet. Orders placed on the store will appear here.</p>`;
  $("#orderPill").textContent = pending;
  $("#orderPill").style.display = pending ? "" : "none";
}

/* ----- Admin: product list ----- */
function renderAdminProducts() {
  const q = $("#adminSearch").value.trim().toLowerCase();
  const list = db.products.filter((p) => p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q));
  $("#adminProductCount").textContent = db.products.length;
  $("#adminProductRows").innerHTML = list.length ? list.map((p) => `
    <tr>
      <td><div class="prod-cell"><span class="mini" style="background:${esc(p.color || "#eef3f2")}">${thumbHTML(p)}</span>${esc(p.name)}</div></td>
      <td>${esc(p.cat)}</td>
      <td><strong>${money(p.price)}</strong>${p.old > p.price ? `<br><s class="muted">${money(p.old)}</s>` : ""}</td>
      <td><span class="tag ${p.stock <= 0 ? "red" : p.stock <= 8 ? "amber" : ""}">${p.stock} in stock</span></td>
      <td>${p.isNew ? `<span class="tag">New</span>` : ""}${p.featured ? `<span class="tag amber">Featured</span>` : ""}</td>
      <td class="right">
        <button class="act" data-edit="${p.id}">✏️ Edit</button>
        <button class="act del" data-del="${p.id}">🗑️ Delete</button>
      </td>
    </tr>`).join("")
    : `<tr><td colspan="6" class="muted" style="text-align:center;padding:28px">No products match your search.</td></tr>`;
}
$("#adminSearch").oninput = renderAdminProducts;
$("#adminProductRows").onclick = (e) => {
  const edit = e.target.closest("[data-edit]"), del = e.target.closest("[data-del]");
  if (edit) startEditProduct(+edit.dataset.edit);
  if (del) {
    const p = productById(del.dataset.del);
    if (confirm(`Delete "${p.name}" from the store?`)) {
      db.products = db.products.filter((x) => x.id !== p.id);
      cart = cart.filter((c) => c.id !== p.id);
      wishlist = wishlist.filter((id) => id !== p.id);
      save(); saveCart(); saveWishlist();
      renderAdmin(); renderAll();
      toast(`"${p.name}" deleted`);
    }
  }
};

/* ----- Admin: add / edit product ----- */
function resetProductForm() {
  $("#productForm").reset();
  $("#f-id").value = ""; $("#f-stock").value = 20; $("#f-rating").value = 4.5;
  $("#f-icon").value = "🛍️"; $("#f-color").value = "#dff1ef";
  $("#productFormTitle").textContent = "Add a new product";
  $("#saveProductBtn").textContent = "Add product";
  $("#cancelEdit").hidden = true;
  updatePreview();
}
function startEditProduct(id) {
  const p = productById(id);
  if (!p) return;
  $("#f-id").value = p.id; $("#f-name").value = p.name; $("#f-cat").value = p.cat;
  $("#f-price").value = p.price; $("#f-old").value = p.old || "";
  $("#f-stock").value = p.stock; $("#f-rating").value = p.rating;
  $("#f-img").value = p.img || ""; $("#f-icon").value = p.icon || "🛍️";
  $("#f-color").value = /^#[0-9a-f]{6}$/i.test(p.color || "") ? p.color : "#dff1ef";
  $("#f-desc").value = p.desc || "";
  $("#f-new").checked = !!p.isNew; $("#f-featured").checked = !!p.featured;
  $("#productFormTitle").textContent = `Edit product — ${p.name}`;
  $("#saveProductBtn").textContent = "Save changes";
  $("#cancelEdit").hidden = false;
  showTab("add"); updatePreview();
}
$("#cancelEdit").onclick = () => { resetProductForm(); showTab("products"); };

function updatePreview() {
  const name = $("#f-name").value.trim() || "Product name";
  const price = +$("#f-price").value || 0;
  const icon = $("#f-icon").value || "🛍️";
  const imgUrl = $("#f-img").value.trim();
  $("#productPreview").innerHTML = `
    <span class="mini" style="background:${esc($("#f-color").value)}">${imgUrl ? `<img src="${esc(imgUrl)}" alt="" onerror="this.remove()">` : esc(icon)}</span>
    <span>Preview: ${esc(name)}<br>${price ? money(price) : "৳ —"}</span>`;
}
["f-name", "f-price", "f-icon", "f-img", "f-color"].forEach((id) =>
  $("#" + id).addEventListener("input", updatePreview));

$("#productForm").onsubmit = (e) => {
  e.preventDefault();
  const id = $("#f-id").value ? +$("#f-id").value : Date.now();
  const data = {
    id,
    name: $("#f-name").value.trim(),
    cat: $("#f-cat").value.trim(),
    price: Math.max(1, +$("#f-price").value || 0),
    old: Math.max(0, +$("#f-old").value || 0),
    stock: Math.max(0, +$("#f-stock").value || 0),
    rating: Math.min(5, Math.max(0, +$("#f-rating").value || 0)),
    img: $("#f-img").value.trim(),
    icon: $("#f-icon").value.trim() || "🛍️",
    color: $("#f-color").value,
    desc: $("#f-desc").value.trim(),
    isNew: $("#f-new").checked,
    featured: $("#f-featured").checked,
  };
  const existing = productById(id);
  if (existing) Object.assign(existing, data);
  else db.products.unshift(data);
  save(); renderAll(); renderAdmin();
  toast(existing ? `"${data.name}" updated ✅` : `"${data.name}" added to the store 🎉`);
  resetProductForm();
  showTab("products");
};

/* ----- Admin: banners ----- */
function renderAdminBanners() {
  $("#bannerList").innerHTML = db.banners.length ? db.banners.map((b) => `
    <div class="banner-row" style="background-color:${esc(b.color)};${b.img ? `background-image:linear-gradient(90deg,rgba(0,0,0,.45),rgba(0,0,0,.1)),url('${esc(b.img)}');background-size:cover;background-position:center` : ""}">
      <span style="font-size:1.9rem">${esc(b.icon || "🎉")}</span>
      <div class="grow"><strong>${esc(b.title)}</strong><span>${esc(b.text)}</span></div>
      <button class="act" data-bedit="${b.id}">✏️ Edit</button>
      <button class="act del" data-bdel="${b.id}">🗑️</button>
    </div>`).join("")
    : `<p class="muted">No banners yet. Add one to promote an offer on the homepage.</p>`;
}
$("#addBannerBtn").onclick = () => {
  $("#bannerForm").reset(); $("#b-id").value = "";
  $("#b-btn").value = "Shop now"; $("#b-icon").value = "🎉"; $("#b-color").value = "#0f4c4a";
  $("#bannerFormTitle").textContent = "Add banner";
  $("#bannerForm").hidden = false;
  $("#b-title").focus();
};
$("#cancelBanner").onclick = () => ($("#bannerForm").hidden = true);
$("#bannerList").onclick = (e) => {
  const edit = e.target.closest("[data-bedit]"), del = e.target.closest("[data-bdel]");
  if (edit) {
    const b = db.banners.find((x) => x.id == edit.dataset.bedit);
    $("#b-id").value = b.id; $("#b-title").value = b.title; $("#b-text").value = b.text;
    $("#b-btn").value = b.btn || "Shop now"; $("#b-icon").value = b.icon || "🎉";
    $("#b-color").value = /^#[0-9a-f]{6}$/i.test(b.color || "") ? b.color : "#0f4c4a";
    $("#b-img").value = b.img || "";
    $("#bannerFormTitle").textContent = "Edit banner";
    $("#bannerForm").hidden = false;
  }
  if (del) {
    const b = db.banners.find((x) => x.id == del.dataset.bdel);
    if (confirm(`Delete the banner "${b.title}"?`)) {
      db.banners = db.banners.filter((x) => x.id !== b.id);
      save(); renderAdmin(); renderBanners();
      toast("Banner deleted");
    }
  }
};
$("#bannerForm").onsubmit = (e) => {
  e.preventDefault();
  const id = $("#b-id").value ? +$("#b-id").value : Date.now();
  const data = {
    id, title: $("#b-title").value.trim(), text: $("#b-text").value.trim(),
    btn: $("#b-btn").value.trim() || "Shop now", icon: $("#b-icon").value.trim() || "🎉",
    color: $("#b-color").value, img: $("#b-img").value.trim(),
  };
  const existing = db.banners.find((b) => b.id === id);
  existing ? Object.assign(existing, data) : db.banners.push(data);
  save(); renderAdmin(); renderBanners();
  $("#bannerForm").hidden = true;
  toast(existing ? "Banner updated ✅" : "Banner added to homepage 🎉");
};

/* ----- Admin: orders ----- */
function renderAdminOrders() {
  const filter = $("#orderFilter").value;
  const list = db.orders.filter((o) => filter === "All" || o.status === filter);
  $("#orderList").innerHTML = list.length ? list.map((o) => `
    <div class="order-card">
      <div class="order-top">
        <strong>${esc(o.id)}</strong>
        <span class="status ${esc(o.status)}">${esc(o.status)}</span>
      </div>
      <p class="order-meta">👤 ${esc(o.customer)} · 📞 ${esc(o.phone)} · 📍 ${esc(o.address)}<br>
      🗓️ ${esc(o.date)} · 💳 ${esc(o.payment)}</p>
      <div class="order-items">
        ${o.items.map((i) => `<p><span>${esc(i.name)} × ${i.qty}</span><span>${money(i.price * i.qty)}</span></p>`).join("")}
        <p><span>Delivery</span><span>${o.delivery ? money(o.delivery) : "FREE"}</span></p>
        <p><strong>Total</strong><strong>${money(o.total)}</strong></p>
      </div>
      <div class="order-actions">
        <label style="font-weight:700">Status
          <select data-status="${esc(o.id)}">
            ${["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"].map((s) =>
              `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </label>
        <button class="act del" data-odel="${esc(o.id)}">🗑️ Delete order</button>
      </div>
    </div>`).join("")
    : `<p class="muted" style="text-align:center;padding:26px">No ${filter === "All" ? "" : filter.toLowerCase() + " "}orders yet.</p>`;
}
$("#orderFilter").onchange = renderAdminOrders;
$("#orderList").onchange = (e) => {
  const sel = e.target.closest("[data-status]");
  if (!sel) return;
  const order = db.orders.find((o) => o.id === sel.dataset.status);
  order.status = sel.value;
  save(); renderAdmin();
  toast(`${order.id} marked as ${order.status}`);
};
$("#orderList").onclick = (e) => {
  const del = e.target.closest("[data-odel]");
  if (!del) return;
  if (confirm(`Delete order ${del.dataset.odel}?`)) {
    db.orders = db.orders.filter((o) => o.id !== del.dataset.odel);
    save(); renderAdmin();
    toast("Order deleted");
  }
};

/* ----- Admin: settings ----- */
function fillSettings() {
  const s = db.settings;
  $("#s-name").value = s.name; $("#s-tagline").value = s.tagline;
  $("#s-announce").value = s.announce; $("#s-phone").value = s.phone;
  $("#s-email").value = s.email; $("#s-delivery").value = s.delivery;
  $("#s-free").value = s.freeOver; $("#s-password").value = s.password;
}
$("#settingsForm").onsubmit = (e) => {
  e.preventDefault();
  Object.assign(db.settings, {
    name: $("#s-name").value.trim() || "Haat",
    tagline: $("#s-tagline").value.trim(),
    announce: $("#s-announce").value.trim(),
    phone: $("#s-phone").value.trim(),
    email: $("#s-email").value.trim(),
    delivery: Math.max(0, +$("#s-delivery").value || 0),
    freeOver: Math.max(0, +$("#s-free").value || 0),
    password: $("#s-password").value.trim() || "admin123",
  });
  save(); renderAll();
  toast("Store settings saved ✅");
};
$("#exportBtn").onclick = () => {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "haat-store-data.json";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Store data exported ⬇");
};
$("#resetBtn").onclick = () => {
  if (!confirm("Reset everything to the original sample products, banners and orders?")) return;
  db = structuredClone(SAMPLE);
  cart = []; wishlist = [];
  save(); saveCart(); saveWishlist();
  renderAll(); renderAdmin(); fillSettings();
  toast("Store reset to sample data");
};

/* ---------- Render everything ---------- */
function renderAdmin() {
  renderDashboard();
  renderAdminProducts();
  renderAdminBanners();
  renderAdminOrders();
}
function renderAll() {
  applySettings();
  renderBanners();
  renderFilters();
  renderProducts();
  renderCart();
  renderWishCount();
}

renderAll();
updatePreview();
if (location.hash === "#admin") openAdmin();
