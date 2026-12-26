const PRODUCTS = [
  {
    id: "abc-headphones",
    name: "AeroPulse ANC Headphones",
    category: "Electronics",
    price: 149.0,
    compareAt: 189.0,
    rating: 4.9,
    reviews: 312,
    badge: "Bestseller",
    badgeType: "",
    image: "assets/images/prod-headphones.svg",
    colors: ["Obsidian Black", "Warm Silver"],
    description:
      "Adaptive active noise cancellation with 40-hour battery life, plush memory-foam earcups, and crystal-clear multipoint Bluetooth.",
    specs: ["40-hour playback & USB-C fast charge", "Hybrid ANC up to 42dB reduction", "Ultra-light 245g aluminum frame"],
  },
  {
    id: "abc-watch",
    name: "Chronos Minimal Smartwatch",
    category: "Electronics",
    price: 199.0,
    compareAt: 249.0,
    rating: 4.8,
    reviews: 214,
    badge: "Save 20%",
    badgeType: "sale",
    image: "assets/images/prod-watch.svg",
    colors: ["Brushed Silver", "Graphite"],
    description:
      "Sapphire-glass AMOLED display paired with Italian leather straps, all-day health tracking, GPS, and 7-day battery endurance.",
    specs: ["Always-on Sapphire AMOLED display", "5ATM water resistance & built-in GPS", "7-day typical battery life"],
  },
  {
    id: "abc-backpack",
    name: "Nomad Commuter Backpack 22L",
    category: "Bags & Travel",
    price: 94.0,
    compareAt: null,
    rating: 4.9,
    reviews: 188,
    badge: "New",
    badgeType: "",
    image: "assets/images/prod-backpack.svg",
    colors: ["Charcoal Canvas", "Olive Slate"],
    description:
      "Weatherproof recycled nylon commuter pack with a suspended 16-inch laptop sleeve, magnetic quick-access pocket, and luggage pass-through.",
    specs: ["Water-resistant 840D ballistic weave", "Padded 16-inch laptop compartment", "22L ergonomic carry-on profile"],
  },
  {
    id: "abc-sneakers",
    name: "CloudStep Everyday Sneakers",
    category: "Footwear",
    price: 118.0,
    compareAt: 140.0,
    rating: 4.7,
    reviews: 164,
    badge: "Sale",
    badgeType: "sale",
    image: "assets/images/prod-sneakers.svg",
    colors: ["Chalk / Terracotta", "All White"],
    description:
      "Breathable knit and suede low-top sneakers engineered with dual-density cushioning for effortless all-day walking.",
    specs: ["Responsively cushioned foam midsole", "Breathable organic cotton lining", "Non-slip natural rubber outsole"],
  },
  {
    id: "abc-lamp",
    name: "Lumina Nordic Desk Lamp",
    category: "Home & Desk",
    price: 68.0,
    compareAt: null,
    rating: 4.8,
    reviews: 129,
    badge: "Editor's Pick",
    badgeType: "",
    image: "assets/images/prod-lamp.svg",
    colors: ["Matte Cream", "Charcoal Brass"],
    description:
      "Sculptural matte-metal desk lamp with warm-to-daylight touch dimming and a built-in wireless charging base.",
    specs: ["3 color temperatures (2700K–5000K)", "Stepless touch dimmer control", "Solid ash & powder-coated aluminum"],
  },
  {
    id: "abc-tumbler",
    name: "Terra Insulated Ceramic Tumbler",
    category: "Home & Desk",
    price: 34.0,
    compareAt: 42.0,
    rating: 4.9,
    reviews: 276,
    badge: "Popular",
    badgeType: "",
    image: "assets/images/prod-tumbler.svg",
    colors: ["Terracotta Clay", "Sandstone"],
    description:
      "True-taste ceramic-lined vacuum insulated 16oz travel tumbler that keeps coffee piping hot for 6 hours without metallic aftertaste.",
    specs: ["16oz / 473ml leakproof flip lid", "Ceramic interior coating", "Fits standard car cupholders"],
  },
];

const FREE_SHIPPING_THRESHOLD = 75;
const SHIPPING_FEE = 8;

const state = {
  category: "all",
  sort: "featured",
  search: "",
  wishlistOnly: false,
  wishlist: JSON.parse(localStorage.getItem("abc_wishlist") || "[]"),
  cart: JSON.parse(localStorage.getItem("abc_cart") || "[]"),
  promoApplied: false,
  quickViewProductId: null,
  quickViewColor: "",
};

const fmt = (n) => `$${n.toFixed(2)}`;

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("footer-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const productGrid = document.getElementById("product-grid");
  const catalogMeta = document.getElementById("catalog-meta");
  const emptyState = document.getElementById("empty-state");
  const searchInput = document.getElementById("search-input");
  const sortSelect = document.getElementById("sort-select");
  const wishlistFilterBtn = document.getElementById("wishlist-filter-btn");
  const wishlistCountEl = document.getElementById("wishlist-count");
  const cartCountEl = document.getElementById("cart-count");
  const drawerCountEl = document.getElementById("drawer-count");

  const cartDrawer = document.getElementById("cart-drawer");
  const drawerBackdrop = document.getElementById("drawer-backdrop");
  const cartItemsList = document.getElementById("cart-items-list");
  const cartFooter = document.getElementById("cart-footer");

  const qvModal = document.getElementById("quickview-modal");
  const checkoutModal = document.getElementById("checkout-modal");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  function saveState() {
    localStorage.setItem("abc_cart", JSON.stringify(state.cart));
    localStorage.setItem("abc_wishlist", JSON.stringify(state.wishlist));
  }

  function getFilteredProducts() {
    let list = [...PRODUCTS];

    if (state.wishlistOnly) {
      list = list.filter((p) => state.wishlist.includes(p.id));
    }

    if (state.category !== "all") {
      list = list.filter((p) => p.category === state.category);
    }

    if (state.search.trim()) {
      const q = state.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (state.sort === "rating") list.sort((a, b) => b.rating - a.rating);

    return list;
  }

  function renderProducts() {
    const items = getFilteredProducts();
    wishlistCountEl.textContent = state.wishlist.length;
    wishlistFilterBtn.classList.toggle("active", state.wishlistOnly);

    const filterLabel = state.wishlistOnly ? " saved" : "";
    catalogMeta.textContent = `Showing ${items.length}${filterLabel} product${items.length === 1 ? "" : "s"}`;

    if (items.length === 0) {
      productGrid.innerHTML = "";
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    productGrid.innerHTML = items
      .map((p) => {
        const isWished = state.wishlist.includes(p.id);
        return `
          <article class="product-card">
            <div class="product-media">
              <img src="${p.image}" alt="${p.name}" loading="lazy" />
              ${p.badge ? `<span class="product-badge ${p.badgeType}">${p.badge}</span>` : ""}
              <button type="button" class="wish-btn ${isWished ? "active" : ""}" data-wish="${p.id}" aria-label="Save ${p.name}">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="${isWished ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2">
                  <path d="M12 21s-7-4.35-9.33-8.36C.77 9.42 2.4 5.5 6.2 5.5c2.1 0 3.65 1.15 4.8 2.65C12.15 6.65 13.7 5.5 15.8 5.5c3.8 0 5.43 3.92 3.53 7.14C19 16.65 12 21 12 21z"/>
                </svg>
              </button>
            </div>
            <div class="product-body">
              <span class="product-cat">${p.category}</span>
              <h3 class="product-title">${p.name}</h3>
              <div class="product-rating">
                <span class="star" aria-hidden="true">&#9733;</span> <strong>${p.rating}</strong> (${p.reviews} reviews)
              </div>
              <div class="product-price-row">
                <span class="price-current">${fmt(p.price)}</span>
                ${p.compareAt ? `<span class="price-old">${fmt(p.compareAt)}</span>` : ""}
              </div>
              <div class="product-actions">
                <button type="button" class="btn btn-ghost btn-sm" data-quickview="${p.id}">Quick View</button>
                <button type="button" class="btn btn-primary btn-sm" data-add="${p.id}">Add to Cart</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function calcTotals() {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = state.promoApplied ? subtotal * 0.1 : 0;
    const discounted = Math.max(0, subtotal - discount);
    const shipping = subtotal === 0 || discounted >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = discounted + shipping;
    const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
    return { subtotal, discount, shipping, total, count };
  }

  function renderCart() {
    const { subtotal, discount, shipping, total, count } = calcTotals();
    cartCountEl.textContent = count;
    drawerCountEl.textContent = count;

    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - (subtotal - discount));
    const pct = Math.min(100, ((subtotal - discount) / FREE_SHIPPING_THRESHOLD) * 100);
    const shippingText = document.getElementById("shipping-text");
    const shippingFill = document.getElementById("shipping-fill");

    if (subtotal === 0) {
      shippingText.innerHTML = `Add <strong>${fmt(FREE_SHIPPING_THRESHOLD)}</strong> for <strong>Free Express Shipping</strong>`;
      shippingFill.style.width = "0%";
    } else if (remaining > 0) {
      shippingText.innerHTML = `Add <strong>${fmt(remaining)}</strong> more for <strong>Free Express Shipping</strong>`;
      shippingFill.style.width = `${pct}%`;
    } else {
      shippingText.innerHTML = `<strong>Unlocked!</strong> You qualify for <strong>Free Express Shipping</strong>`;
      shippingFill.style.width = "100%";
    }

    if (state.cart.length === 0) {
      cartItemsList.innerHTML = `
        <div class="cart-empty">
          <p>Your cart is currently empty.</p>
          <button type="button" class="btn btn-primary btn-sm" id="empty-shop-btn">Explore Products</button>
        </div>
      `;
      cartFooter.hidden = true;
      const emptyBtn = document.getElementById("empty-shop-btn");
      if (emptyBtn) {
        emptyBtn.addEventListener("click", () => {
          closeCart();
          document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
        });
      }
      return;
    }

    cartFooter.hidden = false;
    cartItemsList.innerHTML = state.cart
      .map(
        (item, idx) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <div class="cart-item-top">
              <div>
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-variant">${item.color}</div>
              </div>
              <button type="button" class="remove-item-btn" data-remove="${idx}">Remove</button>
            </div>
            <div class="cart-item-bottom">
              <div class="qty-stepper">
                <button type="button" data-dec="${idx}" aria-label="Decrease quantity">&minus;</button>
                <span>${item.qty}</span>
                <button type="button" data-inc="${idx}" aria-label="Increase quantity">+</button>
              </div>
              <strong>${fmt(item.price * item.qty)}</strong>
            </div>
          </div>
        </div>
      `
      )
      .join("");

    document.getElementById("summary-subtotal").textContent = fmt(subtotal);
    const discountRow = document.getElementById("discount-row");
    discountRow.hidden = !state.promoApplied;
    document.getElementById("summary-discount").textContent = `-${fmt(discount)}`;
    document.getElementById("summary-shipping").textContent = shipping === 0 ? "FREE" : fmt(shipping);
    document.getElementById("summary-total").textContent = fmt(total);
  }

  function addToCart(productId, chosenColor) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    const color = chosenColor || product.colors[0];
    const existing = state.cart.find((item) => item.id === product.id && item.color === color);

    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        color,
        qty: 1,
      });
    }

    saveState();
    renderCart();
    showToast(`Added "${product.name}" to cart`);
  }

  function openCart() {
    cartDrawer.classList.add("open");
    cartDrawer.setAttribute("aria-hidden", "false");
    drawerBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    drawerBackdrop.hidden = true;
    document.body.style.overflow = "";
  }

  function openQuickView(productId) {
    const p = PRODUCTS.find((item) => item.id === productId);
    if (!p) return;

    state.quickViewProductId = p.id;
    state.quickViewColor = p.colors[0];

    document.getElementById("qv-img").src = p.image;
    document.getElementById("qv-img").alt = p.name;
    document.getElementById("qv-cat").textContent = p.category;
    document.getElementById("qv-title").textContent = p.name;
    document.getElementById("qv-rating").innerHTML = `&#9733; <strong>${p.rating}</strong> &bull; ${p.reviews} verified reviews`;
    document.getElementById("qv-price").textContent = fmt(p.price);
    document.getElementById("qv-compare").textContent = p.compareAt ? fmt(p.compareAt) : "";
    document.getElementById("qv-desc").textContent = p.description;
    document.getElementById("qv-selected-color").textContent = state.quickViewColor;

    const swatchesEl = document.getElementById("qv-swatches");
    swatchesEl.innerHTML = p.colors
      .map(
        (c, i) => `<button type="button" class="swatch-btn ${i === 0 ? "active" : ""}" data-color="${c}">${c}</button>`
      )
      .join("");

    document.getElementById("qv-specs").innerHTML = p.specs.map((s) => `<li>${s}</li>`).join("");

    qvModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeQuickView() {
    qvModal.hidden = true;
    document.body.style.overflow = "";
  }

  function openCheckout() {
    closeCart();
    const { total, count } = calcTotals();
    document.getElementById("co-item-count").textContent = `${count} ${count === 1 ? "item" : "items"}`;
    document.getElementById("co-total").textContent = fmt(total);
    document.getElementById("checkout-form-view").hidden = false;
    document.getElementById("checkout-success-view").hidden = true;
    document.getElementById("checkout-error").textContent = "";
    checkoutModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeCheckout() {
    checkoutModal.hidden = true;
    document.body.style.overflow = "";
  }

  // Event Delegation: Product Grid
  productGrid.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add]");
    if (addBtn) {
      addToCart(addBtn.dataset.add);
      return;
    }

    const qvBtn = e.target.closest("[data-quickview]");
    if (qvBtn) {
      openQuickView(qvBtn.dataset.quickview);
      return;
    }

    const wishBtn = e.target.closest("[data-wish]");
    if (wishBtn) {
      const id = wishBtn.dataset.wish;
      if (state.wishlist.includes(id)) {
        state.wishlist = state.wishlist.filter((w) => w !== id);
        showToast("Removed from saved items");
      } else {
        state.wishlist.push(id);
        showToast("Saved to wishlist");
      }
      saveState();
      renderProducts();
    }
  });

  // Category Filters & Shortcuts
  function selectCategory(cat) {
    state.category = cat;
    state.wishlistOnly = false;
    document.querySelectorAll(".filter-pill").forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.category === cat);
    });
    renderProducts();
  }

  document.getElementById("category-filters").addEventListener("click", (e) => {
    const pill = e.target.closest(".filter-pill");
    if (!pill) return;
    selectCategory(pill.dataset.category);
  });

  document.querySelectorAll("[data-select-cat]").forEach((el) => {
    el.addEventListener("click", () => {
      selectCategory(el.dataset.selectCat);
      document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
    });
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    renderProducts();
  });

  searchInput.addEventListener("input", () => {
    state.search = searchInput.value;
    renderProducts();
  });

  wishlistFilterBtn.addEventListener("click", () => {
    state.wishlistOnly = !state.wishlistOnly;
    renderProducts();
    document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("reset-filters-btn").addEventListener("click", () => {
    state.category = "all";
    state.search = "";
    state.wishlistOnly = false;
    searchInput.value = "";
    selectCategory("all");
  });

  // Cart Drawer Controls
  document.getElementById("open-cart-btn").addEventListener("click", openCart);
  document.getElementById("close-cart-btn").addEventListener("click", closeCart);
  drawerBackdrop.addEventListener("click", closeCart);

  cartItemsList.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]");
    const dec = e.target.closest("[data-dec]");
    const rem = e.target.closest("[data-remove]");

    if (inc) {
      state.cart[Number(inc.dataset.inc)].qty += 1;
    } else if (dec) {
      const idx = Number(dec.dataset.dec);
      if (state.cart[idx].qty > 1) state.cart[idx].qty -= 1;
      else state.cart.splice(idx, 1);
    } else if (rem) {
      state.cart.splice(Number(rem.dataset.remove), 1);
    } else {
      return;
    }

    saveState();
    renderCart();
  });

  // Promo Code
  document.getElementById("promo-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("promo-input");
    const feedback = document.getElementById("promo-feedback");
    const code = input.value.trim().toUpperCase();

    if (code === "ABC10") {
      state.promoApplied = true;
      feedback.textContent = "Promo code ABC10 applied — 10% off!";
      feedback.style.color = "#059669";
      renderCart();
    } else {
      state.promoApplied = false;
      feedback.textContent = "Invalid code. Try ABC10 for 10% off.";
      feedback.style.color = "#dc2626";
      renderCart();
    }
  });

  // Copy Promo Buttons
  document.querySelectorAll("[data-code]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.dataset.code;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      showToast(`Promo code ${code} copied!`);
    });
  });

  // Quick-View Modal
  document.getElementById("qv-swatches").addEventListener("click", (e) => {
    const btn = e.target.closest(".swatch-btn");
    if (!btn) return;
    state.quickViewColor = btn.dataset.color;
    document.getElementById("qv-selected-color").textContent = state.quickViewColor;
    document.querySelectorAll("#qv-swatches .swatch-btn").forEach((b) => b.classList.toggle("active", b === btn));
  });

  document.getElementById("qv-add-btn").addEventListener("click", () => {
    if (state.quickViewProductId) {
      addToCart(state.quickViewProductId, state.quickViewColor);
      closeQuickView();
      openCart();
    }
  });

  document.getElementById("close-qv-btn").addEventListener("click", closeQuickView);
  qvModal.addEventListener("click", (e) => {
    if (e.target === qvModal) closeQuickView();
  });

  // Checkout Modal
  document.getElementById("checkout-btn").addEventListener("click", openCheckout);
  document.getElementById("close-checkout-btn").addEventListener("click", closeCheckout);
  document.getElementById("continue-shopping-btn").addEventListener("click", closeCheckout);
  checkoutModal.addEventListener("click", (e) => {
    if (e.target === checkoutModal) closeCheckout();
  });

  document.getElementById("checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("co-name").value.trim();
    const email = document.getElementById("co-email").value.trim();
    const address = document.getElementById("co-address").value.trim();
    const city = document.getElementById("co-city").value.trim();
    const zip = document.getElementById("co-zip").value.trim();
    const errEl = document.getElementById("checkout-error");

    if (!name || !address || !city || !zip || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errEl.textContent = "Please complete all required fields with a valid email.";
      return;
    }

    const orderNum = `#ABC-${Math.floor(10000 + Math.random() * 90000)}`;
    document.getElementById("order-customer").textContent = name;
    document.getElementById("order-id").textContent = orderNum;
    document.getElementById("order-email").textContent = email;

    document.getElementById("checkout-form-view").hidden = true;
    document.getElementById("checkout-success-view").hidden = false;

    state.cart = [];
    state.promoApplied = false;
    saveState();
    renderCart();
    e.target.reset();
  });

  // Newsletter
  document.getElementById("newsletter-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("newsletter-email");
    const msg = document.getElementById("newsletter-msg");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
      msg.textContent = "Please enter a valid email address.";
      msg.style.color = "#dc2626";
      return;
    }
    msg.textContent = "You're subscribed! Watch your inbox for exclusive drops and code ABC10.";
    msg.style.color = "#059669";
    input.value = "";
  });

  // Mobile Menu
  const mobileToggle = document.getElementById("mobile-toggle");
  const primaryNav = document.getElementById("primary-nav");
  mobileToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("open");
    mobileToggle.setAttribute("aria-expanded", String(isOpen));
  });

  primaryNav.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      primaryNav.classList.remove("open");
      mobileToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Escape key closes modals/drawer
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!qvModal.hidden) closeQuickView();
      if (!checkoutModal.hidden) closeCheckout();
      if (cartDrawer.classList.contains("open")) closeCart();
    }
  });

  // Initial render
  renderProducts();
  renderCart();
});
