/**
 * AURUM Mini Bot (reviews page)
 * Simple rule-based assistant.
 */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);

  const bot = $('#aurumBot');
  const toggle = $('#botToggle');
  const panel = $('#botPanel');
  const closeBtn = $('#botClose');
  const messages = $('#botMessages');
  const form = $('#botForm');
  const input = $('#botInput');
  const quickReplies = $('#botQuickReplies');

  if (!bot || !toggle || !panel || !messages || !form || !input) return;

  const STORAGE_KEY = 'aurum_bot_opened';

  function openBot() {
    bot.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    panel.setAttribute('aria-hidden', 'false');
    setTimeout(() => input.focus({ preventScroll: true }), 150);
  }
  function closeBot() {
    bot.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    panel.setAttribute('aria-hidden', 'true');
  }
  toggle.addEventListener('click', () => { bot.classList.contains('open') ? closeBot() : openBot(); });
  if (closeBtn) closeBtn.addEventListener('click', closeBot);

  function scrollToBottom() {
    messages.scrollTop = messages.scrollHeight;
  }

  function addMessage(text, who = 'bot') {
    const wrap = document.createElement('div');
    wrap.className = 'bot-msg ' + (who === 'user' ? 'bot-msg-user' : 'bot-msg-bot');
    const bubble = document.createElement('div');
    bubble.className = 'bot-msg-bubble';
    bubble.innerHTML = text;
    wrap.appendChild(bubble);
    messages.appendChild(wrap);
    scrollToBottom();
    return wrap;
  }

  function addTyping() {
    const wrap = document.createElement('div');
    wrap.className = 'bot-msg bot-msg-bot bot-typing';
    wrap.innerHTML = '<div class="bot-msg-bubble"><span class="typing-dots"><span></span><span></span><span></span></span></div>';
    messages.appendChild(wrap);
    scrollToBottom();
    return wrap;
  }

  function getAnswer(text) {
    const t = text.toLowerCase();
    if (/(достав|курьер|срок|когда прид)/.test(t)) {
      return 'Доставка обычно занимает <strong>до 48 часов</strong> по крупным городам. Бесплатно — при заказе от 5 000 ₽. После оформления мы аккуратно упакуем заказ в премиальную коробку. 📦';
    }
    if (/(возврат|обмен|вернуть)/.test(t)) {
      return 'Можно вернуть или обменять товар в течение <strong>30 дней</strong>, если он сохранил товарный вид и упаковку. Напишите нам на <strong>hello@aurum.store</strong> — поможем быстро решить вопрос.';
    }
    if (/(подар|подарок|что выбрать|посовет)/.test(t)) {
      return 'Для подарка отлично подойдут:<br>• <strong>Аромат Noir Essence</strong> — универсальный и эффектный<br>• <strong>Часы Chrono Élite</strong> — статусный подарок<br>• <strong>Свеча Amber &amp; Oud</strong> — уютный вариант<br>Подскажите бюджет — помогу точнее 🎁';
    }
    if (/(отзыв|оставить|оцен)/.test(t)) {
      return 'Оставить отзыв легко: прокрутите страницу ниже до формы «Оставьте свой отзыв», выберите оценку и напишите пару слов. В этой демо-версии отзыв появится на странице сразу ⭐';
    }
    if (/(оплат|карт|налич)/.test(t)) {
      return 'В демо-версии оплата не подключена. В реальном магазине здесь можно добавить оплату картой, СБП или при получении.';
    }
    if (/(оригин|подлин|качество)/.test(t)) {
      return 'Мы работаем только с проверенными поставщиками и вручную проверяем каждую позицию перед добавлением в каталог. Качество и подлинность — наш приоритет. ✅';
    }
    if (/(привет|здравств|hi|hello)/.test(t)) {
      return 'Привет! Рада помочь 😊 Спросите меня про доставку, возврат, подарки или отзывы.';
    }
    if (/(спасибо|благодар)/.test(t)) {
      return 'И вам спасибо! Если появятся вопросы — я рядом ✨';
    }
    if (/(контакт|телефон|почт|email)/.test(t)) {
      return 'Наши контакты:<br>📩 hello@aurum.store<br>📞 +7 (800) 000-00-00<br>Работаем ежедневно с 10:00 до 22:00.';
    }
    return 'Хороший вопрос! Я могу подсказать по <strong>доставке</strong>, <strong>возврату</strong>, <strong>подаркам</strong> и <strong>отзывам</strong>. А для личной консультации напишите на <strong>hello@aurum.store</strong>.';
  }

  function handleUserMessage(text) {
    const clean = text.trim();
    if (!clean) return;
    addMessage(esc(clean), 'user');
    input.value = '';

    const typing = addTyping();
    const delay = 450 + Math.min(clean.length * 12, 700);
    setTimeout(() => {
      typing.remove();
      addMessage(getAnswer(clean), 'bot');
    }, delay);
  }

  function esc(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleUserMessage(input.value);
  });

  // Quick replies
  const quickMap = {
    delivery: 'Как работает доставка?',
    gift: 'Помоги подобрать подарок',
    return: 'Как оформить возврат?',
    review: 'Как оставить отзыв?'
  };

  if (quickReplies) {
    quickReplies.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-bot-q]');
      if (!btn) return;
      const key = btn.getAttribute('data-bot-q');
      const text = quickMap[key] || btn.textContent.trim();
      handleUserMessage(text);
      // hide quick replies after first use
      quickReplies.style.display = 'none';
    });
  }

  // Auto-open hint once
  try {
    const opened = localStorage.getItem(STORAGE_KEY);
    if (!opened) {
      setTimeout(() => {
        if (!bot.classList.contains('open')) {
          toggle.classList.add('bot-attention');
          setTimeout(() => toggle.classList.remove('bot-attention'), 1800);
        }
      }, 2200);
      localStorage.setItem(STORAGE_KEY, '1');
    }
  } catch (e) { /* ignore */ }

  // Close on escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bot.classList.contains('open')) {
      closeBot();
      toggle.focus({ preventScroll: true });
    }
  });
})();
