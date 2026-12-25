/**
 * AURUM Reviews page: filter, local review form, mini bot
 */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* -------- Review filters -------- */
  const filterBtns = $$('.filter-btn[data-review-filter]');
  const reviewCards = $$('.review-card[data-review-cat]');
  function applyReviewFilter(filter) {
    filterBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-review-filter') === filter));
    reviewCards.forEach((card) => {
      const cat = card.getAttribute('data-review-cat');
      const show = filter === 'all' || cat === filter;
      card.style.display = show ? '' : 'none';
    });
  }
  filterBtns.forEach((btn) => btn.addEventListener('click', () => applyReviewFilter(btn.getAttribute('data-review-filter'))));

  /* -------- Rating select -------- */
  const stars = $$('.rating-star[data-rate]');
  const ratingHint = $('#ratingHint');
  let selectedRating = 5;
  const ratingLabels = { 1: 'Плохо', 2: 'Так себе', 3: 'Нормально', 4: 'Хорошо', 5: 'Отлично!' };
  function setRating(val) {
    selectedRating = val;
    stars.forEach((s) => {
      const v = Number(s.getAttribute('data-rate'));
      s.classList.toggle('active', v <= val);
    });
    if (ratingHint) ratingHint.textContent = ratingLabels[val] || 'Нажмите, чтобы оценить';
  }
  stars.forEach((s) => s.addEventListener('click', () => setRating(Number(s.getAttribute('data-rate')))));
  setRating(5);

  /* -------- Review form (local demo) -------- */
  const form = $('#reviewForm');
  const nameInput = $('#reviewName');
  const productInput = $('#reviewProduct');
  const textInput = $('#reviewText');
  const formNote = $('#reviewFormNote');
  const reviewsGrid = $('#reviewsGrid');

  function esc(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
  }

  function saveLocalReview(review) {
    try {
      const key = 'aurum_local_reviews';
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      list.unshift(review);
      localStorage.setItem(key, JSON.stringify(list.slice(0, 10)));
    } catch (e) { /* ignore */ }
  }

  function renderLocalReviews() {
    try {
      const list = JSON.parse(localStorage.getItem('aurum_local_reviews') || '[]');
      list.forEach((r) => appendReviewCard(r, false));
    } catch (e) { /* ignore */ }
  }

  function appendReviewCard(r, animate) {
    if (!reviewsGrid) return;
    const article = document.createElement('article');
    article.className = 'review-card' + (animate ? ' reveal visible' : ' reveal');
    article.setAttribute('data-review-cat', 'service');
    const starsStr = '★★★★★'.slice(0, r.rating) + '☆☆☆☆☆'.slice(0, 5 - r.rating);
    article.innerHTML = `
      <div class="review-card-top">
        <div class="review-stars" aria-label="${r.rating} из 5">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
        <span class="review-tag">Новый отзыв</span>
      </div>
      <p class="review-text">«${esc(r.text)}»</p>
      <div class="review-author">
        <div class="review-avatar" style="background: linear-gradient(135deg, #c9a96e, #8a6a3d); display:flex; align-items:center; justify-content:center; color:#1a1612; font-weight:700; font-size:16px;">${esc((r.name || 'Г').charAt(0).toUpperCase())}</div>
        <div>
          <div class="review-name">${esc(r.name || 'Гость')}</div>
          <div class="review-meta">${esc(r.product ? r.product : 'Покупка в AURUM')}</div>
        </div>
      </div>`;
    reviewsGrid.prepend(article);
    if (animate) requestAnimationFrame(() => article.classList.add('visible'));
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = nameInput.value.trim();
      const product = productInput.value.trim();
      const text = textInput.value.trim();
      formNote.classList.remove('error', 'success');

      if (name.length < 2) { formNote.textContent = 'Пожалуйста, укажите имя.'; formNote.classList.add('error'); nameInput.focus(); return; }
      if (text.length < 10) { formNote.textContent = 'Напишите чуть подробнее (минимум 10 символов).'; formNote.classList.add('error'); textInput.focus(); return; }

      const review = { name, product, text, rating: selectedRating, ts: Date.now() };
      saveLocalReview(review);
      appendReviewCard(review, true);

      form.reset();
      setRating(5);
      formNote.textContent = 'Спасибо! Ваш отзыв добавлен (демо-режим, локально на этой странице).';
      formNote.classList.add('success');
      if (window.showToast) window.showToast('Спасибо за отзыв!');

      // scroll to new card a bit
      const first = reviewsGrid?.querySelector('.review-card');
      if (first) {
        const headerH = document.querySelector('.header')?.offsetHeight || 80;
        const top = window.scrollY + first.getBoundingClientRect().top - headerH - 20;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    });
  }

  renderLocalReviews();
})();
