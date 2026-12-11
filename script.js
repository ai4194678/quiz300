/* ═══ Квиз «Насколько легко фастфуду раскрутить вас на лишние 300 ₽?» ═══ */
'use strict';

/* Вопросы: А = 0, Б = 1, В = 2 балла */
const QUESTIONS = [
  {
    q: 'Вы зашли в фастфуд между парами за одним бургером. Что чаще всего оказывается в корзине на оплате?',
    options: [
      { letter: 'А', text: 'Только этот бургер', score: 0 },
      { letter: 'Б', text: 'Бургер + картошка или напиток «за компанию»', score: 1 },
      { letter: 'В', text: 'Комбо-набор, соус и пирожок/кофе по акции', score: 2 },
    ],
  },
  {
    q: 'Где вы чаще оформляете заказ?',
    options: [
      { letter: 'А', text: 'На живой кассе', score: 0 },
      { letter: 'Б', text: 'В приложении по дороге', score: 1 },
      { letter: 'В', text: 'В киоске самообслуживания, не спеша листая экран', score: 2 },
    ],
  },
  {
    q: 'На экране появляется надпись: «Сделайте комбо большим всего за +69 ₽». Ваша реакция?',
    options: [
      { letter: 'А', text: 'Нажимаю «Нет, спасибо»', score: 0 },
      { letter: 'Б', text: 'Беру, если сильно голоден', score: 1 },
      { letter: 'В', text: 'Почти всегда соглашаюсь — разница же копеечная', score: 2 },
    ],
  },
  {
    q: 'Как часто вы добавляете платный соус или топпинг (сыр, халапеньо) уже внутри карточки товара?',
    options: [
      { letter: 'А', text: 'Никогда', score: 0 },
      { letter: 'Б', text: 'Иногда, по настроению', score: 1 },
      { letter: 'В', text: 'Почти всегда, кажется, что «всего +49 ₽» не влияют на чек', score: 2 },
    ],
  },
  {
    q: 'Смотрите ли вы на итоговую сумму корзины перед нажатием кнопки «Оплатить»?',
    options: [
      { letter: 'А', text: 'Да, всегда сверяю со своим лимитом', score: 0 },
      { letter: 'Б', text: 'Мельком, но уже лень что-то удалять', score: 1 },
      { letter: 'В', text: 'Замечаю сумму только в пуш-уведомлении от банка', score: 2 },
    ],
  },
];

const PROFILES = [
  {
    min: 0, max: 2, badge: 'Профиль 1 из 3', badgeClass: 'low',
    title: 'Непробиваемый стратег',
    desc: 'Вы управляете корзиной, а не интерфейс вами. Ваш чек защищён от маркетологов.',
  },
  {
    min: 3, max: 6, badge: 'Профиль 2 из 3', badgeClass: 'mid',
    title: 'Жертва комбо-ловушки',
    desc: 'Вы экономите на базовом блюде, но незаметно отдаёте +20–30% на напитках, соусах и «выгодных» наборах. Совет: используйте правило «Заказ до экрана».',
  },
  {
    min: 7, max: 10, badge: 'Профиль 3 из 3', badgeClass: '',
    title: 'Идеальный клиент алгоритма',
    desc: 'Киоск и приложение стабильно увеличивают ваш чек почти вдвое за счёт дробления цены. Совет: на ближайшем заказе протестируйте 3 фильтра и сравните чек с прошлым.',
  },
];

const CHEATSHEET = [
  ['Заказ до экрана', 'решите, что хотите съесть, до открытия приложения или подхода к киоску; начните с одной базовой позиции'],
  ['Проверка итога, а не «+59 ₽»', 'сверяйте финальную сумму в корзине со своим лимитом, а не мелкие прибавки в карточках'],
  ['Авто-отказ от допов', 'на всплывающем экране «Добавьте к заказу» по умолчанию нажимайте «Нет, спасибо»'],
];

/* ── служебные ─────────────────────────── */
const $ = (id) => document.getElementById(id);
const screens = { welcome: $('screen-welcome'), quiz: $('screen-quiz'), loading: $('screen-loading'), result: $('screen-result') };

function show(name) {
  Object.values(screens).forEach((s) => s.classList.remove('active'));
  screens[name].classList.add('active');
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

/* ── состояние ─────────────────────────── */
let idx = 0;
let score = 0;
let locked = false;

/* ── вопросы ───────────────────────────── */
function renderQuestion() {
  locked = false;
  const item = QUESTIONS[idx];
  $('progress-label').textContent = `Вопрос ${idx + 1} из ${QUESTIONS.length}`;
  $('progress-fill').style.width = `${((idx + 1) / QUESTIONS.length) * 100}%`;
  screens.quiz.querySelector('.progress-track').setAttribute('aria-valuenow', idx + 1);
  $('question-text').textContent = item.q;

  const box = $('answers');
  box.innerHTML = '';
  item.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'answer';
    btn.innerHTML = `<span class="letter">${opt.letter}</span><span>${opt.text}</span>`;
    btn.addEventListener('click', () => pick(btn, opt));
    box.appendChild(btn);
  });
}

function pick(btn, opt) {
  if (locked) return;
  locked = true;
  score += opt.score;
  btn.classList.add('selected');
  document.querySelectorAll('.answer').forEach((b) => { if (b !== btn) b.disabled = true; });

  setTimeout(() => {
    idx += 1;
    if (idx < QUESTIONS.length) {
      renderQuestion();
    } else {
      startCounting();
    }
  }, 320);
}

/* ── экран подсчёта: бегунок + проценты ── */
const COUNT_MS = 2000; // 1.8–2.2 c по ТЗ

function startCounting() {
  show('loading');

  const burger = $('runner-burger');
  const percent = $('loading-percent');
  burger.style.transition = 'none';
  burger.style.left = '0';
  void burger.offsetWidth; // reflow, чтобы перезапустить transition

  const t0 = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / COUNT_MS);
    percent.textContent = `${Math.round(p * 100)}%`;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  requestAnimationFrame(() => {
    burger.style.transition = `left ${COUNT_MS}ms cubic-bezier(.45,.05,.55,.95)`;
    burger.style.left = '100%';
  });

  setTimeout(() => {
    explode();
    setTimeout(showResult, 650);
  }, COUNT_MS + 60);
}

/* ── взрыв бургеров на весь экран ───────── */
function explode() {
  const box = $('explosion');
  document.body.appendChild(box); // поверх всех экранов, не гаснет при смене секции
  const EMOJI = ['🍔', '🍔', '🍔', '🍔', '🍔', '🍔', '🍔', '🍟', '🥤', '🍔', '🍔', '🥓', '🍔', '🍅'];
  const N = 26;
  const W = window.innerWidth, H = window.innerHeight;
  for (let i = 0; i < N; i++) {
    const s = document.createElement('span');
    s.className = 'boom';
    s.textContent = EMOJI[i % EMOJI.length];
    s.style.fontSize = (26 + Math.random() * 40).toFixed(0) + 'px';
    box.appendChild(s);

    // разлёт до самых краёв экрана
    const dx = (0.18 + Math.random() * 0.34) * (Math.random() < 0.5 ? -1 : 1) * W;
    const dy = (0.18 + Math.random() * 0.34) * (Math.random() < 0.5 ? -1 : 1) * H;
    const rot = (Math.random() * 360 - 180).toFixed(0);
    const dur = 1000 + Math.random() * 700;

    s.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${1 + Math.random() * 0.7}) rotate(${rot}deg)`, opacity: 1, offset: 0.75 },
        { transform: `translate(calc(-50% + ${dx * 1.12}px), calc(-50% + ${dy * 1.12}px)) scale(.9) rotate(${rot * 1.3}deg)`, opacity: 0 },
      ],
      { duration: dur, easing: 'cubic-bezier(.16,.8,.35,1)', fill: 'forwards' }
    );
    setTimeout(() => s.remove(), dur + 100);
  }
}

/* ── результат ─────────────────────────── */
function profileFor(s) {
  return PROFILES.find((p) => s >= p.min && s <= p.max);
}

function showResult() {
  const p = profileFor(score);
  const badge = $('result-badge');
  badge.className = 'result-badge ' + p.badgeClass;
  badge.textContent = p.badge;
  $('score-value').textContent = score;
  $('profile-title').textContent = `«${p.title}»`;
  $('profile-desc').textContent = p.desc;
  show('result');
}

/* ── копирование результата ────────────── */
function buildShareText() {
  const p = profileFor(score);
  const lines = [
    '🍔 Насколько легко фастфуду раскрутить вас на лишние 300 ₽?',
    `Мой результат: «${p.title}» — ${score} из 10 баллов`,
    '',
    p.desc,
    '',
    '🧾 Шпаргалка — 3 фильтра от лишних ₽:',
    ...CHEATSHEET.map(([t, d], i) => `${i + 1}. ${t} — ${d}`),
  ];
  return lines.join('\n');
}

async function copyResult(btn) {
  const text = buildShareText();
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch (e) {
    // запасной путь (старые браузеры / http)
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
    ta.remove();
  }
  const old = btn.textContent;
  btn.textContent = ok ? '✓ Скопировано!' : 'Не получилось — выделите текст вручную';
  btn.classList.toggle('copied', ok);
  setTimeout(() => { btn.textContent = old; btn.classList.remove('copied'); }, 2400);
}

/* ── рестарт ───────────────────────────── */
function restart() {
  idx = 0;
  score = 0;
  show('quiz');
  renderQuestion();
}

/* ── инициализация ─────────────────────── */
$('btn-start').addEventListener('click', restart);
$('btn-restart').addEventListener('click', restart);
$('btn-copy').addEventListener('click', function () { copyResult(this); });
