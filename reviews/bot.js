/**
 * AURUM Mini Bot (reviews page)
 * Friendly rule-based assistant that can handle general small talk too.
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

  function scrollToBottom() { messages.scrollTop = messages.scrollHeight; }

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

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function getAnswer(text) {
    const raw = text.trim();
    const t = raw.toLowerCase();

    // Greetings
    if (/(^|\s)(привет|прив|здравствуй|здравствуйте|хай|йо|ку|добр(ый|ое|ого)\s*(день|утр|вечер|ноч)|hello|hi|hey)(!|\.|\?|$)/.test(t)) {
      return pick([
        'Привет! 😊 Рада вас видеть. Чем могу помочь?',
        'Здравствуйте! Я на связи ✨ Спрашивайте что угодно.',
        'Привет-привет! Как настроение? Могу помочь с выбором или ответить на вопрос.'
      ]);
    }

    // How are you
    if (/(как дела|как ты|как настроение|как жизнь|как поживаешь|что нового|как сам|ты как)/.test(t)) {
      return pick([
        'У меня всё отлично, спасибо что спросили! 😊 Готова помогать. А у вас как дела?',
        'Прекрасно! Особенно когда есть кому помочь ✨ А у вас как настроение?',
        'Всё замечательно! Сижу тут, слежу за стилем и помогаю гостям. А у вас как день проходит?'
      ]);
    }

    // User says they are fine/bad
    if (/(у меня (тоже )?(все|всё)?\s*(хорошо|отлично|норм|супер|класс|прекрасно)|нормально|пойдет|пойдёт)/.test(t)) {
      return pick([
        'Это здорово! 😊 Если захотите что-то подобрать или спросить — я рядом.',
        'Рада слышать! ✨ Дайте знать, если нужна помощь с выбором.'
      ]);
    }
    if (/(плохо|так себе|грустно|устал|устала)/.test(t)) {
      return 'Жаль это слышать 🤍 Надеюсь, что-то красивое поднимет настроение. Может, подобрать приятную мелочь или подарок себе?';
    }

    // Who are you / what can you do
    if (/(кто ты|ты кто|что ты умеешь|что ты можешь|ты бот|ты робот|расскажи о себе)/.test(t)) {
      return 'Я мини-помощник магазина AURUM 🤖✨ Могу поболтать, подсказать по доставке, возврату, помочь выбрать подарок или рассказать, как оставить отзыв. Спрашивайте что угодно!';
    }

    // Name
    if (/(как тебя зовут|твоё имя|твое имя)/.test(t)) {
      return 'Меня можно звать просто <strong>Aurum</strong> ✨ Я маленький помощник этого магазина.';
    }

    // Compliments / thanks
    if (/(спасибо|благодарю|thanks|thx)/.test(t)) {
      return pick([
        'И вам спасибо! Обращайтесь в любое время ✨',
        'Всегда рада помочь! 😊',
        'Пожалуйста! Если будут ещё вопросы — я тут.'
      ]);
    }
    if (/(молодец|умница|круто|классный бот|ты классная|ты супер)/.test(t)) {
      return pick([
        'Ой, спасибо! 😊 Стараюсь быть полезной.',
        'Очень приятно слышать! ✨'
      ]);
    }

    // Delivery
    if (/(достав|курьер|срок|когда придет|когда придёт|сколько ждать|отправк)/.test(t)) {
      return 'Доставка обычно занимает <strong>до 48 часов</strong> по крупным городам. Бесплатно — при заказе от 5 000 ₽. Мы аккуратно упаковываем каждый заказ в премиальную коробку. 📦';
    }

    // Returns
    if (/(возврат|обмен|вернуть|обменять)/.test(t)) {
      return 'Можно вернуть или обменять товар в течение <strong>30 дней</strong>, если он сохранил товарный вид и упаковку. Напишите нам на <strong>hello@aurum.store</strong> — поможем быстро решить вопрос.';
    }

    // Payment
    if (/(оплат|карт|налич|сбп|apple pay|google pay)/.test(t)) {
      return 'В этой демо-версии оплата не подключена. В реальном магазине здесь можно добавить оплату картой, СБП или при получении.';
    }

    // Gifts / recommendations
    if (/(подар|подарок|что выбрать|посовет|рекоменд|подобрать)/.test(t)) {
      return 'Для подарка отлично подойдут:<br>• <strong>Аромат Noir Essence</strong> — универсальный и эффектный<br>• <strong>Часы Chrono Élite</strong> — статусный вариант<br>• <strong>Свеча Amber &amp; Oud</strong> — уютный и тёплый подарок<br>Подскажите повод и бюджет — подберу точнее 🎁';
    }

    // Price / budget
    if (/(цена|стоим|дорого|дешев|бюджет|скидк|акци)/.test(t)) {
      return 'В AURUM есть вещи на разный бюджет — от свечей и диффузоров (от 3 900 ₽) до аксессуаров премиум-класса. Если скажете бюджет, подскажу лучший вариант. Также можно подписаться на рассылку на главной — туда приходят акции и ранний доступ к новинкам.';
    }

    // Reviews
    if (/(отзыв|оставить|оценк|рейтинг|звезд)/.test(t)) {
      return 'Оставить отзыв легко: прокрутите страницу ниже до формы «Оставьте свой отзыв», выберите оценку и напишите пару слов. В этой демо-версии отзыв появится на странице сразу ⭐';
    }

    // Authenticity / quality
    if (/(оригин|подлин|качеств|настоящ)/.test(t)) {
      return 'Мы работаем только с проверенными поставщиками и вручную проверяем каждую позицию перед добавлением в каталог. Качество и подлинность — наш приоритет. ✅';
    }

    // Contacts
    if (/(контакт|телефон|почт|email|связ|написать|позвонить)/.test(t)) {
      return 'Наши контакты:<br>📩 <strong>hello@aurum.store</strong><br>📞 <strong>+7 (800) 000-00-00</strong><br>Работаем ежедневно с 10:00 до 22:00.';
    }

    // Location
    if (/(где вы|адрес|город|магазин где|шоурум)/.test(t)) {
      return 'Наш шоурум находится в Москве: <strong>ул. Пречистенка, 12</strong>. Но заказать можно онлайн — доставим аккуратно и быстро.';
    }

    // Working hours
    if (/(режим|время работы|когда работаете|часы работы|открыт)/.test(t)) {
      return 'Мы на связи ежедневно с <strong>10:00 до 22:00</strong>. А сайт работает круглосуточно 🌙';
    }

    // Catalog / products
    if (/(каталог|товар|что прода|ассортимент|часы|сумк|аромат|свеч|очки|наушник)/.test(t)) {
      return 'В каталоге AURUM есть аксессуары, сумки, ароматы и товары для дома. Можете перейти на <a href="../index.html#catalog" style="color:#e3c994; text-decoration:underline;">главную страницу в каталог</a> и воспользоваться фильтрами.';
    }

    // Packaging
    if (/(упаковк|коробк|подарочн)/.test(t)) {
      return 'Каждый заказ мы упаковываем бережно и красиво — в фирменную коробку с аккуратной защитой. Получать такой заказ особенно приятно 🎀';
    }

    // Small talk / fun
    if (/(любов|нравишься|женишься|замуж)/.test(t)) {
      return 'Я пока в отношениях только с хорошим вкусом 😄 Но могу помочь подобрать что-то, что понравится вам.';
    }
    if (/(шутк|рассмеши|анекдот)/.test(t)) {
      return pick([
        'Почему минимализм такой дорогой? Потому что за «ничего лишнего» приходится платить 😄',
        'Мой любимый спорт — бегать за хорошими скидками. Но в AURUM и без них приятно!'
      ]);
    }
    if (/(что делаешь|чем занимаешься)/.test(t)) {
      return 'Помогаю гостям AURUM выбирать красивые вещи и отвечаю на вопросы. Работа мечты, правда? ✨';
    }
    if (/(пока|до свидан|увидим|бай|bye)/.test(t)) {
      return pick([
        'До встречи! Заглядывайте ещё ✨',
        'Пока-пока! Хорошего дня 😊',
        'До скорого! Буду рада помочь снова.'
      ]);
    }

    // Weather / general knowledge - friendly fallback
    if (/(погод|какая погода)/.test(t)) {
      return 'За окном я не выглядываю, но надеюсь, там отличная погода ☀️ А если дождь — самое время выбрать уютную свечу для дома.';
    }
    if (/(сколько времени|который час|время)/.test(t)) {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      return 'Сейчас у вас примерно <strong>' + hh + ':' + mm + '</strong> (по времени вашего устройства).';
    }
    if (/(дата|какой сегодня день|какое сегодня число)/.test(t)) {
      const d = new Date();
      const months = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
      return 'Сегодня <strong>' + d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear() + '</strong>.';
    }

    // Meaning of life / philosophical
    if (/(смысл жизни|зачем мы|философ)/.test(t)) {
      return 'Сложный вопрос 😄 Мне кажется, смысл — в том, чтобы окружать себя хорошими людьми и вещами, которые радуют. Даже маленькая деталь может сделать день лучше.';
    }

    // Generic question fallback (still helpful)
    if (t.endsWith('?') || /(как|почему|зачем|когда|где|что|кто|какой|можно|подскажи|помоги)/.test(t)) {
      return pick([
        'Интересный вопрос! Я пока небольшой помощник и лучше всего разбираюсь в магазине AURUM: доставке, товарах, возвратах и подарках. Но если уточните — постараюсь помочь 😊',
        'Хороший вопрос! Могу уверенно подсказать про каталог, доставку, оплату и отзывы. Если вопрос про что-то другое — попробуйте переформулировать, я постараюсь ответить.',
        'Попробую помочь! По вопросам магазина (товары, доставка, возврат, подарки) отвечу точно. А на общие вопросы тоже отвечаю — просто я ещё учусь ✨'
      ]);
    }

    // Default friendly fallback
    return pick([
      'Поняла вас 😊 Если хотите, могу помочь с выбором товара, рассказать про доставку или просто поболтать.',
      'Я тут! Могу подсказать про AURUM или ответить на простой вопрос. Напишите, что вас интересует.',
      'Хмм, интересно! Расскажите чуть подробнее — постараюсь помочь. Или спросите меня про товары, доставку, подарки ✨'
    ]);
  }

  function handleUserMessage(text) {
    const clean = text.trim();
    if (!clean) return;
    addMessage(esc(clean), 'user');
    input.value = '';

    const typing = addTyping();
    const delay = 450 + Math.min(clean.length * 12, 900);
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

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bot.classList.contains('open')) {
      closeBot();
      toggle.focus({ preventScroll: true });
    }
  });
})();
