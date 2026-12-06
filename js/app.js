(function () {
  "use strict";

  const DATA = window.CRUMB_DATA;
  const STORAGE_KEY = "crumb_store_state_v1";

  const ICONS = {
    scent: `
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M18 16c-1.5-2.5 1.5-4.5 0-7M24 15c-1.5-2.5 1.5-4.5 0-7M30 17c-1.5-2.2 1.2-3.8 0-6" />
        <path d="M15 21l.9 1.8 1.8.9-1.8.9-.9 1.8-.9-1.8-1.8-.9 1.8-.9z" />
        <path d="M33 20l.8 1.5 1.5.8-1.5.8-.8 1.5-.8-1.5-1.5-.8 1.5-.8z" />
        <path d="M9 32h11l5.2-2.6c1.6-.8 3.6-.1 4.2 1.4.5 1.2-.2 2.6-1.5 3.2L19 37H9z" />
        <path d="M9 29h6v9H9z" />
      </svg>
    `,
    noGrease: `
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M13 35C15 24 23 15 35 12c-2 11-10 19-22 23z" />
        <path d="M11 37L27 21" />
        <path d="M19 25l3-3M23 29l4-1M17 31l1-4" />
        <path d="M34 26c0 2.3-1.8 4-1.8 5.2a1.8 1.8 0 1 0 3.6 0c0-1.2-1.8-2.9-1.8-5.2z" />
        <path d="M15 13c0 1.6-1.3 2.8-1.3 3.7a1.3 1.3 0 1 0 2.6 0c0-.9-1.3-2.1-1.3-3.7z" />
      </svg>
    `,
    deepRepair: `
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M9 32h11l5.2-2.6c1.6-.8 3.6-.1 4.2 1.4.5 1.2-.2 2.6-1.5 3.2L19 37H9z" />
        <path d="M9 29h6v9H9z" />
        <path d="M23 23c0-6 4.5-10 10-10 0 5.5-4 10-10 10z" />
        <path d="M23 23l5-5" />
        <path d="M16 14l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" />
        <path d="M35 22l.8 1.5 1.5.8-1.5.8-.8 1.5-.8-1.5-1.5-.8 1.5-.8z" />
      </svg>
    `,
    basket: (color) => `
      <svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 10h14l-1.4 9.5a1.5 1.5 0 0 1-1.5 1.3H7.9a1.5 1.5 0 0 1-1.5-1.3L5 10z" />
        <path d="M9 10l2.5-5.5M15 10l-2.5-5.5" />
        <path d="M10 14v3M14 14v3" />
      </svg>
    `,
    lock: `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
    `
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatPrice(num) {
    return "$" + Number(num || 0).toFixed(2);
  }

  function loadPersistedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  const persisted = loadPersistedState();

  const state = {
    route: parseHashRoute(),
    cart: Array.isArray(persisted?.cart) ? persisted.cart : [],
    promoCode: persisted?.promoCode || null,
    spotlightIndex: 0,
    spotlightPaused: false,
    pdp: {
      activeImageIdx: 0,
      selectedPackId: "single",
      addCarabiner: false,
      quantity: 1,
      openAccordion: 0
    },
    checkout: {
      shippingMethodId: "standard",
      giftWrap: false,
      giftMessage: "",
      paymentTab: "card",
      contact: {
        fullName: "",
        email: "",
        phone: "",
        marketingOptIn: true
      },
      shipping: {
        country: "Ukraine",
        city: "",
        address: "",
        postalCode: ""
      },
      card: {
        number: "",
        expiry: "",
        cvc: "",
        holder: "",
        sameBilling: true
      },
      errors: {},
      submitting: false
    },
    lastOrder: persisted?.lastOrder || null
  };

  function persistState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cart: state.cart,
          promoCode: state.promoCode,
          lastOrder: state.lastOrder
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  function parseHashRoute() {
    const hash = (window.location.hash || "#home").replace(/^#/, "");
    if (hash.startsWith("product/")) {
      const slug = hash.slice("product/".length);
      const found = DATA.products.find((p) => p.slug === slug);
      if (found) return { view: "product", slug };
    }
    if (hash === "checkout") return { view: "checkout" };
    if (hash === "confirmation") return { view: "confirmation" };
    return { view: "home" };
  }

  function navigateTo(hash, options = {}) {
    if (window.location.hash === "#" + hash) {
      renderApp();
    } else {
      window.location.hash = hash;
    }
    if (!options.preserveScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  window.addEventListener("hashchange", () => {
    state.route = parseHashRoute();
    if (state.route.view === "product") {
      state.pdp.activeImageIdx = 0;
      state.pdp.selectedPackId = "single";
      state.pdp.addCarabiner = false;
      state.pdp.quantity = 1;
      state.pdp.openAccordion = 0;
    }
    renderApp();
    window.scrollTo({ top: 0, behavior: "instant" });
  });

  /* ---------- Spotlight Auto-Scroll Carousel ---------- */

  let spotlightTimer = null;

  function startSpotlightTimer() {
    stopSpotlightTimer();
    if (typeof setInterval !== "function") return;
    spotlightTimer = setInterval(() => {
      if (state.route.view !== "home" || state.spotlightPaused) return;
      const next = (state.spotlightIndex + 1) % DATA.products.length;
      setSpotlightSlide(next);
    }, 4200);
  }

  function stopSpotlightTimer() {
    if (spotlightTimer) {
      clearInterval(spotlightTimer);
      spotlightTimer = null;
    }
  }

  function setSpotlightSlide(idx) {
    state.spotlightIndex = idx;
    const track = document.getElementById("spotlight-track");
    const card = document.getElementById("spotlight-card");
    const titleEl = document.getElementById("spotlight-title");
    const subEl = document.getElementById("spotlight-sub");
    const descEl = document.getElementById("spotlight-desc");
    const product = DATA.products[idx] || DATA.products[0];

    if (track) {
      track.style.transform = `translateX(-${idx * 100}%)`;
    }

    if (card && titleEl && subEl && descEl) {
      card.classList.add("is-switching");
      card.setAttribute("data-open-product", product.slug);
      setTimeout(() => {
        titleEl.textContent = product.name;
        subEl.textContent = product.subtitle;
        descEl.textContent = product.shortDescription;
        card.classList.remove("is-switching");
      }, 160);
    }

    document.querySelectorAll(".spotlight-dot").forEach((dot, dIdx) => {
      dot.classList.toggle("active", dIdx === idx);
    });
  }

  /* ---------- Cart Logic ---------- */

  function getCartCount() {
    return state.cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  function getCartSubtotal() {
    return state.cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  }

  function getPromoDiscount(subtotal) {
    if (!state.promoCode) return 0;
    const promo = DATA.brand.promoCodes[state.promoCode];
    if (!promo) return 0;
    return +(subtotal * (promo.discountPercent / 100)).toFixed(2);
  }

  function getShippingCost(subtotalAfterDiscount, methodId = "standard") {
    if (subtotalAfterDiscount <= 0) return 0;
    const method = DATA.shippingMethods.find((m) => m.id === methodId) || DATA.shippingMethods[0];
    if (method.freeOverThreshold && subtotalAfterDiscount >= DATA.brand.freeShippingThreshold) {
      return 0;
    }
    return method.price;
  }

  function addToCart({ productId, packId = "single", addCarabiner = false, quantity = 1, openDrawer = true }) {
    const product = DATA.products.find((p) => p.id === productId);
    if (!product) return;

    const pack = DATA.packOptions.find((pk) => pk.id === packId) || DATA.packOptions[0];
    const unitPrice = pack.price + (addCarabiner ? DATA.brand.carabinerPrice : 0);
    const variantLabel = pack.label + (addCarabiner ? " + Carabiner" : "");
    const key = `${product.id}__${pack.id}__${addCarabiner ? "clip" : "noclip"}`;

    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.quantity += quantity;
    } else {
      state.cart.push({
        key,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        packId: pack.id,
        variantLabel,
        unitPrice,
        quantity,
        image: pack.id === "trio" ? "assets/hero-trio.png" : product.cardImage
      });
    }

    persistState();
    updateCartUI();
    bumpCartBadge();
    showToast(`Added ${product.name} to cart`);

    if (openDrawer) {
      openCartDrawer();
    }
  }

  function addTrioMerchToCart() {
    addToCart({
      productId: "white-strawberry",
      packId: "trio",
      addCarabiner: false,
      quantity: 1,
      openDrawer: true
    });
  }

  function updateCartItemQty(key, delta) {
    const item = state.cart.find((i) => i.key === key);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
      state.cart = state.cart.filter((i) => i.key !== key);
    }
    persistState();
    updateCartUI();
    if (state.route.view === "checkout") {
      renderCheckoutSummaryOnly();
    }
  }

  function removeCartItem(key) {
    state.cart = state.cart.filter((i) => i.key !== key);
    persistState();
    updateCartUI();
    if (state.route.view === "checkout") {
      renderApp();
    }
  }

  function bumpCartBadge() {
    const btn = document.getElementById("open-cart-btn");
    if (!btn) return;
    btn.classList.remove("bump");
    void btn.offsetWidth;
    btn.classList.add("bump");
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("crumb-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("visible");
    }, 2400);
  }

  /* ---------- Cart Drawer Rendering ---------- */

  function openCartDrawer() {
    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("cart-backdrop");
    if (!drawer || !backdrop) return;
    backdrop.hidden = false;
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    updateCartUI();
  }

  function closeCartDrawer() {
    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("cart-backdrop");
    if (!drawer || !backdrop) return;
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    backdrop.hidden = true;
    document.body.style.overflow = "";
  }

  function updateCartUI() {
    const count = getCartCount();
    const headerCount = document.getElementById("header-cart-count");
    const drawerCount = document.getElementById("drawer-cart-count");
    if (headerCount) headerCount.textContent = count;
    if (drawerCount) drawerCount.textContent = count;

    const subtotal = getCartSubtotal();
    const discount = getPromoDiscount(subtotal);
    const afterDiscount = Math.max(0, subtotal - discount);
    const shipping = getShippingCost(afterDiscount, "standard");
    const total = afterDiscount + shipping;

    const threshold = DATA.brand.freeShippingThreshold;
    const meterText = document.getElementById("shipping-meter-text");
    const barFill = document.getElementById("shipping-bar-fill");
    if (meterText && barFill) {
      const pct = Math.min(100, Math.round((afterDiscount / threshold) * 100));
      barFill.style.width = pct + "%";
      if (afterDiscount === 0) {
        meterText.textContent = `Free shipping on orders over ${formatPrice(threshold)}`;
      } else if (afterDiscount >= threshold) {
        meterText.textContent = "Free standard shipping unlocked";
      } else {
        meterText.textContent = `Add ${formatPrice(threshold - afterDiscount)} more for free shipping`;
      }
    }

    const container = document.getElementById("cart-items-container");
    const footer = document.getElementById("cart-footer");
    const upsell = document.getElementById("cart-upsell");
    if (!container || !footer || !upsell) return;

    if (state.cart.length === 0) {
      container.innerHTML = `
        <div class="cart-empty-state">
          <h3>Your bag is empty</h3>
          <p>Pick your favorite scent from White Strawberry, Raspberry &amp; Tulip, or Mint &amp; Matcha.</p>
          <button type="button" class="pill-btn pill-dark" id="drawer-browse-btn">Browse Lotions ↗</button>
        </div>
      `;
      footer.hidden = true;
      upsell.hidden = true;
      document.getElementById("drawer-browse-btn")?.addEventListener("click", () => {
        closeCartDrawer();
        goToLandingSection("our-lotions");
      });
      return;
    }

    footer.hidden = false;
    container.innerHTML = state.cart
      .map(
        (item) => `
      <div class="cart-item-row">
        <img class="cart-item-thumb" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
        <div class="cart-item-info">
          <div class="cart-item-top">
            <div>
              <h4 class="cart-item-name">${escapeHtml(item.name)}</h4>
              <p class="cart-item-variant">${escapeHtml(item.variantLabel)}</p>
            </div>
            <button type="button" class="cart-remove-btn" data-remove-key="${escapeHtml(item.key)}">remove</button>
          </div>
          <div class="cart-item-bottom">
            <div class="qty-mini">
              <button type="button" data-qty-key="${escapeHtml(item.key)}" data-qty-delta="-1" aria-label="Decrease quantity">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-qty-key="${escapeHtml(item.key)}" data-qty-delta="1" aria-label="Increase quantity">+</button>
            </div>
            <strong>${formatPrice(item.unitPrice * item.quantity)}</strong>
          </div>
        </div>
      </div>
    `
      )
      .join("");

    const presentIds = new Set(state.cart.map((i) => i.productId));
    const missing = DATA.products.find((p) => !presentIds.has(p.id));
    if (missing) {
      upsell.hidden = false;
      upsell.innerHTML = `
        <div class="upsell-row">
          <span style="font-size: 13px; font-weight: 600;">Add ${escapeHtml(missing.name)}</span>
          <button type="button" class="pill-btn pill-sm" data-upsell-id="${escapeHtml(missing.id)}">+ $18</button>
        </div>
      `;
    } else {
      upsell.hidden = true;
    }

    document.getElementById("drawer-subtotal").textContent = formatPrice(subtotal);
    const discRow = document.getElementById("drawer-discount-row");
    if (discount > 0) {
      discRow.hidden = false;
      discRow.querySelector("span").textContent = `Promo (${state.promoCode})`;
      document.getElementById("drawer-discount").textContent = `-${formatPrice(discount)}`;
    } else {
      discRow.hidden = true;
    }
    document.getElementById("drawer-shipping").textContent =
      shipping === 0 ? "FREE" : formatPrice(shipping);
    document.getElementById("drawer-total").textContent = formatPrice(total);
  }

  /* ---------- Landing Page View ---------- */

  function renderHome() {
    const activeProduct = DATA.products[state.spotlightIndex] || DATA.products[0];

    return `
      <!-- HERO SECTION -->
      <section class="hero-section">
        <div class="hero-meadow-bg" aria-hidden="true"></div>
        <div class="hero-stage">
          <h1 class="hero-wordmark">CRUMB</h1>

          <div class="hero-grid">
            <article class="hero-info-card">
              <div class="hero-info-head">
                <h2>A Whole New Level of Hydration for Your Hands</h2>
              </div>
              <div class="hero-info-body">
                <p>
                  Premium hand cream infused with active botanicals like Squalane and Shea Butter.
                  Restore your skin's natural barrier without the greasy residue.
                </p>

                <div class="hero-features">
                  <div class="hero-feature-item">
                    ${ICONS.scent}
                    <span>Signature Scent</span>
                  </div>
                  <div class="hero-feature-item">
                    ${ICONS.noGrease}
                    <span>No Greasy Feel</span>
                  </div>
                  <div class="hero-feature-item">
                    ${ICONS.deepRepair}
                    <span>Deep Repair</span>
                  </div>
                </div>

                <div class="hero-cta-row">
                  <button type="button" class="pill-btn pill-dark" id="hero-go-shopping">
                    Go Shopping <span>↗</span>
                  </button>
                  <button type="button" class="pill-btn" id="hero-learn-more">
                    Learn More <span>↗</span>
                  </button>
                </div>

                <div class="hero-rating">
                  <span class="hero-rating-stars" aria-label="4.8 out of 5 stars">★★★★☆</span>
                  <span class="hero-rating-caption">4.8/5 From 825 Reviews</span>
                </div>
              </div>
            </article>

            <div class="hero-tubes-visual">
              <img
                src="assets/hero-trio.png"
                alt="CRUMB hand cream collection"
              />
            </div>
          </div>
        </div>
      </section>

      <!-- OUR LOTIONS FRAMED GRID (Hover swaps to hand holding tube) -->
      <section class="lotions-section" id="our-lotions">
        <div class="lotions-meadow-bg" aria-hidden="true"></div>
        <div class="container">
          <div class="lotions-frame">
            <div class="lotions-header">
              <h2>Our Lotions</h2>
            </div>

            <div class="lotions-grid">
              ${DATA.products
                .map(
                  (p) => `
                <article class="lotion-card" data-open-product="${escapeHtml(p.slug)}">
                  <div class="lotion-media" style="background: ${p.surfaceColor};">
                    <img
                      class="lotion-img-default"
                      src="${escapeHtml(p.cardImage)}"
                      alt="${escapeHtml(p.name)} hand cream"
                    />
                    <img
                      class="lotion-img-hand"
                      src="${escapeHtml(p.closeupImage)}"
                      alt="Hand holding ${escapeHtml(p.name)} hand cream"
                    />
                  </div>
                  <div class="lotion-card-footer">
                    <span class="lotion-card-title" style="color: ${p.accentColor};">${escapeHtml(p.name)}</span>
                    <button
                      type="button"
                      class="basket-btn"
                      data-quick-add="${escapeHtml(p.id)}"
                      aria-label="Add ${escapeHtml(p.name)} to cart"
                    >
                      ${ICONS.basket(p.accentColor)}
                    </button>
                  </div>
                </article>
              `
                )
                .join("")}
            </div>
          </div>
        </div>
      </section>

      <!-- HORIZONTAL AUTO-SCROLLING SPOTLIGHT SECTION (Second gentle meadow) -->
      <section class="spotlight-section" id="discover-spotlight">
        <div class="spotlight-meadow-bg" aria-hidden="true"></div>
        <div class="container">
          <div class="spotlight-grid" id="spotlight-interactive-area">
            <div class="spotlight-carousel" id="spotlight-carousel">
              <div
                class="spotlight-track"
                id="spotlight-track"
                style="transform: translateX(-${state.spotlightIndex * 100}%);"
              >
                ${DATA.products
                  .map(
                    (p) => `
                  <div class="spotlight-slide" data-open-product="${escapeHtml(p.slug)}">
                    <img src="${escapeHtml(p.cutoutImage)}" alt="${escapeHtml(p.name)}" />
                  </div>
                `
                  )
                  .join("")}
              </div>
            </div>

            <article class="spotlight-card" id="spotlight-card" data-open-product="${escapeHtml(activeProduct.slug)}">
              <div class="spotlight-card-head">
                <h3 id="spotlight-title">${escapeHtml(activeProduct.name)}</h3>
              </div>
              <div class="spotlight-card-body">
                <span class="micro-label" id="spotlight-sub">${escapeHtml(activeProduct.subtitle)}</span>
                <p id="spotlight-desc">${escapeHtml(activeProduct.shortDescription)}</p>
              </div>
            </article>
          </div>

          <div class="spotlight-dots" aria-label="Choose featured hand cream">
            ${DATA.products
              .map(
                (p, idx) => `
              <button
                type="button"
                class="spotlight-dot ${idx === state.spotlightIndex ? "active" : ""}"
                data-spotlight-dot="${idx}"
                aria-label="Show ${escapeHtml(p.name)}"
              ></button>
            `
              )
              .join("")}
          </div>
        </div>
      </section>
    `;
  }

  /* ---------- Product Detail Page View ---------- */

  function renderProductPage(slug) {
    const product = DATA.products.find((p) => p.slug === slug) || DATA.products[0];
    const pack = DATA.packOptions.find((pk) => pk.id === state.pdp.selectedPackId) || DATA.packOptions[0];
    const unitPrice = pack.price + (state.pdp.addCarabiner ? DATA.brand.carabinerPrice : 0);
    const totalLinePrice = unitPrice * state.pdp.quantity;

    const gallerySlides = [
      {
        label: "Studio",
        src: product.cardImage,
        isCutout: false,
        bg: product.surfaceColor
      },
      {
        label: "Closeup",
        src: product.closeupImage,
        isCutout: false,
        bg: product.surfaceColor
      },
      {
        label: "Trio Set",
        src: "assets/hero-trio.png",
        isCutout: true,
        bg: "#F8F6EE"
      }
    ];
    const activeSlide = gallerySlides[state.pdp.activeImageIdx] || gallerySlides[0];
    const otherProducts = DATA.products.filter((p) => p.id !== product.id);

    return `
      <section class="pdp-page">
        <div class="pdp-meadow-backdrop" aria-hidden="true"></div>
        <div class="container">
          <div class="pdp-breadcrumb-bar">
            <button type="button" class="pill-btn pill-sm" id="pdp-back-home">← Back to All Lotions</button>
            <span class="breadcrumb-trail">CRUMB / ${escapeHtml(product.name)} · ${escapeHtml(product.volume)}</span>
          </div>

          <div class="pdp-main-frame">
            <div class="pdp-gallery">
              <div
                class="pdp-hero-image-box ${activeSlide.isCutout ? "is-cutout" : ""}"
                style="background: ${activeSlide.bg};"
              >
                <img src="${escapeHtml(activeSlide.src)}" alt="${escapeHtml(product.name)} — ${escapeHtml(activeSlide.label)}" />
              </div>

              <div class="pdp-thumbs">
                ${gallerySlides
                  .map(
                    (slide, idx) => `
                  <button
                    type="button"
                    class="pdp-thumb-btn ${idx === state.pdp.activeImageIdx ? "active" : ""}"
                    data-pdp-slide="${idx}"
                  >
                    <img src="${escapeHtml(slide.src)}" alt="${escapeHtml(slide.label)}" />
                    <span>${escapeHtml(slide.label)}</span>
                  </button>
                `
                  )
                  .join("")}
              </div>
            </div>

            <div class="pdp-details">
              <div class="pdp-header-block">
                <span class="micro-label" style="color: ${product.accentColor};">${escapeHtml(product.subtitle)}</span>
                <div class="pdp-title-row">
                  <h1>${escapeHtml(product.name)}</h1>
                  <span class="pdp-price-tag">${formatPrice(unitPrice)}</span>
                </div>
                <div class="pdp-rating-inline">
                  <span>★★★★☆</span>
                  <span>4.8 / 5 (${DATA.brand.reviewCount} reviews)</span>
                </div>
              </div>

              <div class="pdp-body-block">
                <p class="pdp-lead">${escapeHtml(product.fullDescription)}</p>

                <div class="scent-notes-row">
                  <div class="scent-note-cell">
                    <span>Top</span>
                    <strong>${escapeHtml(product.scentNotes.top)}</strong>
                  </div>
                  <div class="scent-note-cell">
                    <span>Heart</span>
                    <strong>${escapeHtml(product.scentNotes.heart)}</strong>
                  </div>
                  <div class="scent-note-cell">
                    <span>Base</span>
                    <strong>${escapeHtml(product.scentNotes.base)}</strong>
                  </div>
                </div>

                <div>
                  <span class="micro-label" style="margin-bottom: 10px;">Select size</span>
                  <div class="pack-options">
                    ${DATA.packOptions
                      .map(
                        (opt) => `
                      <button
                        type="button"
                        class="pack-option-btn ${opt.id === state.pdp.selectedPackId ? "selected" : ""}"
                        data-pdp-pack="${escapeHtml(opt.id)}"
                      >
                        <span>${escapeHtml(opt.label)}</span>
                        <span class="pack-option-right">
                          ${opt.badge ? `<span class="pack-save-badge">${escapeHtml(opt.badge)}</span>` : ""}
                          <span>${formatPrice(opt.price)}</span>
                        </span>
                      </button>
                    `
                      )
                      .join("")}
                  </div>
                </div>

                <label class="addon-row">
                  <span class="addon-row-left">
                    <input type="checkbox" id="pdp-carabiner-checkbox" ${state.pdp.addCarabiner ? "checked" : ""} />
                    <span>Include brushed steel keyring carabiner</span>
                  </span>
                  <strong>+$${DATA.brand.carabinerPrice}.00</strong>
                </label>

                <div class="pdp-purchase-row">
                  <div class="qty-stepper">
                    <button type="button" id="pdp-qty-dec" aria-label="Decrease quantity">−</button>
                    <span id="pdp-qty-val">${state.pdp.quantity}</span>
                    <button type="button" id="pdp-qty-inc" aria-label="Increase quantity">+</button>
                  </div>
                  <button type="button" class="pill-btn pill-dark pill-lg" id="pdp-add-to-cart">
                    Add to Cart — ${formatPrice(totalLinePrice)}
                  </button>
                </div>

                <button type="button" class="pill-btn pill-block" id="pdp-buy-now">
                  Buy Now <span>↗</span>
                </button>

                <div class="pdp-features-strip">
                  <div class="hero-feature-item">
                    ${ICONS.scent}
                    <span>Signature Scent</span>
                  </div>
                  <div class="hero-feature-item">
                    ${ICONS.noGrease}
                    <span>No Greasy Feel</span>
                  </div>
                  <div class="hero-feature-item">
                    ${ICONS.deepRepair}
                    <span>Deep Repair</span>
                  </div>
                </div>
              </div>

              <div class="pdp-accordions">
                <div class="accordion-item">
                  <button type="button" class="accordion-trigger" data-acc-idx="0">
                    <span>Key Ingredients</span>
                    <span>${state.pdp.openAccordion === 0 ? "−" : "+"}</span>
                  </button>
                  ${
                    state.pdp.openAccordion === 0
                      ? `
                    <div class="accordion-panel">
                      <div class="actives-list">
                        ${product.keyActives
                          .map(
                            (act) => `
                          <div class="active-row">
                            <strong>${escapeHtml(act.name)}</strong>
                            <span>${escapeHtml(act.benefit)}</span>
                          </div>
                        `
                          )
                          .join("")}
                      </div>
                      <p style="margin: 14px 0 0; font-size: 12px; color: var(--ink-muted);">
                        ${escapeHtml(product.ingredientsFull)}
                      </p>
                    </div>
                  `
                      : ""
                  }
                </div>

                <div class="accordion-item">
                  <button type="button" class="accordion-trigger" data-acc-idx="1">
                    <span>How to Use</span>
                    <span>${state.pdp.openAccordion === 1 ? "−" : "+"}</span>
                  </button>
                  ${
                    state.pdp.openAccordion === 1
                      ? `
                    <div class="accordion-panel">
                      Apply a small amount to clean hands and work across knuckles and cuticles. Squeeze gently from the crimped grommet end downward; clip onto keys or bag straps for everyday carry.
                    </div>
                  `
                      : ""
                  }
                </div>

                <div class="accordion-item">
                  <button type="button" class="accordion-trigger" data-acc-idx="2">
                    <span>Shipping &amp; Returns</span>
                    <span>${state.pdp.openAccordion === 2 ? "−" : "+"}</span>
                  </button>
                  ${
                    state.pdp.openAccordion === 2
                      ? `
                    <div class="accordion-panel">
                      Dispatched within 24 hours. Free standard shipping on orders over $35, with 30-day returns.
                    </div>
                  `
                      : ""
                  }
                </div>
              </div>
            </div>
          </div>

          <div class="pdp-section-block">
            <div class="pdp-section-head">
              <h2>Reviews</h2>
              <span style="font-size: 13px; color: var(--ink-muted);">4.8 / 5 from ${DATA.brand.reviewCount} reviews</span>
            </div>
            <div class="reviews-grid">
              ${product.reviews
                .map(
                  (rev) => `
                <article class="review-card">
                  <div class="review-meta">
                    <span><strong>${escapeHtml(rev.author)}</strong></span>
                    <span>${escapeHtml(rev.date)} · ${"★".repeat(rev.rating)}</span>
                  </div>
                  <h4>${escapeHtml(rev.title)}</h4>
                  <p>${escapeHtml(rev.body)}</p>
                </article>
              `
                )
                .join("")}
            </div>
          </div>

          <div class="pdp-section-block">
            <div class="pdp-section-head">
              <h2>Other Scents</h2>
            </div>
            <div class="related-grid">
              ${otherProducts
                .map(
                  (p) => `
                <article class="lotion-card" data-open-product="${escapeHtml(p.slug)}">
                  <div class="lotion-media" style="background: ${p.surfaceColor}; aspect-ratio: 4 / 3;">
                    <img class="lotion-img-default" src="${escapeHtml(p.cardImage)}" alt="${escapeHtml(p.name)}" />
                    <img class="lotion-img-hand" src="${escapeHtml(p.closeupImage)}" alt="Hand holding ${escapeHtml(p.name)}" />
                  </div>
                  <div class="lotion-card-footer">
                    <span class="lotion-card-title" style="color: ${p.accentColor};">${escapeHtml(p.name)}</span>
                    <button type="button" class="pill-btn pill-sm">View ↗</button>
                  </div>
                </article>
              `
                )
                .join("")}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ---------- Checkout Page & Card Payment ---------- */

  function detectCardBrand(numStr) {
    const digits = numStr.replace(/\D/g, "");
    if (/^4/.test(digits)) return "VISA";
    if (/^(5[1-5]|2[2-7])/.test(digits)) return "MASTERCARD";
    if (/^3[47]/.test(digits)) return "AMEX";
    if (/^6(?:011|5)/.test(digits)) return "DISCOVER";
    return "CARD";
  }

  function formatCardNumberInput(val) {
    const digits = val.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  }

  function formatExpiryInput(val) {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) {
      return digits.slice(0, 2) + " / " + digits.slice(2);
    }
    return digits;
  }

  function luhnValid(cardNumber) {
    const digits = cardNumber.replace(/\D/g, "");
    if (digits.length < 15 || digits.length > 16) return false;
    let sum = 0;
    let alternate = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let n = parseInt(digits[i], 10);
      if (alternate) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
      alternate = !alternate;
    }
    return sum % 10 === 0;
  }

  function computeCheckoutTotals() {
    const subtotal = getCartSubtotal();
    const discount = getPromoDiscount(subtotal);
    const afterDiscount = Math.max(0, subtotal - discount);
    const shipping = getShippingCost(afterDiscount, state.checkout.shippingMethodId);
    const giftWrap = state.checkout.giftWrap ? DATA.brand.giftWrapPrice : 0;
    const total = afterDiscount + shipping + giftWrap;
    return { subtotal, discount, shipping, giftWrap, total };
  }

  function renderCheckoutSummaryInner() {
    const { subtotal, discount, shipping, giftWrap, total } = computeCheckoutTotals();
    return `
      <div class="checkout-panel-head" style="border-bottom: 1px solid var(--border);">
        <h2>Order Summary</h2>
      </div>
      <div class="summary-items">
        ${state.cart
          .map(
            (item) => `
          <div class="summary-item">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
            <div>
              <strong style="font-size: 13.5px; display: block;">${escapeHtml(item.name)}</strong>
              <span style="font-size: 12px; color: var(--ink-muted);">${escapeHtml(item.variantLabel)} × ${item.quantity}</span>
            </div>
            <strong style="font-size: 13.5px;">${formatPrice(item.unitPrice * item.quantity)}</strong>
          </div>
        `
          )
          .join("")}
      </div>

      <div class="summary-totals-wrap">
        <div class="promo-row" style="margin-bottom: 12px;">
          <input
            type="text"
            id="checkout-promo-input"
            class="crumb-input"
            value="${escapeHtml(state.promoCode || "")}"
            placeholder="Promo code (CRUMB10)"
          />
          <button type="button" class="pill-btn pill-sm" id="checkout-promo-apply">apply</button>
        </div>

        <div class="drawer-totals" style="margin-top: 8px;">
          <div class="total-line">
            <span>Subtotal</span>
            <span>${formatPrice(subtotal)}</span>
          </div>
          ${
            discount > 0
              ? `
            <div class="total-line">
              <span>Promo (${escapeHtml(state.promoCode)})</span>
              <span>-${formatPrice(discount)}</span>
            </div>
          `
              : ""
          }
          <div class="total-line">
            <span>Delivery</span>
            <span>${shipping === 0 ? "FREE" : formatPrice(shipping)}</span>
          </div>
          ${
            giftWrap > 0
              ? `
            <div class="total-line">
              <span>Gift wrap &amp; note</span>
              <span>${formatPrice(giftWrap)}</span>
            </div>
          `
              : ""
          }
          <div class="total-line total-line-grand">
            <span>Total</span>
            <span>${formatPrice(total)}</span>
          </div>
        </div>

        <button
          type="submit"
          form="checkout-form"
          class="pill-btn pill-dark pill-block"
          id="checkout-submit-btn"
          ${state.checkout.submitting ? "disabled" : ""}
        >
          ${state.checkout.submitting ? "Processing..." : `Pay ${formatPrice(total)} <span>↗</span>`}
        </button>

        <div class="security-note">
          ${ICONS.lock}
          <span>Encrypted checkout</span>
        </div>
      </div>
    `;
  }

  function renderCheckoutSummaryOnly() {
    const el = document.getElementById("checkout-summary-box");
    if (el) el.innerHTML = renderCheckoutSummaryInner();
    bindCheckoutSummaryEvents();
  }

  function renderCheckoutPage() {
    if (state.cart.length === 0) {
      return `
        <section class="checkout-page">
          <div class="container">
            <div class="crumb-box" style="padding: 48px 28px; text-align: center; max-width: 560px; margin: 40px auto;">
              <h1 style="margin: 0 0 10px;">Your bag is empty</h1>
              <p style="margin: 0 0 22px; color: var(--ink-muted);">
                Add a hand cream first to proceed to checkout.
              </p>
              <button type="button" class="pill-btn pill-dark" id="empty-checkout-shop">
                Shop Lotions <span>↗</span>
              </button>
            </div>
          </div>
        </section>
      `;
    }

    const { contact, shipping, card, errors } = state.checkout;
    const subtotalAfterDisc = Math.max(0, getCartSubtotal() - getPromoDiscount(getCartSubtotal()));
    const cardBrand = detectCardBrand(card.number);
    const previewNum = card.number ? card.number : "•••• •••• •••• ••••";
    const previewHolder = card.holder ? card.holder : (contact.fullName || "YOUR NAME");
    const previewExp = card.expiry ? card.expiry : "MM / YY";
    const previewCvc = card.cvc ? "•".repeat(card.cvc.length) : "•••";

    return `
      <section class="checkout-page">
        <div class="container">
          <div class="checkout-steps-bar">
            <button type="button" class="pill-btn pill-sm" id="checkout-back-shop">← Continue Shopping</button>
            <div class="checkout-steps" aria-label="Checkout progress">
              <span class="step-pill active">Contact</span>
              <span class="step-pill active">Shipping</span>
              <span class="step-pill active">Payment</span>
            </div>
          </div>

          <div class="checkout-layout">
            <form id="checkout-form" class="checkout-form-stack" novalidate>
              <div class="checkout-panel">
                <div class="checkout-panel-head">
                  <h2>1. Contact Information</h2>
                </div>
                <div class="checkout-panel-body">
                  <div class="form-field">
                    <label for="co-fullname">Full Name</label>
                    <input
                      id="co-fullname"
                      type="text"
                      class="crumb-input ${errors.fullName ? "is-invalid" : ""}"
                      value="${escapeHtml(contact.fullName)}"
                      placeholder="Sofiia Bernacka"
                      autocomplete="name"
                    />
                    ${errors.fullName ? `<span class="field-error">${escapeHtml(errors.fullName)}</span>` : ""}
                  </div>

                  <div class="form-grid-2">
                    <div class="form-field">
                      <label for="co-email">Email</label>
                      <input
                        id="co-email"
                        type="email"
                        class="crumb-input ${errors.email ? "is-invalid" : ""}"
                        value="${escapeHtml(contact.email)}"
                        placeholder="you@example.com"
                        autocomplete="email"
                      />
                      ${errors.email ? `<span class="field-error">${escapeHtml(errors.email)}</span>` : ""}
                    </div>
                    <div class="form-field">
                      <label for="co-phone">Phone</label>
                      <input
                        id="co-phone"
                        type="tel"
                        class="crumb-input ${errors.phone ? "is-invalid" : ""}"
                        value="${escapeHtml(contact.phone)}"
                        placeholder="+380 67 123 4567"
                        autocomplete="tel"
                      />
                      ${errors.phone ? `<span class="field-error">${escapeHtml(errors.phone)}</span>` : ""}
                    </div>
                  </div>

                  <label class="addon-row" style="border-bottom: none; padding-bottom: 0;">
                    <span class="addon-row-left">
                      <input type="checkbox" id="co-marketing" ${contact.marketingOptIn ? "checked" : ""} />
                      <span style="font-size: 13px; color: var(--ink-muted);">Email me tracking updates and new scent releases</span>
                    </span>
                  </label>
                </div>
              </div>

              <div class="checkout-panel">
                <div class="checkout-panel-head">
                  <h2>2. Shipping Address</h2>
                </div>
                <div class="checkout-panel-body">
                  <div class="form-grid-2">
                    <div class="form-field">
                      <label for="co-country">Country</label>
                      <select id="co-country" class="crumb-input">
                        ${["Ukraine", "Poland", "Germany", "United Kingdom", "United States", "France"]
                          .map(
                            (c) =>
                              `<option value="${c}" ${shipping.country === c ? "selected" : ""}>${c}</option>`
                          )
                          .join("")}
                      </select>
                    </div>
                    <div class="form-field">
                      <label for="co-city">City</label>
                      <input
                        id="co-city"
                        type="text"
                        class="crumb-input ${errors.city ? "is-invalid" : ""}"
                        value="${escapeHtml(shipping.city)}"
                        placeholder="Kyiv"
                        autocomplete="address-level2"
                      />
                      ${errors.city ? `<span class="field-error">${escapeHtml(errors.city)}</span>` : ""}
                    </div>
                  </div>

                  <div class="form-grid-2">
                    <div class="form-field">
                      <label for="co-address">Street Address / Post Branch</label>
                      <input
                        id="co-address"
                        type="text"
                        class="crumb-input ${errors.address ? "is-invalid" : ""}"
                        value="${escapeHtml(shipping.address)}"
                        placeholder="24 Khreshchatyk St, Apt 12"
                        autocomplete="street-address"
                      />
                      ${errors.address ? `<span class="field-error">${escapeHtml(errors.address)}</span>` : ""}
                    </div>
                    <div class="form-field">
                      <label for="co-postal">Postal Code</label>
                      <input
                        id="co-postal"
                        type="text"
                        class="crumb-input ${errors.postalCode ? "is-invalid" : ""}"
                        value="${escapeHtml(shipping.postalCode)}"
                        placeholder="01001"
                        autocomplete="postal-code"
                      />
                      ${errors.postalCode ? `<span class="field-error">${escapeHtml(errors.postalCode)}</span>` : ""}
                    </div>
                  </div>

                  <div style="margin-top: 16px;">
                    <span class="micro-label" style="margin-bottom: 8px;">Delivery Method</span>
                    <div class="shipping-method-list">
                      ${DATA.shippingMethods
                        .map((m) => {
                          const cost = getShippingCost(subtotalAfterDisc, m.id);
                          const isSelected = state.checkout.shippingMethodId === m.id;
                          return `
                          <label class="shipping-method-card ${isSelected ? "selected" : ""}">
                            <span class="shipping-method-left">
                              <input
                                type="radio"
                                name="shippingMethod"
                                value="${escapeHtml(m.id)}"
                                ${isSelected ? "checked" : ""}
                              />
                              <span>
                                <span class="shipping-method-name">${escapeHtml(m.name)} (${escapeHtml(m.eta)})</span><br />
                                <span class="shipping-method-desc">${escapeHtml(m.description)}</span>
                              </span>
                            </span>
                            <strong>${cost === 0 ? "FREE" : formatPrice(cost)}</strong>
                          </label>
                        `;
                        })
                        .join("")}
                    </div>
                  </div>

                  <label class="addon-row" style="margin-top: 10px; border-bottom: none;">
                    <span class="addon-row-left">
                      <input type="checkbox" id="co-giftwrap" ${state.checkout.giftWrap ? "checked" : ""} />
                      <span>Gift wrap &amp; handwritten note</span>
                    </span>
                    <strong>+$${DATA.brand.giftWrapPrice}.00</strong>
                  </label>

                  ${
                    state.checkout.giftWrap
                      ? `
                    <div class="form-field" style="margin-top: 10px;">
                      <label for="co-giftmsg">Gift Message</label>
                      <textarea
                        id="co-giftmsg"
                        rows="2"
                        class="crumb-input"
                        placeholder="Add a note for the recipient..."
                      >${escapeHtml(state.checkout.giftMessage)}</textarea>
                    </div>
                  `
                      : ""
                  }
                </div>
              </div>

              <div class="checkout-panel">
                <div class="checkout-panel-head">
                  <h2>3. Payment</h2>
                </div>
                <div class="checkout-panel-body">
                  <div class="payment-tabs" role="tablist">
                    <button
                      type="button"
                      class="payment-tab-btn ${state.checkout.paymentTab === "card" ? "active" : ""}"
                      data-pay-tab="card"
                    >
                      Card
                    </button>
                    <button
                      type="button"
                      class="payment-tab-btn ${state.checkout.paymentTab === "apple" ? "active" : ""}"
                      data-pay-tab="apple"
                    >
                      Apple Pay
                    </button>
                    <button
                      type="button"
                      class="payment-tab-btn ${state.checkout.paymentTab === "google" ? "active" : ""}"
                      data-pay-tab="google"
                    >
                      Google Pay
                    </button>
                  </div>

                  ${
                    state.checkout.paymentTab === "card"
                      ? `
                    <div class="card-preview-wrap">
                      <div class="visual-card">
                        <div class="visual-card-top">
                          <div class="card-chip"></div>
                          <span class="card-brand-badge" id="card-brand-badge">${cardBrand}</span>
                        </div>
                        <div class="visual-card-number" id="preview-card-number">${escapeHtml(previewNum)}</div>
                        <div class="visual-card-bottom">
                          <div>
                            <span class="visual-card-label">Cardholder</span>
                            <span class="visual-card-val" id="preview-card-holder">${escapeHtml(previewHolder)}</span>
                          </div>
                          <div>
                            <span class="visual-card-label">Expires</span>
                            <span class="visual-card-val" id="preview-card-exp">${escapeHtml(previewExp)}</span>
                          </div>
                          <div class="card-cvc-pill" id="preview-card-cvc">CVC ${escapeHtml(previewCvc)}</div>
                        </div>
                      </div>
                    </div>

                    <div class="form-field">
                      <label for="co-card-number">Card Number</label>
                      <input
                        id="co-card-number"
                        type="text"
                        inputmode="numeric"
                        maxlength="19"
                        class="crumb-input ${errors.cardNumber ? "is-invalid" : ""}"
                        value="${escapeHtml(card.number)}"
                        placeholder="4242 4242 4242 4242"
                        autocomplete="cc-number"
                      />
                      ${errors.cardNumber ? `<span class="field-error">${escapeHtml(errors.cardNumber)}</span>` : ""}
                    </div>

                    <div class="form-grid-2">
                      <div class="form-field">
                        <label for="co-card-expiry">Expiration (MM / YY)</label>
                        <input
                          id="co-card-expiry"
                          type="text"
                          inputmode="numeric"
                          maxlength="7"
                          class="crumb-input ${errors.cardExpiry ? "is-invalid" : ""}"
                          value="${escapeHtml(card.expiry)}"
                          placeholder="08 / 29"
                          autocomplete="cc-exp"
                        />
                        ${errors.cardExpiry ? `<span class="field-error">${escapeHtml(errors.cardExpiry)}</span>` : ""}
                      </div>
                      <div class="form-field">
                        <label for="co-card-cvc">CVC</label>
                        <input
                          id="co-card-cvc"
                          type="password"
                          inputmode="numeric"
                          maxlength="4"
                          class="crumb-input ${errors.cardCvc ? "is-invalid" : ""}"
                          value="${escapeHtml(card.cvc)}"
                          placeholder="•••"
                          autocomplete="cc-csc"
                        />
                        ${errors.cardCvc ? `<span class="field-error">${escapeHtml(errors.cardCvc)}</span>` : ""}
                      </div>
                    </div>

                    <div class="form-field">
                      <label for="co-card-holder">Name on Card</label>
                      <input
                        id="co-card-holder"
                        type="text"
                        class="crumb-input ${errors.cardHolder ? "is-invalid" : ""}"
                        value="${escapeHtml(card.holder)}"
                        placeholder="SOFIIA BERNACKA"
                        autocomplete="cc-name"
                      />
                      ${errors.cardHolder ? `<span class="field-error">${escapeHtml(errors.cardHolder)}</span>` : ""}
                    </div>

                    <label class="addon-row" style="border-bottom: none; padding-bottom: 0;">
                      <span class="addon-row-left">
                        <input type="checkbox" id="co-same-billing" ${card.sameBilling ? "checked" : ""} />
                        <span style="font-size: 13px; color: var(--ink-muted);">Billing address matches shipping address</span>
                      </span>
                    </label>
                  `
                      : `
                    <div class="express-wallet-box">
                      <h3 style="margin: 0 0 6px;">
                        ${state.checkout.paymentTab === "apple" ? "Apple Pay" : "Google Pay"}
                      </h3>
                      <p style="margin: 0; font-size: 13.5px; color: var(--ink-muted);">
                        Confirm your shipping details above, then click Pay to authorize.
                      </p>
                    </div>
                  `
                  }
                </div>
              </div>
            </form>

            <aside class="checkout-summary" id="checkout-summary-box">
              ${renderCheckoutSummaryInner()}
            </aside>
          </div>
        </div>
      </section>
    `;
  }

  /* ---------- Order Confirmation View ---------- */

  function renderConfirmationPage() {
    const order = state.lastOrder;
    if (!order) {
      return `
        <section class="confirmation-wrap">
          <div class="container">
            <div class="crumb-box" style="padding: 48px; text-align: center; max-width: 560px; margin: 0 auto;">
              <h2>No order found</h2>
              <button type="button" class="pill-btn pill-dark" id="conf-go-home">Return to Store ↗</button>
            </div>
          </div>
        </section>
      `;
    }

    return `
      <section class="confirmation-wrap">
        <div class="container">
          <article class="confirmation-card">
            <div class="confirmation-banner">
              <span class="micro-label" style="color: #f6ef9c;">ORDER ${escapeHtml(order.id)}</span>
              <h1>Thank you, ${escapeHtml(order.customerName.split(" ")[0])}</h1>
              <p style="margin: 0; opacity: 0.9; font-size: 14.5px;">
                Confirmation sent to <strong>${escapeHtml(order.email)}</strong>.
              </p>
            </div>

            <div class="confirmation-body">
              <div class="receipt-meta-grid">
                <div class="receipt-meta-cell">
                  <span class="micro-label">Delivery</span>
                  <strong>${escapeHtml(order.eta)}</strong>
                </div>
                <div class="receipt-meta-cell">
                  <span class="micro-label">Payment</span>
                  <strong>${escapeHtml(order.paymentSummary)}</strong>
                </div>
                <div class="receipt-meta-cell">
                  <span class="micro-label">Destination</span>
                  <strong>${escapeHtml(order.city)}, ${escapeHtml(order.country)}</strong>
                </div>
              </div>

              <div style="margin-bottom: 20px;">
                ${order.items
                  .map(
                    (it) => `
                  <div style="display: flex; justify-content: space-between; padding: 11px 0; border-bottom: 1px solid var(--hairline); font-size: 14px;">
                    <span><strong>${escapeHtml(it.name)}</strong> — ${escapeHtml(it.variantLabel)} × ${it.quantity}</span>
                    <strong>${formatPrice(it.unitPrice * it.quantity)}</strong>
                  </div>
                `
                  )
                  .join("")}
                <div style="padding: 14px 0 0; display: flex; justify-content: space-between; font-size: 16px; font-weight: 700;">
                  <span>Total Paid</span>
                  <span>${formatPrice(order.total)}</span>
                </div>
              </div>

              ${
                order.giftMessage
                  ? `
                <div style="padding: 12px 0; border-top: 1px solid var(--hairline); margin-bottom: 20px; font-size: 13.5px;">
                  <span class="micro-label">Gift Note</span>
                  <p style="margin: 4px 0 0;">"${escapeHtml(order.giftMessage)}"</p>
                </div>
              `
                  : ""
              }

              <button type="button" class="pill-btn pill-dark pill-lg" id="conf-continue-btn">
                Continue Shopping <span>↗</span>
              </button>
            </div>
          </article>
        </div>
      </section>
    `;
  }

  /* ---------- Event Binding ---------- */

  function goToLandingSection(sectionId) {
    if (state.route.view !== "home") {
      window.location.hash = "home";
      setTimeout(() => {
        const target = document.getElementById(sectionId);
        if (target) target.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      const target = document.getElementById(sectionId);
      if (target) target.scrollIntoView({ behavior: "smooth" });
    }
  }

  function openInfoModal(modalKey) {
    const modalData = DATA.modals[modalKey];
    const backdrop = document.getElementById("info-modal-backdrop");
    const title = document.getElementById("info-modal-title");
    const body = document.getElementById("info-modal-body");
    if (!backdrop || !title || !body) return;

    if (modalKey === "merch") {
      const trio = DATA.merchItems[0];
      title.textContent = trio.name;
      body.innerHTML = `
        <div style="display: grid; grid-template-columns: 120px 1fr; gap: 18px; align-items: center;">
          <img src="${escapeHtml(trio.image)}" alt="${escapeHtml(trio.name)}" style="background: var(--cream); padding: 8px;" />
          <div>
            <h4 style="margin: 0 0 6px;">${escapeHtml(trio.name)} — $${trio.price}.00</h4>
            <p style="margin: 0 0 14px; font-size: 13.5px; color: #2b3426;">${escapeHtml(trio.description)}</p>
            <button type="button" class="pill-btn pill-dark pill-sm" id="modal-add-trio">
              Add Trio to Cart — $${trio.price} ↗
            </button>
          </div>
        </div>
      `;
      backdrop.hidden = false;
      document.getElementById("modal-add-trio")?.addEventListener("click", () => {
        backdrop.hidden = true;
        addTrioMerchToCart();
      });
      return;
    }

    if (!modalData) return;
    title.textContent = modalData.title;
    body.innerHTML = modalData.items
      .map(
        (item) => `
      <div class="modal-qa-row">
        <h4>${escapeHtml(item.q)}</h4>
        <p>${escapeHtml(item.a)}</p>
      </div>
    `
      )
      .join("");
    backdrop.hidden = false;
  }

  function bindGlobalListeners() {
    document.addEventListener("click", (e) => {
      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) {
        const dest = navBtn.getAttribute("data-nav");
        if (dest === "shop") goToLandingSection("our-lotions");
        if (dest === "discover") goToLandingSection("discover-spotlight");
        if (dest === "merch") openInfoModal("merch");
        return;
      }

      const modalBtn = e.target.closest("[data-modal]");
      if (modalBtn) {
        openInfoModal(modalBtn.getAttribute("data-modal"));
        return;
      }

      const quickAddBtn = e.target.closest("[data-quick-add]");
      if (quickAddBtn) {
        e.stopPropagation();
        const productId = quickAddBtn.getAttribute("data-quick-add");
        addToCart({ productId, packId: "single", quantity: 1, openDrawer: true });
        return;
      }

      const openProd = e.target.closest("[data-open-product]");
      if (openProd) {
        const slug = openProd.getAttribute("data-open-product");
        navigateTo(`product/${slug}`);
        return;
      }

      const remBtn = e.target.closest("[data-remove-key]");
      if (remBtn) {
        removeCartItem(remBtn.getAttribute("data-remove-key"));
        return;
      }

      const qtyBtn = e.target.closest("[data-qty-key]");
      if (qtyBtn) {
        const key = qtyBtn.getAttribute("data-qty-key");
        const delta = parseInt(qtyBtn.getAttribute("data-qty-delta"), 10);
        updateCartItemQty(key, delta);
        return;
      }

      const upsellBtn = e.target.closest("[data-upsell-id]");
      if (upsellBtn) {
        addToCart({
          productId: upsellBtn.getAttribute("data-upsell-id"),
          packId: "single",
          quantity: 1,
          openDrawer: true
        });
      }
    });

    document.getElementById("open-cart-btn")?.addEventListener("click", openCartDrawer);
    document.getElementById("close-cart-btn")?.addEventListener("click", closeCartDrawer);
    document.getElementById("cart-backdrop")?.addEventListener("click", closeCartDrawer);

    document.getElementById("drawer-promo-apply")?.addEventListener("click", () => {
      const input = document.getElementById("drawer-promo-input");
      const feedback = document.getElementById("drawer-promo-feedback");
      if (!input || !feedback) return;
      const code = input.value.trim().toUpperCase();
      if (DATA.brand.promoCodes[code]) {
        state.promoCode = code;
        persistState();
        feedback.textContent = `Applied ${code} (${DATA.brand.promoCodes[code].label})`;
        feedback.style.color = "#4f6d3d";
        updateCartUI();
      } else {
        feedback.textContent = "Invalid code. Try CRUMB10.";
        feedback.style.color = "#b42318";
      }
    });

    document.getElementById("proceed-checkout-btn")?.addEventListener("click", () => {
      closeCartDrawer();
      navigateTo("checkout");
    });

    document.getElementById("close-info-modal")?.addEventListener("click", () => {
      document.getElementById("info-modal-backdrop").hidden = true;
    });
    document.getElementById("info-modal-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "info-modal-backdrop") {
        e.currentTarget.hidden = true;
      }
    });
  }

  function bindViewEvents() {
    if (state.route.view === "home") {
      document.getElementById("hero-go-shopping")?.addEventListener("click", () => goToLandingSection("our-lotions"));
      document.getElementById("hero-learn-more")?.addEventListener("click", () => goToLandingSection("discover-spotlight"));

      const spotArea = document.getElementById("spotlight-interactive-area");
      spotArea?.addEventListener("mouseenter", () => { state.spotlightPaused = true; });
      spotArea?.addEventListener("mouseleave", () => { state.spotlightPaused = false; });

      document.querySelectorAll("[data-spotlight-dot]").forEach((dot) => {
        dot.addEventListener("click", () => {
          const idx = parseInt(dot.getAttribute("data-spotlight-dot"), 10);
          setSpotlightSlide(idx);
        });
      });

      startSpotlightTimer();
    } else {
      stopSpotlightTimer();
    }

    if (state.route.view === "product") {
      document.getElementById("pdp-back-home")?.addEventListener("click", () => navigateTo("home"));

      document.querySelectorAll("[data-pdp-slide]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.pdp.activeImageIdx = parseInt(btn.getAttribute("data-pdp-slide"), 10);
          renderApp();
        });
      });

      document.querySelectorAll("[data-pdp-pack]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.pdp.selectedPackId = btn.getAttribute("data-pdp-pack");
          renderApp();
        });
      });

      document.getElementById("pdp-carabiner-checkbox")?.addEventListener("change", (e) => {
        state.pdp.addCarabiner = e.target.checked;
        renderApp();
      });

      document.getElementById("pdp-qty-dec")?.addEventListener("click", () => {
        if (state.pdp.quantity > 1) {
          state.pdp.quantity -= 1;
          renderApp();
        }
      });

      document.getElementById("pdp-qty-inc")?.addEventListener("click", () => {
        state.pdp.quantity += 1;
        renderApp();
      });

      document.getElementById("pdp-add-to-cart")?.addEventListener("click", () => {
        const product = DATA.products.find((p) => p.slug === state.route.slug) || DATA.products[0];
        addToCart({
          productId: product.id,
          packId: state.pdp.selectedPackId,
          addCarabiner: state.pdp.addCarabiner,
          quantity: state.pdp.quantity,
          openDrawer: true
        });
      });

      document.getElementById("pdp-buy-now")?.addEventListener("click", () => {
        const product = DATA.products.find((p) => p.slug === state.route.slug) || DATA.products[0];
        addToCart({
          productId: product.id,
          packId: state.pdp.selectedPackId,
          addCarabiner: state.pdp.addCarabiner,
          quantity: state.pdp.quantity,
          openDrawer: false
        });
        navigateTo("checkout");
      });

      document.querySelectorAll("[data-acc-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = parseInt(btn.getAttribute("data-acc-idx"), 10);
          state.pdp.openAccordion = state.pdp.openAccordion === idx ? -1 : idx;
          renderApp();
        });
      });
    }

    if (state.route.view === "checkout") {
      document.getElementById("empty-checkout-shop")?.addEventListener("click", () => goToLandingSection("our-lotions"));
      document.getElementById("checkout-back-shop")?.addEventListener("click", () => navigateTo("home"));

      const bindInput = (id, pathObj, key) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("input", (e) => {
          pathObj[key] = e.target.value;
          if (state.checkout.errors[key]) {
            delete state.checkout.errors[key];
            e.target.classList.remove("is-invalid");
          }
          if (id === "co-fullname" && !state.checkout.card.holder) {
            const pv = document.getElementById("preview-card-holder");
            if (pv) pv.textContent = e.target.value || "YOUR NAME";
          }
        });
      };

      bindInput("co-fullname", state.checkout.contact, "fullName");
      bindInput("co-email", state.checkout.contact, "email");
      bindInput("co-phone", state.checkout.contact, "phone");
      bindInput("co-city", state.checkout.shipping, "city");
      bindInput("co-address", state.checkout.shipping, "address");
      bindInput("co-postal", state.checkout.shipping, "postalCode");

      document.getElementById("co-marketing")?.addEventListener("change", (e) => {
        state.checkout.contact.marketingOptIn = e.target.checked;
      });
      document.getElementById("co-country")?.addEventListener("change", (e) => {
        state.checkout.shipping.country = e.target.value;
      });

      document.querySelectorAll('input[name="shippingMethod"]').forEach((radio) => {
        radio.addEventListener("change", (e) => {
          state.checkout.shippingMethodId = e.target.value;
          renderApp();
        });
      });

      document.getElementById("co-giftwrap")?.addEventListener("change", (e) => {
        state.checkout.giftWrap = e.target.checked;
        renderApp();
      });

      document.getElementById("co-giftmsg")?.addEventListener("input", (e) => {
        state.checkout.giftMessage = e.target.value;
      });

      document.querySelectorAll("[data-pay-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.checkout.paymentTab = btn.getAttribute("data-pay-tab");
          renderApp();
        });
      });

      const numEl = document.getElementById("co-card-number");
      if (numEl) {
        numEl.addEventListener("input", (e) => {
          const formatted = formatCardNumberInput(e.target.value);
          e.target.value = formatted;
          state.checkout.card.number = formatted;
          const pv = document.getElementById("preview-card-number");
          if (pv) pv.textContent = formatted || "•••• •••• •••• ••••";
          const brandBadge = document.getElementById("card-brand-badge");
          if (brandBadge) brandBadge.textContent = detectCardBrand(formatted);
        });
      }

      const expEl = document.getElementById("co-card-expiry");
      if (expEl) {
        expEl.addEventListener("input", (e) => {
          const formatted = formatExpiryInput(e.target.value);
          e.target.value = formatted;
          state.checkout.card.expiry = formatted;
          const pv = document.getElementById("preview-card-exp");
          if (pv) pv.textContent = formatted || "MM / YY";
        });
      }

      const cvcEl = document.getElementById("co-card-cvc");
      if (cvcEl) {
        cvcEl.addEventListener("input", (e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
          e.target.value = digits;
          state.checkout.card.cvc = digits;
          const pv = document.getElementById("preview-card-cvc");
          if (pv) pv.textContent = "CVC " + (digits ? "•".repeat(digits.length) : "•••");
        });
      }

      const holderEl = document.getElementById("co-card-holder");
      if (holderEl) {
        holderEl.addEventListener("input", (e) => {
          state.checkout.card.holder = e.target.value;
          const pv = document.getElementById("preview-card-holder");
          if (pv) pv.textContent = e.target.value || state.checkout.contact.fullName || "YOUR NAME";
        });
      }

      document.getElementById("co-same-billing")?.addEventListener("change", (e) => {
        state.checkout.card.sameBilling = e.target.checked;
      });

      bindCheckoutSummaryEvents();
      document.getElementById("checkout-form")?.addEventListener("submit", handleCheckoutSubmit);
    }

    if (state.route.view === "confirmation") {
      document.getElementById("conf-go-home")?.addEventListener("click", () => navigateTo("home"));
      document.getElementById("conf-continue-btn")?.addEventListener("click", () => navigateTo("home"));
    }
  }

  function bindCheckoutSummaryEvents() {
    document.getElementById("checkout-promo-apply")?.addEventListener("click", () => {
      const inp = document.getElementById("checkout-promo-input");
      if (!inp) return;
      const code = inp.value.trim().toUpperCase();
      if (DATA.brand.promoCodes[code]) {
        state.promoCode = code;
        persistState();
        showToast(`Promo ${code} applied`);
        renderCheckoutSummaryOnly();
      } else {
        showToast("Try code CRUMB10");
      }
    });
  }

  function validateCheckoutForm() {
    const errs = {};
    const { contact, shipping, card, paymentTab } = state.checkout;

    if (!contact.fullName.trim() || contact.fullName.trim().length < 2) {
      errs.fullName = "Enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) {
      errs.email = "Enter a valid email address.";
    }
    if (contact.phone.replace(/\D/g, "").length < 7) {
      errs.phone = "Enter a valid phone number.";
    }
    if (!shipping.city.trim()) {
      errs.city = "City is required.";
    }
    if (!shipping.address.trim()) {
      errs.address = "Address is required.";
    }
    if (!shipping.postalCode.trim()) {
      errs.postalCode = "Postal code is required.";
    }

    if (paymentTab === "card") {
      const digits = card.number.replace(/\D/g, "");
      if (digits.length < 15 || !luhnValid(digits)) {
        errs.cardNumber = "Enter a valid card number.";
      }
      const expMatch = card.expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/);
      if (!expMatch) {
        errs.cardExpiry = "Use MM / YY format.";
      } else {
        const mm = parseInt(expMatch[1], 10);
        const yy = 2000 + parseInt(expMatch[2], 10);
        const now = new Date();
        const curYm = now.getFullYear() * 12 + (now.getMonth() + 1);
        const expYm = yy * 12 + mm;
        if (mm < 1 || mm > 12 || expYm < curYm) {
          errs.cardExpiry = "Card expiration date is invalid.";
        }
      }
      if (!/^\d{3,4}$/.test(card.cvc)) {
        errs.cardCvc = "Enter 3 or 4 digit CVC.";
      }
      if (!card.holder.trim()) {
        errs.cardHolder = "Enter cardholder name.";
      }
    }

    state.checkout.errors = errs;
    return Object.keys(errs).length === 0;
  }

  function handleCheckoutSubmit(e) {
    e.preventDefault();
    if (!validateCheckoutForm()) {
      renderApp();
      const firstInvalid = document.querySelector(".is-invalid");
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        firstInvalid.focus();
      }
      showToast("Please check highlighted fields");
      return;
    }

    state.checkout.submitting = true;
    renderCheckoutSummaryOnly();

    setTimeout(() => {
      const { total } = computeCheckoutTotals();
      const method =
        DATA.shippingMethods.find((m) => m.id === state.checkout.shippingMethodId) || DATA.shippingMethods[0];

      let paymentSummary = "Apple Pay";
      if (state.checkout.paymentTab === "google") {
        paymentSummary = "Google Pay";
      } else if (state.checkout.paymentTab === "card") {
        const digits = state.checkout.card.number.replace(/\D/g, "");
        paymentSummary = `${detectCardBrand(digits)} •••• ${digits.slice(-4)}`;
      }

      const orderId = "CRB-" + Math.floor(100000 + Math.random() * 900000);
      state.lastOrder = {
        id: orderId,
        createdAt: new Date().toISOString(),
        customerName: state.checkout.contact.fullName.trim(),
        email: state.checkout.contact.email.trim(),
        city: state.checkout.shipping.city.trim(),
        country: state.checkout.shipping.country,
        eta: method.eta,
        paymentSummary,
        giftMessage: state.checkout.giftWrap ? state.checkout.giftMessage.trim() : "",
        items: state.cart.map((i) => ({ ...i })),
        total
      };

      state.cart = [];
      state.promoCode = null;
      state.checkout.submitting = false;
      state.checkout.card.number = "";
      state.checkout.card.cvc = "";
      persistState();
      updateCartUI();
      navigateTo("confirmation");
    }, 900);
  }

  function renderApp() {
    const root = document.getElementById("app-root");
    if (!root) return;

    if (state.route.view === "product") {
      root.innerHTML = renderProductPage(state.route.slug);
    } else if (state.route.view === "checkout") {
      root.innerHTML = renderCheckoutPage();
    } else if (state.route.view === "confirmation") {
      root.innerHTML = renderConfirmationPage();
    } else {
      root.innerHTML = renderHome();
    }

    updateCartUI();
    bindViewEvents();
  }

  bindGlobalListeners();
  renderApp();
})();
