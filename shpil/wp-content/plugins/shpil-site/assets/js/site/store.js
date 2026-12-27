// То, что помнит браузер: корзина, свои записи; цели для Метрики. Без зависимостей: этот файл грузит каждая страница.
const read = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* закрытый режим: живём без памяти */ } };
const CART = 'shpil-cart-v1', MINE = 'shpil-bookings-v1', PROMO = 'shpil-promo-v1';
/** Корзина: только номера товаров и количества. Цены каждый раз считает сервер. */
export const cart = {
  items: () => read(CART, []).filter((x) => x && x.id > 0 && x.qty > 0),
  count: () => cart.items().reduce((a, x) => a + x.qty, 0),
  qty: (id) => (cart.items().find((x) => x.id === +id) || { qty: 0 }).qty,
  set(id, qty) {
    const rest = cart.items(), at = rest.findIndex((x) => x.id === +id);
    if (qty < 1) { if (at >= 0) rest.splice(at, 1); } else if (at >= 0) rest[at].qty = Math.min(20, qty); else rest.push({ id: +id, qty: Math.min(20, qty) });
    write(CART, rest); dispatchEvent(new CustomEvent('shpil:cart'));
  },
  add: (id, n = 1) => cart.set(id, cart.qty(id) + n),
  clear() { write(CART, []); dispatchEvent(new CustomEvent('shpil:cart')); },
};
/** Свои записи из этого браузера: чтобы забрать заказ на визите, не разыскивая письмо. */
export const mine = {
  list: () => { const now = new Date(Date.now() - 864e5).toISOString().slice(0, 10); return read(MINE, []).filter((b) => b && b.token && b.date > now); },
  add(b) { if (b && b.token) write(MINE, [{ token: b.token, date: b.date, text: `${b.date_text}, ${b.start}` }, ...mine.list().filter((x) => x.token !== b.token)].slice(0, 5)); },
  drop(token) { write(MINE, mine.list().filter((x) => x.token !== token)); },
};
/** Промокод на товары: нажали кнопку в «Акциях» — он ждёт в корзине неделю. */
export const promo = {
  keep: (code) => write(PROMO, { code, at: Date.now() }),
  /** Только что нажали: пора сказать, что код не потерялся. */
  fresh: () => { const p = read(PROMO, null); return p && p.code && Date.now() - p.at < 8000 ? String(p.code) : ''; },
  kept: () => { const p = read(PROMO, null); return p && p.code && Date.now() - p.at < 6048e5 ? String(p.code) : ''; },
  drop: () => write(PROMO, null),
};
/** Цель для Метрики: её слушает сайт, когда посетитель разрешил cookies. */
export const goal = (name) => dispatchEvent(new CustomEvent('shpil:goal', { detail: name }));
export const token = () => new URLSearchParams(location.search).get('t') || '';
