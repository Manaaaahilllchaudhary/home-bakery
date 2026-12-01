// ===== Sweet Crumbs Home Bakery - Main Script =====
// Sab data browser ke localStorage mein save hota hai, is liye website offline chalti hai.

// ---------- Products list ----------
const products = [
  { id: 1,  name: "Chocolate Fudge Cake", category: "cakes",    price: 2200, image: "images/chocolate-cake.svg", desc: "Rich chocolate layers with fudge frosting (2 lb)." },
  { id: 2,  name: "Red Velvet Cake",      category: "cakes",    price: 2500, image: "images/red-velvet.svg",     desc: "Soft red velvet with cream cheese frosting (2 lb)." },
  { id: 3,  name: "Strawberry Cheesecake",category: "cakes",    price: 2800, image: "images/cheesecake.svg",     desc: "Creamy baked cheesecake with strawberry topping." },
  { id: 4,  name: "Cupcakes (Box of 6)",  category: "desserts", price: 900,  image: "images/cupcakes.svg",       desc: "Vanilla cupcakes with colourful buttercream." },
  { id: 5,  name: "Fudge Brownies (6 pcs)",category: "desserts",price: 850,  image: "images/brownies.svg",       desc: "Gooey chocolate brownies with walnuts." },
  { id: 6,  name: "Pastry Slice",         category: "desserts", price: 250,  image: "images/pastry.svg",         desc: "Fresh cream pastry with cherry on top." },
  { id: 7,  name: "Choco Chip Cookies",   category: "cookies",  price: 600,  image: "images/cookies.svg",        desc: "Crunchy outside, chewy inside (12 pcs)." },
  { id: 8,  name: "Glazed Donuts (4 pcs)",category: "cookies",  price: 700,  image: "images/donuts.svg",         desc: "Soft donuts with chocolate and pink glaze." },
  { id: 9,  name: "Butter Croissant",     category: "bread",    price: 300,  image: "images/croissant.svg",      desc: "Flaky, buttery French-style croissant." },
  { id: 10, name: "Homemade Bread Loaf",  category: "bread",    price: 350,  image: "images/bread.svg",          desc: "Soft milk bread baked fresh every morning." },
  { id: 11, name: "Banana Bread",         category: "bread",    price: 750,  image: "images/banana-bread.svg",   desc: "Moist banana bread loaf, no preservatives." },
  { id: 12, name: "Homemade Pizza (M)",   category: "savoury",  price: 1200, image: "images/pizza.svg",          desc: "Chicken tikka pizza on homemade dough." }
];

// ---------- Helpers ----------
function formatPrice(amount) {
  return "Rs. " + amount.toLocaleString("en-PK");
}

function getCart() {
  try { return JSON.parse(localStorage.getItem("bakeryCart")) || []; }
  catch (e) { return []; }
}

function saveCart(cart) {
  localStorage.setItem("bakeryCart", JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const badge = document.getElementById("cartCount");
  if (!badge) return;
  const totalItems = getCart().reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = totalItems;
}

function showToast(message) {
  const toastEl = document.getElementById("cartToast");
  if (!toastEl) return;
  document.getElementById("toastMsg").textContent = message;
  bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2000 }).show();
}

function addToCart(id) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (item) {
    item.qty++;
  } else {
    cart.push({ id: id, qty: 1 });
  }
  saveCart(cart);
  const product = products.find(p => p.id === id);
  showToast(product.name + " added to cart!");
}

// ---------- Product card HTML ----------
function productCard(p) {
  return `
    <div class="col-sm-6 col-lg-4 col-xl-3 mb-4">
      <div class="card product-card h-100 shadow-sm">
        <img src="${p.image}" class="card-img-top" alt="${p.name}">
        <div class="card-body d-flex flex-column">
          <span class="badge bg-light text-dark text-capitalize align-self-start mb-2">${p.category}</span>
          <h5 class="card-title">${p.name}</h5>
          <p class="card-text text-muted small">${p.desc}</p>
          <div class="mt-auto d-flex justify-content-between align-items-center">
            <span class="price">${formatPrice(p.price)}</span>
            <button class="btn btn-bakery btn-sm" onclick="addToCart(${p.id})">
              <i class="bi bi-cart-plus"></i> Add
            </button>
          </div>
        </div>
      </div>
    </div>`;
}

// ---------- Home page: featured products ----------
function loadFeatured() {
  const box = document.getElementById("featuredProducts");
  if (!box) return;
  const featuredIds = [1, 2, 4, 7];
  box.innerHTML = products.filter(p => featuredIds.includes(p.id)).map(productCard).join("");
}

// ---------- Menu page: filter + search ----------
function loadMenu() {
  const box = document.getElementById("menuProducts");
  if (!box) return;

  let currentCategory = "all";
  const searchInput = document.getElementById("searchInput");

  function render() {
    const text = searchInput.value.toLowerCase().trim();
    const list = products.filter(p =>
      (currentCategory === "all" || p.category === currentCategory) &&
      p.name.toLowerCase().includes(text)
    );
    box.innerHTML = list.length
      ? list.map(productCard).join("")
      : `<p class="text-center text-muted py-5">No item found. Try another search.</p>`;
  }

  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = btn.dataset.category;
      render();
    });
  });
  searchInput.addEventListener("input", render);
  render();
}

// ---------- Order page: cart table ----------
const DELIVERY_CHARGES = 200;

function changeQty(id, change) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += change;
  const newCart = item.qty <= 0 ? cart.filter(i => i.id !== id) : cart;
  saveCart(newCart);
  loadCartTable();
}

function removeItem(id) {
  saveCart(getCart().filter(i => i.id !== id));
  loadCartTable();
}

function loadCartTable() {
  const body = document.getElementById("cartBody");
  if (!body) return;
  const cart = getCart();
  let subtotal = 0;

  if (cart.length === 0) {
    body.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">
      Your cart is empty. <a href="menu.html">Browse our menu</a></td></tr>`;
  } else {
    body.innerHTML = cart.map(item => {
      const p = products.find(pr => pr.id === item.id);
      const lineTotal = p.price * item.qty;
      subtotal += lineTotal;
      return `
        <tr>
          <td><img src="${p.image}" width="50" class="rounded me-2" alt="">${p.name}</td>
          <td>${formatPrice(p.price)}</td>
          <td>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-outline-secondary" onclick="changeQty(${p.id}, -1)">-</button>
              <span class="btn btn-light disabled">${item.qty}</span>
              <button class="btn btn-outline-secondary" onclick="changeQty(${p.id}, 1)">+</button>
            </div>
          </td>
          <td>${formatPrice(lineTotal)}</td>
          <td><button class="btn btn-sm btn-outline-danger" onclick="removeItem(${p.id})"><i class="bi bi-trash"></i></button></td>
        </tr>`;
    }).join("");
  }

  const delivery = cart.length ? DELIVERY_CHARGES : 0;
  document.getElementById("subtotal").textContent = formatPrice(subtotal);
  document.getElementById("delivery").textContent = formatPrice(delivery);
  document.getElementById("grandTotal").textContent = formatPrice(subtotal + delivery);
}

function setupOrderForm() {
  const form = document.getElementById("orderForm");
  if (!form) return;

  // Delivery date: aaj se pehle ki date select na ho sake
  const dateInput = document.getElementById("deliveryDate");
  dateInput.min = new Date().toISOString().split("T")[0];

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const cart = getCart();

    if (cart.length === 0) {
      alert("Please add at least one item to your cart first.");
      return;
    }
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }

    const orderNo = "SC-" + Date.now().toString().slice(-6);
    const order = {
      orderNo: orderNo,
      name: document.getElementById("custName").value,
      phone: document.getElementById("custPhone").value,
      address: document.getElementById("custAddress").value,
      date: dateInput.value,
      payment: document.querySelector('input[name="payment"]:checked').value,
      notes: document.getElementById("custNotes").value,
      items: cart,
      total: document.getElementById("grandTotal").textContent
    };

    // Order history localStorage mein save
    const orders = JSON.parse(localStorage.getItem("bakeryOrders") || "[]");
    orders.push(order);
    localStorage.setItem("bakeryOrders", JSON.stringify(orders));

    document.getElementById("orderNumber").textContent = orderNo;
    document.getElementById("orderName").textContent = order.name;
    document.getElementById("orderDate").textContent = order.date;
    new bootstrap.Modal(document.getElementById("successModal")).show();

    saveCart([]);
    loadCartTable();
    form.reset();
    form.classList.remove("was-validated");
  });
}

// ---------- Contact page ----------
function setupContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }
    const messages = JSON.parse(localStorage.getItem("bakeryMessages") || "[]");
    messages.push({
      name: document.getElementById("cName").value,
      email: document.getElementById("cEmail").value,
      message: document.getElementById("cMessage").value
    });
    localStorage.setItem("bakeryMessages", JSON.stringify(messages));
    document.getElementById("contactSuccess").classList.remove("d-none");
    form.reset();
    form.classList.remove("was-validated");
  });
}

// ---------- Run on every page ----------
document.addEventListener("DOMContentLoaded", function () {
  updateCartBadge();
  loadFeatured();
  loadMenu();
  loadCartTable();
  setupOrderForm();
  setupContactForm();
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});
