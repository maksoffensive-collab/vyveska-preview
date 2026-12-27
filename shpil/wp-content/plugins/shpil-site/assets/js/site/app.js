// Общий скрипт сайта: кнопки «Записаться», корзина в шапке, меню телефона, появление блоков, живое ближайшее время.
// Тяжёлое (Preact и экраны) приходит только тогда, когда нужно: по нажатию или на своей странице. Не загрузилось — ссылка работает как обычная.
import { cart, promo, goal } from './store.js';
import { get, lang } from './api.js';

const T = (ru, en) => (lang() === 'en' ? en : ru);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const soon = window.requestIdleCallback || ((f) => setTimeout(f, 300));

/* ---------- экраны на своих страницах: <div data-shpil="cart">…</div> ---------- */
const SCREENS = {
  booking: () => import('./booking.js').then((m) => m.mount),
  cart: () => import('./cart.js').then((m) => m.mount),
  cert: () => import('./cert.js').then((m) => m.mount),
  certcheck: () => import('./cert.js').then((m) => m.checker),
  manage: () => import('./manage.js').then((m) => m.booking),
  order: () => import('./manage.js').then((m) => m.order),
  certcard: () => import('./manage.js').then((m) => m.card),
  question: () => import('./ask.js').then((m) => m.mount),
};
const near = new IntersectionObserver((list) => list.forEach((e) => {
  if (!e.isIntersecting) return;
  near.unobserve(e.target);
  const load = SCREENS[e.target.dataset.shpil];
  if (load) load().then((mount) => mount(e.target), () => { /* останется то, что внутри: телефон и почта */ });
}), { rootMargin: '600px' });
$$('[data-shpil]').forEach((el) => near.observe(el));

/* ---------- запись окном поверх страницы ---------- */
const BOOK = '[data-book],[data-book-master],[data-book-service],[data-book-promo]';
let wizard = null;
const booking = () => (wizard = wizard || import('./booking.js').catch((e) => { wizard = null; throw e; }));
addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest(BOOK);
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  if (document.querySelector('[data-shpil="booking"]')) return;       // мы уже на странице записи
  e.preventDefault();
  closeMenu();
  const d = a.dataset, preset = {};
  if (d.bookMaster) preset.master = d.bookMaster;
  if (d.bookService) preset.service = d.bookService;
  if (d.bookPromo) preset.promo = d.bookPromo;
  if (d.cartFirst) { preset.goods = +d.cartFirst; if (!cart.qty(preset.goods)) { cart.add(preset.goods); goal('add_to_cart'); } }   // «Добавить к визиту» у товара
  a.setAttribute('aria-busy', 'true');
  booking().then((m) => m.open(preset), () => { location.href = a.href; }).finally(() => a.removeAttribute('aria-busy'));
});
if (document.querySelector(BOOK)) soon(() => booking().catch(() => {}));   // к первому нажатию окно уже в кеше

/* ---------- корзина ---------- */
const say = (el, text) => { if (el.textContent !== text) el.textContent = text; };       // то же самое заново не пишем: браузер пересчитал бы место всех кнопок
function drawCart() {
  const n = cart.count();
  $$('[data-cart-count]').forEach((el) => { say(el, n ? String(n) : ''); el.hidden = !n; });
  $$('[data-add]').forEach((b) => {
    const q = cart.qty(b.dataset.add);
    if (!b.dataset.text) b.dataset.text = b.textContent.trim();
    b.classList.toggle('is-in', q > 0);
    say(b, q ? T('В корзине: ', 'In the cart: ') + q : b.dataset.text);
  });
}
addEventListener('shpil:cart', drawCart);
addEventListener('storage', drawCart);
drawCart();
let toastTimer = 0;
export function toast(text, link) {
  let box = document.querySelector('.sh-toast');
  if (!box) { box = document.createElement('div'); box.className = 'sh-toast'; box.setAttribute('role', 'status'); document.body.append(box); }
  box.textContent = text;
  if (link) { const a = document.createElement('a'); a.href = link.href; a.textContent = link.text; box.append(' ', a); }
  requestAnimationFrame(() => box.classList.add('is-on'));
  clearTimeout(toastTimer); toastTimer = setTimeout(() => box.classList.remove('is-on'), 5000);
}
/* промокод на товары: кнопка в «Акциях» запоминает его, корзина применит сама */
addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('[data-keep-promo]'); if (a) promo.keep(a.dataset.keepPromo); });
if (promo.fresh() && !document.querySelector('[data-shpil=cart]')) toast(T(`Промокод ${promo.fresh()} сработает в корзине.`, `Promo code ${promo.fresh()} will be applied in the cart.`));
addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-add]');
  if (!b) return;
  e.preventDefault();
  const id = +b.dataset.add, have = cart.qty(id), max = Math.min(20, +b.dataset.stock || 20);
  if (have >= max) { toast(T(`Больше ${max} шт. сейчас нет.`, `Only ${max} available right now.`), toCart()); return; }
  cart.add(id); goal('add_to_cart');
  toast(T(`«${b.dataset.title}» в корзине.`, `${b.dataset.title} is in the cart.`), toCart());
});
const toCart = () => ({ href: (window.SHPIL && window.SHPIL.cartUrl) || '/korzina/', text: T('Открыть корзину', 'Open the cart') });

/* ---------- меню телефона: без JS кнопка ведёт к меню в подвале ---------- */
const menu = document.querySelector('[data-menu]');
const closeMenu = () => { if (menu && menu.open) menu.close(); };
if (menu && menu.showModal) {
  $$('[data-menu-open]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); menu.showModal(); document.documentElement.classList.add('sh-lock'); }));
  menu.addEventListener('close', () => document.documentElement.classList.remove('sh-lock'));
  menu.addEventListener('click', (e) => { if (e.target === menu || e.target.closest('a,[data-menu-close]')) closeMenu(); });
}

/* ---------- шапка: над светлым первым экраном прозрачная, дальше тёмная ---------- */
const top = document.querySelector('.sh-top');
if (top && !document.querySelector('[data-hero]')) {
  const on = () => top.classList.toggle('is-stuck', scrollY > 8);
  addEventListener('scroll', on, { passive: true }); requestAnimationFrame(on);           // страницу могли открыть уже прокрученной
}

/* ---------- появление блоков: прячем только то, что ещё ниже экрана, — без скрипта и без анимации всё видно сразу ---------- */
if (!calm) {
  const seen = new IntersectionObserver((list) => list.forEach((e) => {                   // где блоки, наблюдатель скажет сам: если мерить здесь, браузер посчитает всю страницу лишний раз
    if (e.isIntersecting) { seen.unobserve(e.target); e.target.classList.remove('is-wait'); }
    else if (e.boundingClientRect.top > innerHeight) e.target.classList.add('is-wait');
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-rise]').forEach((el) => seen.observe(el));
}

/* ---------- живое время: «ближайшее: сегодня 17:30» у мастеров, «Сегодня есть время…» на первом экране ---------- */
const live = $$('[data-near]');
if (live.length) {
  get('/nearest').then((r) => live.forEach((el) => {
    const id = el.dataset.near, m = id === 'any' ? r.any : r.masters[id];
    const text = id === 'any' && r.today.length ? el.dataset.today + r.today.join(' · ') : m && el.dataset.before + m.text;
    if (text) { el.textContent = text; el.hidden = false; }
  }), () => {});
}

/* ---------- снимок крупно: без JS ссылка открывает сам файл ---------- */
addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('[data-zoom]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button || !('HTMLDialogElement' in window)) return;
  e.preventDefault();
  import('./zoom.js').then((m) => m.open(a), () => { location.href = a.href; });
});

/* ---------- карта по нажатию: до него никаких запросов к чужим сайтам ---------- */
addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-map]');
  if (!b) return;
  e.preventDefault();
  const f = document.createElement('iframe');
  f.src = b.dataset.map; f.title = T('Карта', 'Map'); f.referrerPolicy = 'no-referrer'; f.className = 'sh-map__frame';
  b.replaceWith(f);
});

/* ---------- фильтр плиток (магазин, работы): кнопки [data-filter] показывают карточки [data-in] ---------- */
$$('[data-filters]').forEach((bar) => {
  const cards = $$('[data-in]', bar.parentElement);
  const show = (key) => {
    $$('[data-filter]', bar).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
    cards.forEach((c) => { c.hidden = key !== '' && !c.dataset.in.split(' ').includes(key); c.classList.remove('is-wait'); });
  };
  bar.classList.remove('is-off');                                     // место под кнопки занято заранее: сетка не прыгает
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    show(b.dataset.filter);
    history.replaceState(null, '', b.dataset.filter ? '#' + b.dataset.filter : location.pathname + location.search);
  });
  const want = decodeURIComponent(location.hash.slice(1));
  if (want && $$('[data-filter]', bar).some((b) => b.dataset.filter === want)) show(want);
});

addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href^="tel:"]'); if (a) goal('phone'); });
