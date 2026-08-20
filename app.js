const STORAGE_KEYS = {
  cart: 'tshirtstudio.cart',
  wishlist: 'tshirtstudio.wishlist',
  orders: 'tshirtstudio.orders',
  coupon: 'tshirtstudio.coupon',
  currentOrder: 'tshirtstudio.currentOrder',
  recent: 'tshirtstudio.recent'
};

const products = [
  {
    id: 'round-neck',
    type: 'Round Neck',
    name: 'Classic Round Neck T-Shirt',
    category: 'Casual',
    price: 899,
    originalPrice: 1499,
    rating: 4.6,
    reviews: 1240,
    colors: ['Red', 'Black', 'White'],
    sizes: ['S', 'M', 'L'],
    description: 'Crafted for everyday comfort, this classic round neck tee combines a soft-touch feel with a relaxed shape that works for all-day wear.',
    material: 'Premium cotton blend with breathable finish',
    fit: 'Regular fit; easy and comfortable',
    sizeGuide: 'Model is wearing size M; chest width 42 cm; length 27 inches',
    images: {
      Red: '/images/products/crew-neck/crew-neck-red.jpg',
      Black: '/images/products/crew-neck/crew-neck-black.jpg',
      White: '/images/products/crew-neck/crew-neck-white.jpg'
    }
  },
  {
    id: 'v-neck',
    type: 'V Neck',
    name: 'Premium V Neck T-Shirt',
    category: 'Premium',
    price: 1099,
    originalPrice: 1799,
    rating: 4.8,
    reviews: 760,
    colors: ['Red', 'Black', 'White'],
    sizes: ['S', 'M', 'L'],
    description: 'A modern v-neck silhouette with elevated styling, softer cotton, and a premium drape designed for a refined everyday wardrobe.',
    material: '100% combed cotton with stretch comfort',
    fit: 'Slim-trim regular fit with premium shaping',
    sizeGuide: 'Check sleeve length and shoulder width for the ideal fit; recommended size M for an easy relaxed look',
    images: {
      Red: '/images/products/v-neck/v-neck-red.jpg',
      Black: '/images/products/v-neck/v-neck-black.jpg',
      White: '/images/products/v-neck/v-neck-white.jpg'
    }
  },
  {
    id: 'polo',
    type: 'Polo',
    name: 'Classic Polo T-Shirt',
    category: 'Smart Casual',
    price: 1299,
    originalPrice: 2199,
    rating: 4.7,
    reviews: 980,
    colors: ['Red', 'Black', 'White'],
    sizes: ['S', 'M', 'L'],
    description: 'Refined enough for casual Fridays and laid-back weekends, this classic polo tee brings a structured collar and premium feel to your look.',
    material: 'Cotton pique knit with a polished finish',
    fit: 'Tailored regular fit with a structured collar',
    sizeGuide: 'Choose your usual shirt size for an easy, clean fit; M is ideal for a standard everyday wear',
    images: {
      Red: '/images/products/polo/polo-red.jpg',
      Black: '/images/products/polo/polo-black.jpg',
      White: '/images/products/polo/polo-white.jpg'
    }
  }
];

const state = {
  cart: readStorage(STORAGE_KEYS.cart, []),
  wishlist: readStorage(STORAGE_KEYS.wishlist, []),
  orders: readStorage(STORAGE_KEYS.orders, []),
  coupon: readStorage(STORAGE_KEYS.coupon, null),
  currentOrder: readStorage(STORAGE_KEYS.currentOrder, null),
  recent: readStorage(STORAGE_KEYS.recent, [])
};

const formatCurrency = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
const getProductById = (id) => products.find((product) => product.id === id);
const saveStorage = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const badgeCount = (key) => {
  const target = document.querySelector(`[data-count="${key}"]`);
  if (!target) return;
  const data = key === 'cart' ? state.cart : state.wishlist;
  target.textContent = data.length;
  target.classList.toggle('hidden', data.length === 0);
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function updateHeaderCounts() {
  badgeCount('cart');
  badgeCount('wishlist');
}

function attachSearch() {
  const searchInput = document.querySelector('[data-search]');
  if (!searchInput) return;
  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      const query = searchInput.value.trim();
      window.location.href = `shop.html${query ? `?q=${encodeURIComponent(query)}` : ''}`;
    }
  });
}

function getActiveCoupon() {
  return state.coupon && state.coupon.code === 'PRATHEEP50' ? state.coupon : null;
}

function calculateOrderSummary(items, couponOverride = null) {
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const activeCoupon = couponOverride || getActiveCoupon();
  const discount = activeCoupon ? subtotal * 0.5 : 0;
  const delivery = subtotal === 0 ? 0 : (activeCoupon || subtotal >= 999 ? 0 : 79);
  const total = subtotal - discount + delivery;
  return { subtotal, discount, delivery, total };
}

function setCouponState(code) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, message: 'Please enter a coupon code.' };
  }
  if (normalized !== 'PRATHEEP50') {
    return { valid: false, message: 'Invalid coupon code.' };
  }
  state.coupon = { code: normalized, appliedAt: Date.now() };
  saveStorage(STORAGE_KEYS.coupon, state.coupon);
  return { valid: true, message: 'PRATHEEP50 applied — 50% OFF' };
}

function clearCouponState() {
  state.coupon = null;
  saveStorage(STORAGE_KEYS.coupon, null);
}

function getRecentProducts() {
  const ids = state.recent.map((item) => item.id);
  return products.filter((product) => ids.includes(product.id)).slice(0, 4);
}

function addRecentProduct(productId) {
  if (!productId) return;
  const next = state.recent.filter((item) => item.id !== productId);
  next.unshift({ id: productId });
  state.recent = next.slice(0, 6);
  saveStorage(STORAGE_KEYS.recent, state.recent);
}

function renderHomePage() {
  const featured = products.slice(0, 4);
  const list = document.getElementById('featuredProducts');
  if (list) {
    list.innerHTML = featured.map((product) => productCardHtml(product)).join('');
  }
  const bestSellers = products.slice().reverse();
  const bestList = document.getElementById('bestSellers');
  if (bestList) {
    bestList.innerHTML = bestSellers.map((product) => productCardHtml(product)).join('');
  }
  const recent = getRecentProducts();
  const recentList = document.getElementById('recentlyViewed');
  if (recentList) {
    recentList.innerHTML = recent.length ? recent.map((product) => productCardHtml(product)).join('') : '<div class="empty-state">No recent products yet.</div>';
  }
  bindWishlistAndCartButtons();
}

function productCardHtml(product) {
  const price = product.price;
  const original = product.originalPrice;
  const discount = Math.round(((original - price) / original) * 100);
  const colors = product.colors.slice(0, 4);
  return `
    <article class="product-card">
      <div class="product-image-wrap">
        <button class="wishlist-btn ${state.wishlist.includes(product.id) ? 'active' : ''}" data-wishlist="${product.id}" aria-label="Add to wishlist">♥</button>
        <a href="product.html?id=${product.id}"><img src="${product.images[product.colors[0]]}" alt="${product.name}" /></a>
      </div>
      <div class="product-body">
        <div class="product-meta">
          <span class="rating">★ ${product.rating}</span>
          <span class="discount-badge">${discount}% OFF</span>
        </div>
        <div class="product-name"><a href="product.html?id=${product.id}">${product.name}</a></div>
        <div class="price-row">
          <span class="price">${formatCurrency(price)}</span>
          <span class="original-price">${formatCurrency(original)}</span>
        </div>
        <div class="color-dots">
          ${colors.map((color) => `<span class="color-dot" style="background:${getColorHex(color)}"></span>`).join('')}
        </div>
        <div class="product-actions">
          <button class="action-btn" data-view-product="${product.id}">View Product</button>
          <button class="action-btn primary" data-add-cart="${product.id}">Add to Cart</button>
        </div>
      </div>
    </article>
  `;
}

function getColorHex(color) {
  const map = { Red: '#d81f26', Black: '#111827', White: '#ffffff' };
  return map[color] || '#d81f26';
}

function bindWishlistAndCartButtons() {
  document.querySelectorAll('[data-wishlist]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      const productId = button.dataset.wishlist;
      toggleWishlist(productId);
      button.classList.toggle('active', state.wishlist.includes(productId));
    });
  });

  document.querySelectorAll('[data-view-product]').forEach((button) => {
    button.addEventListener('click', () => {
      window.location.href = `product.html?id=${button.dataset.viewProduct}`;
    });
  });

  document.querySelectorAll('[data-add-cart]').forEach((button) => {
    button.addEventListener('click', () => {
      const product = getProductById(button.dataset.addCart);
      if (!product) return;
      const firstColor = product.colors[0];
      const firstSize = product.sizes[0];
      addToCart(product.id, { color: firstColor, size: firstSize, quantity: 1 });
      showToast(`${product.name} added to cart`);
    });
  });
}

function renderShopPage() {
  const container = document.getElementById('shopGrid');
  const noResults = document.getElementById('noResults');
  const query = new URLSearchParams(window.location.search).get('q') || '';
  const sortSelect = document.getElementById('sortSelect');
  const categorySelect = document.getElementById('categorySelect');
  const sizeSelect = document.getElementById('sizeSelect');
  const colorSelect = document.getElementById('colorSelect');

  const applyFilters = () => {
    let filtered = products.filter((product) => {
      const matchesQuery = !query || [product.name, product.type, product.category, ...product.colors].join(' ').toLowerCase().includes(query.toLowerCase());
      const matchesCategory = !categorySelect.value || product.category === categorySelect.value;
      const matchesSize = !sizeSelect.value || product.sizes.includes(sizeSelect.value);
      const matchesColor = !colorSelect.value || product.colors.includes(colorSelect.value);
      return matchesQuery && matchesCategory && matchesSize && matchesColor;
    });

    const sortMode = sortSelect.value;
    filtered = [...filtered].sort((a, b) => {
      if (sortMode === 'price-asc') return a.price - b.price;
      if (sortMode === 'price-desc') return b.price - a.price;
      if (sortMode === 'rating') return b.rating - a.rating;
      if (sortMode === 'popularity') return b.reviews - a.reviews;
      return 0;
    });

    if (container) {
      container.innerHTML = filtered.length ? filtered.map((product) => productCardHtml(product)).join('') : '';
    }
    if (noResults) noResults.classList.toggle('hidden', filtered.length > 0);
    bindWishlistAndCartButtons();
  };

  if (sortSelect) sortSelect.addEventListener('change', applyFilters);
  if (categorySelect) categorySelect.addEventListener('change', applyFilters);
  if (sizeSelect) sizeSelect.addEventListener('change', applyFilters);
  if (colorSelect) colorSelect.addEventListener('change', applyFilters);
  applyFilters();
}

function renderProductPage() {
  const id = new URLSearchParams(window.location.search).get('id');
  const product = getProductById(id);
  const detailRoot = document.getElementById('productDetail');
  if (!product || !detailRoot) return;
  addRecentProduct(product.id);

  const selectedColor = product.colors[0];
  const selectedSize = product.sizes[0];
  let currentColor = selectedColor;
  let currentSize = selectedSize;
  let quantity = 1;

  detailRoot.innerHTML = `
    <div class="product-detail-grid">
      <div>
        <div class="gallery-main">
          <img id="mainProductImage" src="${product.images[currentColor]}" alt="${product.name} ${currentColor}" />
        </div>
        <div class="gallery-thumbs">
          ${product.colors.map((color) => `
            <button class="thumb-btn ${color === currentColor ? 'active' : ''}" data-thumb="${color}" aria-label="Select ${color} variant">
              <img src="${product.images[color]}" alt="${product.name} ${color}" />
            </button>
          `).join('')}
        </div>
      </div>
      <div class="product-info">
        <div class="rating-row">
          <span class="rating">★ ${product.rating}</span>
          <span>${product.reviews} Reviews</span>
        </div>
        <h1>${product.name}</h1>
        <p>${product.description}</p>
        <div class="price-block">
          <span class="price">${formatCurrency(product.price)}</span>
          <span class="original-price">${formatCurrency(product.originalPrice)}</span>
          <span class="discount-badge">${Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF</span>
        </div>

        <div class="selection-group">
          <div class="selection-header">
            <strong>Color</strong>
            <span>${currentColor}</span>
          </div>
          <div class="option-list">
            ${product.colors.map((color) => `
              <button class="option-swatch ${color === currentColor ? 'selected' : ''}" data-color="${color}" title="${color}" style="background:${getColorHex(color)}"></button>
            `).join('')}
          </div>
        </div>

        <div class="selection-group">
          <div class="selection-header">
            <strong>Size</strong>
            <span>${currentSize}</span>
          </div>
          <div class="option-list">
            ${product.sizes.map((size) => `
              <button class="option-pill ${size === currentSize ? 'selected' : ''}" data-size="${size}">${size}</button>
            `).join('')}
          </div>
        </div>

        <div class="product-actions-row">
          <div class="qty-control">
            <button type="button" data-qty="decrease">−</button>
            <span id="selectedQty">${quantity}</span>
            <button type="button" data-qty="increase">+</button>
          </div>
          <button class="primary-btn" id="addToCartBtn">Add to Cart</button>
          <button class="secondary-btn" id="buyNowBtn">Buy Now</button>
          <button class="wishlist-btn ${state.wishlist.includes(product.id) ? 'active' : ''}" id="detailWishlistBtn">♥</button>
        </div>

        <div class="Pincode">
          <input type="text" id="pincodeInput" class="input" placeholder="Check delivery pincode" maxlength="6" />
          <button class="pincode-btn" id="pincodeBtn">Check</button>
        </div>

        <div class="detail-meta">
          <dl>
            <dt>Material</dt>
            <dd>${product.material}</dd>
            <dt>Fit</dt>
            <dd>${product.fit}</dd>
            <dt>Size Guide</dt>
            <dd>${product.sizeGuide}</dd>
          </dl>
        </div>
      </div>
    </div>
    <div class="meta-boxes">
      <div class="meta-box">
        <h4>Premium Comfort</h4>
        <p>Soft fabric feel designed to stay comfortable from day to night.</p>
      </div>
      <div class="meta-box">
        <h4>Quick Delivery</h4>
        <p>Dispatch in 24–48 hours with free delivery on eligible orders.</p>
      </div>
      <div class="meta-box">
        <h4>Easy Returns</h4>
        <p>7-day simple returns for a stress-free shopping experience.</p>
      </div>
    </div>
  `;

  function updateImage() {
    const image = document.getElementById('mainProductImage');
    if (image) image.src = product.images[currentColor];
    document.querySelectorAll('[data-thumb]').forEach((button) => {
      button.classList.toggle('active', button.dataset.thumb === currentColor);
    });
    document.querySelectorAll('[data-color]').forEach((button) => {
      button.classList.toggle('selected', button.dataset.color === currentColor);
    });
    document.querySelectorAll('[data-size]').forEach((button) => {
      button.classList.toggle('selected', button.dataset.size === currentSize);
    });
    const display = document.querySelector('.selection-header span');
    if (display) display.textContent = currentColor;
    const sizeLabel = document.querySelectorAll('.selection-header')[1]?.querySelector('span');
    if (sizeLabel) sizeLabel.textContent = currentSize;
  }

  document.querySelectorAll('[data-thumb]').forEach((button) => {
    button.addEventListener('click', () => {
      currentColor = button.dataset.thumb;
      updateImage();
    });
  });

  document.querySelectorAll('[data-color]').forEach((button) => {
    button.addEventListener('click', () => {
      currentColor = button.dataset.color;
      updateImage();
    });
  });

  document.querySelectorAll('[data-size]').forEach((button) => {
    button.addEventListener('click', () => {
      currentSize = button.dataset.size;
      updateImage();
    });
  });

  document.querySelectorAll('[data-qty]').forEach((button) => {
    button.addEventListener('click', () => {
      quantity = button.dataset.qty === 'increase' ? quantity + 1 : Math.max(1, quantity - 1);
      const qtyText = document.getElementById('selectedQty');
      if (qtyText) qtyText.textContent = quantity;
    });
  });

  document.getElementById('addToCartBtn')?.addEventListener('click', () => {
    if (!currentColor || !currentSize) {
      showToast('Please select a color and size.');
      return;
    }
    addToCart(product.id, { color: currentColor, size: currentSize, quantity });
    showToast(`${product.name} added to cart`);
  });

  document.getElementById('buyNowBtn')?.addEventListener('click', () => {
    if (!currentColor || !currentSize) {
      showToast('Please select a color and size.');
      return;
    }
    addToCart(product.id, { color: currentColor, size: currentSize, quantity });
    window.location.href = 'checkout.html';
  });

  document.getElementById('detailWishlistBtn')?.addEventListener('click', () => {
    toggleWishlist(product.id);
    const btn = document.getElementById('detailWishlistBtn');
    btn.classList.toggle('active', state.wishlist.includes(product.id));
  });

  document.getElementById('pincodeBtn')?.addEventListener('click', () => {
    const pincode = document.getElementById('pincodeInput').value.trim();
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      showToast('Enter a valid 6-digit pincode');
      return;
    }
    showToast(`Delivery available in ${pincode}`);
  });

  updateImage();
}

function addToCart(productId, itemData) {
  const product = getProductById(productId);
  if (!product) return;
  const cartItem = {
    id: `${productId}-${itemData.color}-${itemData.size}`,
    productId,
    productName: product.name,
    price: product.price,
    color: itemData.color,
    size: itemData.size,
    quantity: itemData.quantity || 1,
    image: product.images[itemData.color] || product.images[product.colors[0]]
  };

  const existingIndex = state.cart.findIndex((entry) => entry.productId === productId && entry.color === itemData.color && entry.size === itemData.size);
  if (existingIndex >= 0) {
    state.cart[existingIndex].quantity += itemData.quantity || 1;
  } else {
    state.cart.push(cartItem);
  }
  saveStorage(STORAGE_KEYS.cart, state.cart);
  updateHeaderCounts();
}

function toggleWishlist(productId) {
  if (state.wishlist.includes(productId)) {
    state.wishlist = state.wishlist.filter((item) => item !== productId);
    showToast('Removed from wishlist');
  } else {
    state.wishlist.push(productId);
    showToast('Added to wishlist');
  }
  saveStorage(STORAGE_KEYS.wishlist, state.wishlist);
  updateHeaderCounts();
}

function renderCartPage() {
  const list = document.getElementById('cartItems');
  const summary = document.getElementById('cartSummary');
  if (!list || !summary) return;

  list.innerHTML = state.cart.length ? state.cart.map((item) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.productName} ${item.color}" />
      <div>
        <h4>${item.productName}</h4>
        <div class="summary-row">
          <span>Color: ${item.color}</span>
          <span>Size: ${item.size}</span>
        </div>
        <div class="cart-actions">
          <div class="qty-control">
            <button type="button" data-cart-dec="${item.id}">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-cart-inc="${item.id}">+</button>
          </div>
          <span><strong>${formatCurrency(item.price * item.quantity)}</strong></span>
        </div>
      </div>
      <div>
        <button class="text-link" data-cart-remove="${item.id}">Remove</button>
      </div>
    </div>
  `).join('') : '<div class="empty-state">Your cart is empty. Explore trending tees and add a few favorites.</div>';

  const { subtotal, discount, delivery, total } = calculateOrderSummary(state.cart.map((item) => ({ ...item, price: item.price }))); 
  summary.innerHTML = `
    <div class="summary-box">
      <h3>Order Summary</h3>
      <div class="total-line"><span>Subtotal</span><strong>${formatCurrency(subtotal)}</strong></div>
      <div class="total-line"><span>Discount</span><strong>- ${formatCurrency(discount)}</strong></div>
      <div class="total-line"><span>Delivery</span><strong>${formatCurrency(delivery)}</strong></div>
      <div class="total-line grand"><span>Total</span><strong>${formatCurrency(total)}</strong></div>
      ${getActiveCoupon() ? '<div class="coupon-tag">✓ PRATHEEP50 applied — 50% OFF</div>' : ''}
      <div class="coupon-row">
        <input id="couponInput" class="input" type="text" placeholder="Enter coupon code" value="${getActiveCoupon() ? getActiveCoupon().code : ''}" />
        <button class="secondary-btn" id="applyCouponBtn">Apply</button>
      </div>
      <div class="coupon-message" id="couponMessage"></div>
      <div class="product-actions-row" style="margin-top:16px;">
        <a href="shop.html" class="secondary-btn" style="display:inline-flex;align-items:center;justify-content:center;">Continue Shopping</a>
        <a href="checkout.html" class="primary-btn" style="display:inline-flex;align-items:center;justify-content:center;">Proceed to Checkout</a>
      </div>
    </div>
  `;

  const couponMessage = document.getElementById('couponMessage');
  if (couponMessage && getActiveCoupon()) {
    couponMessage.textContent = 'PRATHEEP50 applied — 50% OFF';
    couponMessage.style.color = '#1f9d61';
  }

  document.getElementById('applyCouponBtn')?.addEventListener('click', () => {
    const input = document.getElementById('couponInput');
    const message = setCouponState(input.value);
    if (!message.valid) {
      couponMessage.textContent = message.message;
      couponMessage.style.color = '#d81f26';
      return;
    }
    couponMessage.textContent = message.message;
    couponMessage.style.color = '#1f9d61';
    renderCartPage();
  });

  document.querySelectorAll('[data-cart-inc]').forEach((button) => {
    button.addEventListener('click', () => updateCartQuantity(button.dataset.cartInc, 1));
  });
  document.querySelectorAll('[data-cart-dec]').forEach((button) => {
    button.addEventListener('click', () => updateCartQuantity(button.dataset.cartDec, -1));
  });
  document.querySelectorAll('[data-cart-remove]').forEach((button) => {
    button.addEventListener('click', () => removeCartItem(button.dataset.cartRemove));
  });
}

function updateCartQuantity(itemId, delta) {
  const itemIndex = state.cart.findIndex((entry) => entry.id === itemId);
  if (itemIndex === -1) return;
  state.cart[itemIndex].quantity = Math.max(1, state.cart[itemIndex].quantity + delta);
  saveStorage(STORAGE_KEYS.cart, state.cart);
  renderCartPage();
}

function removeCartItem(itemId) {
  state.cart = state.cart.filter((entry) => entry.id !== itemId);
  saveStorage(STORAGE_KEYS.cart, state.cart);
  renderCartPage();
  updateHeaderCounts();
}

function renderCheckoutPage() {
  const form = document.getElementById('checkoutForm');
  const orderSummary = document.getElementById('checkoutSummary');
  if (!form || !orderSummary) return;

  const items = state.cart;
  const { subtotal, discount, delivery, total } = calculateOrderSummary(items);

  orderSummary.innerHTML = `
    <div class="summary-box">
      <h3>Order Summary</h3>
      ${items.map((item) => `
        <div class="total-line">
          <span>${item.productName} (${item.color}, ${item.size}) × ${item.quantity}</span>
          <strong>${formatCurrency(item.price * item.quantity)}</strong>
        </div>
      `).join('')}
      <div class="total-line"><span>Subtotal</span><strong>${formatCurrency(subtotal)}</strong></div>
      <div class="total-line"><span>Discount</span><strong>- ${formatCurrency(discount)}</strong></div>
      <div class="total-line"><span>Delivery</span><strong>${formatCurrency(delivery)}</strong></div>
      <div class="total-line grand"><span>Total</span><strong>${formatCurrency(total)}</strong></div>
    </div>
  `;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const details = {
      fullName: data.get('fullName')?.toString().trim(),
      mobile: data.get('mobile')?.toString().trim(),
      email: data.get('email')?.toString().trim(),
      address: data.get('address')?.toString().trim(),
      houseNumber: data.get('houseNumber')?.toString().trim(),
      area: data.get('area')?.toString().trim(),
      city: data.get('city')?.toString().trim(),
      state: data.get('state')?.toString().trim(),
      pincode: data.get('pincode')?.toString().trim(),
      paymentMethod: data.get('paymentMethod')?.toString() || 'COD'
    };

    const missing = Object.entries(details).filter(([key, value]) => key !== 'email' && !value);
    if (missing.length) {
      showToast('Please fill in all required details before checkout.');
      return;
    }

    if (details.mobile.length < 10 || !/^[6-9]\d{9}$/.test(details.mobile)) {
      showToast('Enter a valid mobile number.');
      return;
    }

    if (details.paymentMethod !== 'COD') {
      showToast('Online payment demo is not completed in this mock flow. Please choose Cash on Delivery.');
      return;
    }

    const orderId = `TS${Date.now().toString().slice(-8)}`;
    const newOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerName: details.fullName,
      mobile: details.mobile,
      email: details.email,
      address: `${details.houseNumber}, ${details.address}, ${details.area}, ${details.city}, ${details.state} - ${details.pincode}`,
      items: state.cart.map((entry) => ({
        productId: entry.productId,
        productName: entry.productName,
        color: entry.color,
        size: entry.size,
        quantity: entry.quantity,
        price: entry.price,
        image: entry.image
      })),
      subtotal,
      discount,
      delivery,
      total,
      paymentMethod: 'Cash on Delivery',
      status: 'Order Placed',
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
    };

    state.orders.unshift(newOrder);
    state.currentOrder = newOrder;
    saveStorage(STORAGE_KEYS.orders, state.orders);
    saveStorage(STORAGE_KEYS.currentOrder, newOrder);
    state.cart = [];
    state.coupon = null;
    saveStorage(STORAGE_KEYS.cart, state.cart);
    saveStorage(STORAGE_KEYS.coupon, null);
    updateHeaderCounts();
    window.location.href = 'order-success.html';
  });
}

function renderOrderSuccessPage() {
  const order = state.currentOrder || state.orders[0];
  const root = document.getElementById('orderSuccessContent');
  if (!root || !order) return;

  root.innerHTML = `
    <div class="success-icon">✓</div>
    <h2>Order Placed Successfully</h2>
    <p>Your order has been confirmed. A confirmation is on its way to your email and phone.</p>
    <div class="summary-list">
      <div><strong>Order ID</strong><br />${order.id}</div>
      <div><strong>Customer</strong><br />${order.customerName}</div>
      <div><strong>Payment</strong><br />Cash on Delivery</div>
      <div><strong>Total</strong><br />${formatCurrency(order.total)}</div>
      <div><strong>Delivery</strong><br />${order.address}</div>
      <div><strong>ETA</strong><br />${formatDate(order.estimatedDelivery)}</div>
    </div>
    <div style="margin-top:24px; display:flex; gap:12px; flex-wrap:wrap;">
      <a href="track-order.html?id=${order.id}" class="primary-btn">Track Order</a>
      <a href="my-orders.html" class="secondary-btn">My Orders</a>
    </div>
  `;
}

function renderTrackPage() {
  const form = document.getElementById('trackForm');
  const output = document.getElementById('trackingResult');
  if (!form || !output) return;

  const urlId = new URLSearchParams(window.location.search).get('id');
  if (urlId) {
    form.querySelector('input[name="orderId"]').value = urlId;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const orderId = data.get('orderId')?.toString().trim();
    const mobile = data.get('mobile')?.toString().trim();
    const order = state.orders.find((entry) => entry.id === orderId && entry.mobile === mobile);

    if (!order) {
      output.innerHTML = '<div class="empty-state">No order found. Please check your Order ID and mobile number.</div>';
      return;
    }

    const statusIndex = ['Order Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'].indexOf(order.status || 'Out for Delivery');
    const timeline = ['Order Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];
    const timelineHtml = timeline.map((step, index) => {
      let className = 'upcoming';
      if (index < statusIndex) className = 'completed';
      if (index === statusIndex) className = 'current';
      return `
        <div class="timeline-step ${className}">
          <span class="step-dot"></span>
          <span>${step}</span>
        </div>
      `;
    }).join('');

    output.innerHTML = `
      <div class="track-section">
        <div class="order-header">
          <div>
            <h3>Order ID: ${order.id}</h3>
            <small>Placed on ${formatDate(order.createdAt)}</small>
          </div>
          <span class="order-badge">${order.status || 'Out for Delivery'}</span>
        </div>
        <div class="status-timeline">${timelineHtml}</div>
        <div class="summary-list" style="margin-top:16px;">
          <div><strong>Estimated Delivery</strong><br />${formatDate(order.estimatedDelivery)}</div>
          <div><strong>Payment</strong><br />${order.paymentMethod}</div>
          <div><strong>Ordered Items</strong><br />${order.items.map((entry) => `${entry.productName} (${entry.color})`).join(', ')}</div>
          <div><strong>Total</strong><br />${formatCurrency(order.total)}</div>
          <div class="full"><strong>Delivery Address</strong><br />${order.address}</div>
        </div>
      </div>
    `;
  });
}

function renderMyOrdersPage() {
  const container = document.getElementById('ordersList');
  if (!container) return;
  if (!state.orders.length) {
    container.innerHTML = '<div class="empty-state">No previous orders found. Start shopping to create your first order.</div>';
    return;
  }

  container.innerHTML = state.orders.map((order) => `
    <div class="order-card">
      <div class="order-header">
        <div>
          <strong>${order.id}</strong>
          <div>${formatDate(order.createdAt)}</div>
        </div>
        <span class="order-badge">${order.status || 'Order Placed'}</span>
      </div>
      <p>${order.items.map((item) => `${item.productName} (${item.color}, ${item.size})`).join(', ')}</p>
      <div class="summary-row">
        <span>Payment: ${order.paymentMethod}</span>
        <span>Total: ${formatCurrency(order.total)}</span>
      </div>
      <div style="margin-top:12px;">
        <a class="primary-btn" href="track-order.html?id=${order.id}">Track Order</a>
      </div>
    </div>
  `).join('');
}

function renderWishlistPage() {
  const list = document.getElementById('wishlistGrid');
  if (!list) return;
  const items = products.filter((product) => state.wishlist.includes(product.id));
  if (!items.length) {
    list.innerHTML = '<div class="empty-state">Your wishlist is empty. Save a few favorites to keep them close.</div>';
    return;
  }
  list.innerHTML = items.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <button class="wishlist-btn active" data-wishlist="${product.id}">♥</button>
        <a href="product.html?id=${product.id}"><img src="${product.images[product.colors[0]]}" alt="${product.name}" /></a>
      </div>
      <div class="product-body">
        <div class="product-name"><a href="product.html?id=${product.id}">${product.name}</a></div>
        <div class="price-row">
          <span class="price">${formatCurrency(product.price)}</span>
          <span class="original-price">${formatCurrency(product.originalPrice)}</span>
        </div>
        <div class="product-actions">
          <button class="action-btn" data-view-product="${product.id}">View Product</button>
          <button class="action-btn primary" data-add-cart="${product.id}">Move to Cart</button>
        </div>
      </div>
    </article>
  `).join('');
  bindWishlistAndCartButtons();
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));
}

function initGlobalUI() {
  updateHeaderCounts();
  attachSearch();
  document.querySelectorAll('[data-nav="shop"]').forEach((node) => {
    node.addEventListener('click', () => (window.location.href = 'shop.html'));
  });
  document.querySelectorAll('[data-nav="wishlist"]').forEach((node) => {
    node.addEventListener('click', () => (window.location.href = 'wishlist.html'));
  });
  document.querySelectorAll('[data-nav="cart"]').forEach((node) => {
    node.addEventListener('click', () => (window.location.href = 'cart.html'));
  });
  document.querySelectorAll('[data-nav="track"]').forEach((node) => {
    node.addEventListener('click', () => (window.location.href = 'track-order.html'));
  });
}

function initPage() {
  initGlobalUI();
  const page = document.body.dataset.page;
  if (page === 'home') renderHomePage();
  if (page === 'shop') renderShopPage();
  if (page === 'product') renderProductPage();
  if (page === 'cart') renderCartPage();
  if (page === 'checkout') renderCheckoutPage();
  if (page === 'order-success') renderOrderSuccessPage();
  if (page === 'track-order') renderTrackPage();
  if (page === 'my-orders') renderMyOrdersPage();
  if (page === 'wishlist') renderWishlistPage();
}

document.addEventListener('DOMContentLoaded', initPage);
