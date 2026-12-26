/**
 * AURUM — Premium Store (shared)
 * Works on both main page and reviews page.
 */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const fmtPrice = (n) => new Intl.NumberFormat('ru-RU').format(n) + ' \u20BD';
  const debounce = (fn, ms = 250) => { let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); }; };

  const body = document.body;
  const header = $('#header');
  const preloader = $('#preloader');
  const preloaderFill = $('#preloaderFill');
  const cursorGlow = $('#cursorGlow');

  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenu');
  const mobileNavLinks = $$('.mobile-nav-link');

  const searchBtn = $('#searchBtn');
  const searchOverlay = $('#searchOverlay');
  const searchInput = $('#searchInput');
  const searchClose = $('#searchClose');
  const suggestionPills = $$('.suggestion-pill');

  const filterBtns = $$('.filter-btn[data-filter]');
  const productCards = $$('.product-card');
  const catalogCount = $('#catalogCount');
  const catalogEmpty = $('#catalogEmpty');

  const cartBtn = $('#cartBtn');
  const cartDrawer = $('#cartDrawer');
  const cartBackdrop = $('#cartBackdrop');
  const cartClose = $('#cartClose');
  const cartBody = $('#cartBody');
  const cartTotal = $('#cartTotal');
  const cartCount = $('#cartCount');
  const cartHeaderCount = $('#cartHeaderCount');
  const cartPromoNote = $('#cartPromoNote');
  const checkoutBtn = $('#checkoutBtn');

  const newsletterForm = $('#newsletterForm');
  const emailInput = $('#emailInput');
  const formNote = $('#formNote');

  const backToTop = $('#backToTop');
  const toastWrap = $('#toastWrap');

  const CART_KEY = 'aurum_cart';
  const WISH_KEY = 'aurum_wishlist';
  const FREE_SHIPPING = 5000;

  let cart = loadJSON(CART_KEY, []);
  let wishlist = loadJSON(WISH_KEY, []);
  let activeFilter = 'all';
  let searchQuery = '';
  let lastFocusedBeforeCart = null;
  let lastFocusedBeforeSearch = null;

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch (e) { return fallback; }
  }
  function saveCart() { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
  function saveWishlist() { localStorage.setItem(WISH_KEY, JSON.stringify(wishlist)); }

  // Preloader
  function runPreloader() {
    if (!preloader) { body.classList.add('loaded'); initCounters(); return; }
    let progress = 0;
    const step = () => {
      const remaining = 100 - progress;
      progress += Math.max(1, remaining * 0.18);
      if (progress > 99.5) progress = 100;
      if (preloaderFill) preloaderFill.style.width = progress + '%';
      if (progress < 100) requestAnimationFrame(step);
      else setTimeout(() => { preloader.classList.add('hidden'); body.classList.add('loaded'); setTimeout(initCounters, 500); }, 220);
    };
    requestAnimationFrame(step);
    setTimeout(() => { if (!body.classList.contains('loaded')) { preloader.classList.add('hidden'); body.classList.add('loaded'); initCounters(); } }, 2600);
  }

  // Header
  function handleHeader() {
    if (!header) return;
    const scrolled = window.scrollY > 20;
    header.classList.toggle('scrolled', scrolled);
    if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 700);
  }

  // Mobile menu
  function openMobileMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.add('open');
    menuToggle.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
    body.classList.add('nav-open');
  }
  function closeMobileMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.remove('open');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    if (!cartDrawer?.classList.contains('open') && !searchOverlay?.classList.contains('open')) body.classList.remove('nav-open');
  }
  function toggleMobileMenu() {
    if (!mobileMenu) return;
    if (mobileMenu.classList.contains('open')) closeMobileMenu();
    else { closeSearch(); openMobileMenu(); }
  }
  if (menuToggle) menuToggle.addEventListener('click', toggleMobileMenu);
  mobileNavLinks.forEach((link) => link.addEventListener('click', () => closeMobileMenu()));
  window.addEventListener('resize', debounce(() => { if (window.innerWidth > 900 && mobileMenu?.classList.contains('open')) closeMobileMenu(); }, 100));

  // Search
  function openSearch() {
    if (!searchOverlay || !searchBtn) return;
    closeMobileMenu();
    lastFocusedBeforeSearch = document.activeElement;
    searchOverlay.classList.add('open');
    searchOverlay.setAttribute('aria-hidden', 'false');
    searchBtn.setAttribute('aria-expanded', 'true');
    body.classList.add('nav-open');
    setTimeout(() => searchInput && searchInput.focus({ preventScroll: true }), 120);
  }
  function closeSearch() {
    if (!searchOverlay) return;
    searchOverlay.classList.remove('open');
    searchOverlay.setAttribute('aria-hidden', 'true');
    if (searchBtn) searchBtn.setAttribute('aria-expanded', 'false');
    if (!mobileMenu?.classList.contains('open') && !cartDrawer?.classList.contains('open')) body.classList.remove('nav-open');
  }
  function toggleSearch() {
    if (!searchOverlay) return;
    if (searchOverlay.classList.contains('open')) { closeSearch(); if (lastFocusedBeforeSearch?.focus) lastFocusedBeforeSearch.focus({ preventScroll: true }); }
    else openSearch();
  }
  if (searchBtn) searchBtn.addEventListener('click', toggleSearch);
  if (searchClose) searchClose.addEventListener('click', () => { closeSearch(); searchBtn?.focus({ preventScroll: true }); });
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      applyFilters();
      if (searchQuery.length > 0) {
        const catalog = $('#catalog');
        if (catalog) {
          const rect = catalog.getBoundingClientRect();
          const headerH = header?.offsetHeight || 80;
          const inView = rect.top < window.innerHeight && rect.bottom > headerH + 80;
          if (!inView) window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - headerH - 20), behavior: 'smooth' });
        }
      }
    });
    searchInput.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeSearch(); searchBtn?.focus({ preventScroll: true }); } });
  }
  suggestionPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const q = pill.getAttribute('data-query') || pill.textContent.trim();
      if (searchInput) searchInput.value = q;
      searchQuery = q.toLowerCase();
      applyFilters();
      closeSearch();
      const catalog = $('#catalog');
      if (catalog) catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (cartDrawer?.classList.contains('open')) { closeCart(); return; }
      if (searchOverlay?.classList.contains('open')) { closeSearch(); searchBtn?.focus({ preventScroll: true }); return; }
      if (mobileMenu?.classList.contains('open')) { closeMobileMenu(); menuToggle?.focus({ preventScroll: true }); return; }
    }
  });

  // Filters & catalog
  function applyFilters() {
    if (productCards.length === 0) return;
    let visible = 0;
    productCards.forEach((card) => {
      const category = card.getAttribute('data-category');
      const name = (card.getAttribute('data-name') || '').toLowerCase();
      const matchCategory = activeFilter === 'all' || category === activeFilter;
      const matchSearch = !searchQuery || name.includes(searchQuery) || (category || '').includes(searchQuery);
      const show = matchCategory && matchSearch;
      card.classList.toggle('is-hidden', !show);
      if (show) visible++;
    });
    if (catalogCount) catalogCount.textContent = String(visible);
    if (catalogEmpty) catalogEmpty.classList.toggle('show', visible === 0);
  }
  function setFilter(filter) {
    activeFilter = filter;
    filterBtns.forEach((btn) => {
      const isActive = btn.getAttribute('data-filter') === filter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    applyFilters();
  }
  filterBtns.forEach((btn) => btn.addEventListener('click', () => setFilter(btn.getAttribute('data-filter') || 'all')));
  // Apply filter from URL (?filter=bags)
  const urlParams = new URLSearchParams(window.location.search);
  const urlFilter = urlParams.get('filter');
  if (urlFilter) {
    const allowed = ['all','accessories','bags','fragrance','home'];
    if (allowed.includes(urlFilter)) setFilter(urlFilter);
  }
  $$(".collection-card[data-filter]").forEach((card) => {
    if (card.tagName && card.tagName.toLowerCase() === "a") return;
    card.addEventListener("click", () => {
      const filter = card.getAttribute("data-filter") || "all";
      const catalog = $("#catalog");
      if (catalog) {
        setFilter(filter);
        const headerH = header?.offsetHeight || 80;
        const top = window.scrollY + catalog.getBoundingClientRect().top - headerH - 16;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      } else {
        window.location.href = "catalog.html?filter=" + encodeURIComponent(filter);
      }
    });
  });

  // Wishlist
  function syncWishlistUI() {
    $$('.product-wish[data-wish]').forEach((btn) => {
      const card = btn.closest('.product-card');
      const addBtn = card ? card.querySelector('[data-add-to-cart]') : null;
      const id = addBtn ? addBtn.getAttribute('data-id') : null;
      const active = id ? wishlist.includes(id) : false;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }
  function toggleWish(id) {
    const idx = wishlist.indexOf(id);
    if (idx === -1) { wishlist.push(id); showToast('Добавлено в избранное'); }
    else { wishlist.splice(idx, 1); showToast('Удалено из избранного'); }
    saveWishlist();
    syncWishlistUI();
  }
  $$('.product-wish[data-wish]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.product-card');
      const addBtn = card ? card.querySelector('[data-add-to-cart]') : null;
      const id = addBtn ? addBtn.getAttribute('data-id') : null;
      if (id) toggleWish(id);
    });
  });

  // Cart
  function getCartCount() { return cart.reduce((sum, item) => sum + item.qty, 0); }
  function getCartTotal() { return cart.reduce((sum, item) => sum + item.price * item.qty, 0); }
  function updateCartBadge() {
    if (!cartCount) return;
    const count = getCartCount();
    cartCount.textContent = String(count);
    cartCount.classList.toggle('show', count > 0);
    cartCount.classList.remove('pop');
    void cartCount.offsetWidth;
    if (count > 0) cartCount.classList.add('pop');
  }
  function pluralize(n, forms) {
    const mod10 = n % 10; const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 14) return forms[2];
    if (mod10 === 1) return forms[0];
    if (mod10 >= 2 && mod10 <= 4) return forms[1];
    return forms[2];
  }
  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }
  function renderCart() {
    if (!cartBody) return;
    const count = getCartCount();
    const total = getCartTotal();
    if (cartHeaderCount) cartHeaderCount.textContent = count + ' ' + pluralize(count, ['товар', 'товара', 'товаров']);
    if (cartTotal) cartTotal.textContent = fmtPrice(total);
    updateCartBadge();
    if (cartPromoNote) {
      if (total === 0) cartPromoNote.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 7h11v8H3zM14 10h4l3 3v2h-7v-5Z"/><circle cx="7.5" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/></svg><span>Бесплатная доставка от 5 000 ₽</span>';
      else if (total < FREE_SHIPPING) cartPromoNote.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 7h11v8H3zM14 10h4l3 3v2h-7v-5Z"/><circle cx="7.5" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/></svg><span>Добавьте ещё <strong>' + fmtPrice(FREE_SHIPPING - total) + '</strong> для бесплатной доставки</span>';
      else cartPromoNote.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20 7 9 18l-5-5"/></svg><span><strong>Доставка бесплатно!</strong> Ваш заказ оформляется с бесплатной доставкой.</span>';
    }
    if (cart.length === 0) {
      cartBody.innerHTML = '<div class="cart-empty"><div class="cart-empty-icon"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M6 8V6a6 6 0 1 1 12 0v2"/><path d="M3 8h18l-1 13H4L3 8Z"/></svg></div><div class="cart-empty-title">В корзине пока пусто</div><p class="cart-empty-text">Откройте каталог и добавьте то, что вам по душе.</p></div>';
      return;
    }
    cartBody.innerHTML = cart.map((item) => `
      <div class="cart-item" data-id="${escapeHtml(item.id)}">
        <img class="cart-item-img" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy">
        <div class="cart-item-info">
          <div class="cart-item-top">
            <div class="cart-item-name">${escapeHtml(item.name)}</div>
            <button class="cart-item-remove" data-remove="${escapeHtml(item.id)}" aria-label="Удалить ${escapeHtml(item.name)}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
            </button>
          </div>
          <div class="cart-item-price">${fmtPrice(item.price)}</div>
          <div class="cart-item-bottom">
            <div class="qty" aria-label="Количество">
              <button class="qty-btn" data-qty-dec="${escapeHtml(item.id)}" aria-label="Уменьшить количество">&minus;</button>
              <span class="qty-value">${item.qty}</span>
              <button class="qty-btn" data-qty-inc="${escapeHtml(item.id)}" aria-label="Увеличить количество">+</button>
            </div>
            <div class="cart-item-line-total">${fmtPrice(item.price * item.qty)}</div>
          </div>
        </div>
      </div>`).join('');
  }
  function addToCart(product, sourceBtn) {
    const existing = cart.find((i) => i.id === product.id);
    if (existing) existing.qty += 1; else cart.push({ ...product, qty: 1 });
    saveCart(); renderCart(); showToast('«' + product.name + '» добавлен в корзину');
    if (sourceBtn) {
      sourceBtn.classList.add('added');
      const label = sourceBtn.querySelector('span');
      const original = label ? label.textContent : null;
      if (label) label.textContent = 'Добавлено';
      setTimeout(() => { sourceBtn.classList.remove('added'); if (label && original) label.textContent = original; }, 900);
    }
  }
  function removeFromCart(id) { cart = cart.filter((i) => i.id !== id); saveCart(); renderCart(); }
  function setQty(id, delta) { const item = cart.find((i) => i.id === id); if (!item) return; item.qty += delta; if (item.qty <= 0) { removeFromCart(id); return; } saveCart(); renderCart(); }

  $$('[data-add-to-cart]').forEach((btn) => {
    btn.addEventListener('click', () => {
      addToCart({ id: btn.getAttribute('data-id'), name: btn.getAttribute('data-name'), price: parseInt(btn.getAttribute('data-price'), 10) || 0, image: btn.getAttribute('data-image') }, btn);
    });
  });
  if (cartBody) {
    cartBody.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-remove]');
      if (removeBtn) { removeFromCart(removeBtn.getAttribute('data-remove')); return; }
      const inc = e.target.closest('[data-qty-inc]');
      if (inc) { setQty(inc.getAttribute('data-qty-inc'), 1); return; }
      const dec = e.target.closest('[data-qty-dec]');
      if (dec) { setQty(dec.getAttribute('data-qty-dec'), -1); return; }
    });
  }

  function openCart() { if (!cartDrawer) return; lastFocusedBeforeCart = document.activeElement; cartDrawer.classList.add('open'); cartDrawer.setAttribute('aria-hidden', 'false'); body.classList.add('modal-open'); renderCart(); }
  function closeCart() { if (!cartDrawer) return; cartDrawer.classList.remove('open'); cartDrawer.setAttribute('aria-hidden', 'true'); body.classList.remove('modal-open'); if (lastFocusedBeforeCart?.focus) lastFocusedBeforeCart.focus({ preventScroll: true }); }
  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (cartBackdrop) cartBackdrop.addEventListener('click', closeCart);
  if (checkoutBtn) checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) { showToast('Корзина пуста. Добавьте товары из каталога.'); return; }
    const total = getCartTotal(); cart = []; saveCart(); renderCart(); showToast('Заказ на ' + fmtPrice(total) + ' оформлен! (демо)');
  });
  // Newsletter
  function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      emailInput.classList.remove('error');
      formNote.classList.remove('success', 'error');
      if (!email) { emailInput.classList.add('error'); formNote.textContent = 'Пожалуйста, введите ваш email.'; formNote.classList.add('error'); emailInput.focus(); return; }
      if (!isValidEmail(email)) { emailInput.classList.add('error'); formNote.textContent = 'Похоже, email введён некорректно. Проверьте формат.'; formNote.classList.add('error'); emailInput.focus(); return; }
      formNote.textContent = 'Спасибо! Вы подписаны — будем делиться лучшим.';
      formNote.classList.add('success');
      emailInput.value = '';
      showToast('Вы успешно подписались на рассылку');
    });
    emailInput.addEventListener('input', () => {
      emailInput.classList.remove('error');
      formNote.classList.remove('error');
      if (formNote.classList.contains('success')) { formNote.classList.remove('success'); formNote.textContent = 'Нажимая «Подписаться», вы соглашаетесь получать новости AURUM. Без спама.'; }
    });
  }

  // Toasts
  function showToast(message) {
    if (!toastWrap) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = '<div class="toast-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m5 12 4 4 10-9"/></svg></div><div class="toast-message">' + escapeHtml(message) + '</div>';
    toastWrap.appendChild(toast);
    setTimeout(() => { toast.classList.add('hide'); toast.addEventListener('animationend', () => toast.remove(), { once: true }); }, 2600);
  }
  window.showToast = showToast;
  window.escapeHtml = escapeHtml;

  // Reveal
  function initReveal() {
    const revealElements = $$('.reveal');
    if (revealElements.length === 0) return;
    const groups = new Map();
    revealElements.forEach((el) => { const parent = el.parentElement; if (!groups.has(parent)) groups.set(parent, []); groups.get(parent).push(el); });
    groups.forEach((items) => { items.forEach((el, index) => { el.style.setProperty('--reveal-delay', (Math.min(index, 6) * 0.08).toFixed(2) + 's'); }); });
    const observer = new IntersectionObserver((entries) => { entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }); }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealElements.forEach((el) => observer.observe(el));
  }

  // Counters
  let countersStarted = false;
  function initCounters() {
    if (countersStarted) return;
    const counters = $$('.counter[data-target]');
    if (counters.length === 0) return;
    const animateCounter = (el) => {
      const target = parseFloat(el.getAttribute('data-target')) || 0;
      const duration = 1800; const start = performance.now();
      const tick = (now) => { const progress = Math.min((now - start) / duration, 1); const eased = 1 - Math.pow(1 - progress, 3); el.textContent = String(Math.floor(target * eased)); if (progress < 1) requestAnimationFrame(tick); else el.textContent = String(Math.round(target)); };
      requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver((entries) => { entries.forEach((entry) => { if (entry.isIntersecting) { countersStarted = true; counters.forEach(animateCounter); observer.disconnect(); } }); }, { threshold: 0.3 });
    const stats = $('.hero-stats'); if (stats) observer.observe(stats); else { countersStarted = true; counters.forEach(animateCounter); }
  }

  // Cursor glow
  function initCursorGlow() {
    if (!cursorGlow) return;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return;
    let visible = false;
    window.addEventListener('pointermove', (e) => { cursorGlow.style.left = e.clientX + 'px'; cursorGlow.style.top = e.clientY + 'px'; if (!visible) { visible = true; cursorGlow.classList.add('visible'); } }, { passive: true });
    window.addEventListener('pointerleave', () => { cursorGlow.classList.remove('visible'); visible = false; });
  }

  // Cute eye that follows cursor
  function initEyeCompanion() {
    const companion = $('#eyeCompanion');
    const leftPupil = $('#pupilLeft');
    const rightPupil = $('#pupilRight');
    if (!companion || !leftPupil || !rightPupil) return;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return;

    const movePupil = (pupil, e) => {
      const eyeWhite = pupil.parentElement;
      const rect = eyeWhite.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(7, Math.hypot(dx, dy) / 35);
      const x = Math.cos(angle) * dist;
      const y = Math.sin(angle) * dist;
      pupil.style.transform = `translate(${x}px, ${y}px)`;
    };

    window.addEventListener('pointermove', (e) => { movePupil(leftPupil, e); movePupil(rightPupil, e); }, { passive: true });

    // random blinking
    const blink = () => {
      companion.classList.add('blink');
      setTimeout(() => companion.classList.remove('blink'), 220);
      const next = 2200 + Math.random() * 3200;
      setTimeout(blink, next);
    };
    setTimeout(blink, 2400);

    // change bubble text occasionally
    const bubble = $('#eyeBubble');
    if (bubble) {
      const messages = [
        'Привет! Я слежу за стилем 👀',
        'Этот товар? Отличный выбор ✨',
        'Премиум — это детали.',
        'Листай вниз, там красиво 👇',
        'Поймай меня взглядом 😄'
      ];
      let i = 0;
      setInterval(() => { i = (i + 1) % messages.length; bubble.textContent = messages[i]; }, 4200);
    }
  }

  // Hero parallax
  function initHeroParallax() {
    const hero = $('.hero');
    const card = $('.hero-card');
    if (!hero || !card) return;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return;
    let raf = null; let targetX = 0; let targetY = 0; let currentX = 0; let currentY = 0;
    const update = () => { currentX += (targetX - currentX) * 0.08; currentY += (targetY - currentY) * 0.08; card.style.transform = `perspective(1200px) rotateY(${currentX}deg) rotateX(${-currentY}deg) translateY(${ -currentY * 0.6 }px)`; if (Math.abs(targetX - currentX) > 0.01 || Math.abs(targetY - currentY) > 0.01) { raf = requestAnimationFrame(update); } else { raf = null; } };
    hero.addEventListener('mousemove', (e) => { const rect = hero.getBoundingClientRect(); const relX = (e.clientX - rect.left) / rect.width; const relY = (e.clientY - rect.top) / rect.height; targetX = (relX - 0.5) * 6; targetY = (relY - 0.5) * 6; if (!raf) raf = requestAnimationFrame(update); });
    hero.addEventListener('mouseleave', () => { targetX = 0; targetY = 0; if (!raf) raf = requestAnimationFrame(update); });
  }

  // Magnetic buttons
  function initMagneticButtons() {
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return;
    $$('.btn-primary').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => { const rect = btn.getBoundingClientRect(); const x = e.clientX - rect.left - rect.width / 2; const y = e.clientY - rect.top - rect.height / 2; btn.style.transform = `translate(${x * 0.12}px, ${y * 0.18}px) translateY(-2px)`; });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  // Anchor offset
  function initAnchorOffset() {
    if (window.location.hash) {
      const target = $(window.location.hash);
      if (target) setTimeout(() => { const headerH = header?.offsetHeight || 80; const top = window.scrollY + target.getBoundingClientRect().top - headerH - 16; window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' }); }, 60);
    }
  }

  if (backToTop) backToTop.addEventListener('click', () => { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  function init() {
    handleHeader();
    window.addEventListener('scroll', handleHeader, { passive: true });
    initReveal();
    initCursorGlow();
    initEyeCompanion();
    initHeroParallax();
    initMagneticButtons();
    initAnchorOffset();
    syncWishlistUI();
    renderCart();
    applyFilters();
    runPreloader();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();