/* ============================================================
   Haat — E-Commerce Shopping Website (Django version)
   Products, banners and settings come from the Django database
   (rendered into the page as JSON). Cart and wishlist live in the
   browser's localStorage. Checkout is sent to Django, which
   checks stock, calculates the total and saves the order.
   Managing the store happens in the Django admin (Unfold CMS).
   ============================================================ */

const db = JSON.parse(document.getElementById("store-data").textContent);

let cart = JSON.parse(localStorage.getItem("haat-cart") || "[]");       // [{id, qty}]
let wishlist = JSON.parse(localStorage.getItem("haat-wishlist") || "[]"); // [id]
let activeCat = "All";
let slide = 0, slideTimer = null;
let detailQty = 1;

const $ = (s) => document.querySelector(s);
const money = (n) => "৳" + Number(n || 0).toLocaleString("en-US");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const productById = (id) => db.products.find((p) => p.id === Number(id));

function saveCart() { localStorage.setItem("haat-cart", JSON.stringify(cart)); }
function saveWishlist() { localStorage.setItem("haat-wishlist", JSON.stringify(wishlist)); }

function csrfToken() {
  return document.querySelector("[name=csrfmiddlewaretoken]")?.value || "";
}

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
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
}

function visibleProducts() {
  const q = $("#search").value.trim().toLowerCase();
  const list = db.products.filter((p) =>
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
  if ($("#detail").open) showDetail(id);
}
function renderWishCount() {
  wishlist = wishlist.filter((id) => productById(id)); // drop products deleted in the admin
  $("#wishCount").textContent = wishlist.length;
}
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
  if (!$("#detail").open) $("#detail").showModal();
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
  cart = cart.filter((c) => productById(c.id)); // drop products deleted in the admin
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

/* ----- Checkout → sends the order to Django ----- */
$("#checkout").onclick = () => {
  if (!cart.length) return toast("Your cart is empty");
  const { subtotal, delivery, total } = cartTotals();
  $("#checkoutSummary").textContent =
    `${cart.reduce((s, c) => s + c.qty, 0)} item(s) · Subtotal ${money(subtotal)} · Delivery ${delivery ? money(delivery) : "FREE"} · Total ${money(total)}`;
  $("#checkoutError").hidden = true;
  closeCart();
  $("#checkoutDialog").showModal();
};
$("#checkoutForm").onsubmit = async (e) => {
  e.preventDefault();
  const btn = $("#placeOrderBtn");
  btn.disabled = true; btn.textContent = "Placing order…";
  $("#checkoutError").hidden = true;
  try {
    const res = await fetch(window.CHECKOUT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken() },
      body: JSON.stringify({
        customer: $("#c-name").value.trim(),
        phone: $("#c-phone").value.trim(),
        address: $("#c-address").value.trim(),
        payment: $("#c-payment").value,
        items: cart.map((c) => ({ id: c.id, qty: c.qty })),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not place the order.");

    const order = data.order;
    db.products = data.products; // updated stock from the server
    cart = []; saveCart();
    renderCart(); renderProducts();
    $("#checkoutDialog").close();
    $("#successText").innerHTML =
      `Thank you, <strong>${esc(order.customer)}</strong>! Your order <strong>${esc(order.id)}</strong> (${money(order.total)}, ${esc(order.payment)}) has been received. We will call ${esc(order.phone)} to confirm delivery.`;
    $("#successDialog").showModal();
    e.target.reset();
  } catch (err) {
    $("#checkoutError").textContent = err.message;
    $("#checkoutError").hidden = false;
  } finally {
    btn.disabled = false; btn.textContent = "Place order";
  }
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
// Close a dialog only when the click really happens on the dark backdrop
// (outside the white box) — both where the mouse was pressed and released.
// Clicks on the dialog's padding, or text selection that ends outside an
// input, no longer close the checkout form while typing.
const outsideBox = (d, e) => {
  const r = d.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
document.querySelectorAll("dialog").forEach((d) => {
  let pressedOutside = false;
  d.addEventListener("mousedown", (e) => { pressedOutside = e.target === d && outsideBox(d, e); });
  d.addEventListener("click", (e) => {
    if (pressedOutside && e.target === d && outsideBox(d, e)) d.close();
    pressedOutside = false;
  });
});

/* ---------- Start ---------- */
renderBanners();
renderFilters();
renderProducts();
renderCart();
renderWishCount();

// "View on site" links from the admin open the product directly (/#product-ID)
const m = location.hash.match(/^#product-(\d+)$/);
if (m) showDetail(+m[1]);
