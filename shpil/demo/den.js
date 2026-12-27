// Живой день для витрины: записи, заказы, вопросы и сертификаты вокруг сегодняшней даты. Имена и номера выдуманы.
// Всё создаётся теми же функциями, что и на сайте, поэтому журнал, деньги, письма и история сходятся. День зависит только от даты: у всех посетителей он одинаковый.
import { F, C, L, M, toJS, fromJS, clock, X, isExit, B } from './php-rt.js';
import { db, env, $wpdb } from './wp-rt.js';
import { newRequest } from './backend.js';

const MSK = 3 * 3600e3, DAY = 86400e3;
/** Время барбершопа: миллисекунды для «2026-12-29», 14 часов 40 минут. */
export const at = (date, min) => Date.parse(date + 'T00:00:00Z') - MSK + min * 60e3;
export const dateOf = (ms) => new Date(ms + MSK).toISOString().slice(0, 10);
export const minOf = (ms) => { const d = new Date(ms + MSK); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
const plus = (date, n) => dateOf(at(date, 720) + n * DAY);
/** «Сейчас» в витрине: настоящее время, но не раньше 12:30 и не позже 18:30, чтобы день всегда был в разгаре. */
export const demoNow = () => { const t = Date.now(), m = minOf(t); return m < 750 ? at(dateOf(t), 750) : m > 1110 ? at(dateOf(t), 1110) : t; };

const TEL = (n) => '+79110000' + (100 + n);
const MY = 520;                                             // номера посетителя начинаются отсюда: свои записи легко отличить от придуманных
export const FIRST = { bookings: 471, orders: 1041, certs: 31, requests: 11, blocks: 5, clients: 61, notify: 201, payments: 1 };
export const OWN = { bookings: MY, orders: 1060, certs: 60, requests: 40, blocks: 40, clients: 120, notify: 600, payments: 60, booking_items: 9000, order_items: 9000, cert_ops: 9000, promo_uses: 9000 };
const RECORDS = ['bookings', 'booking_items', 'blocks', 'clients', 'orders', 'order_items', 'certs', 'cert_ops', 'promo_uses', 'payments', 'notify', 'requests'];

/** Номера услуг и товаров по названиям. Берём из начальных данных: в демо их могли переименовать, спрятать или удалить. */
export const names = (posts) => Object.fromEntries([['services', 'shpil_service'], ['goods', 'shpil_product']].map(([k, type]) => [k, Object.fromEntries(posts.filter((p) => p.post_type === type && p.post_status === 'publish').map((p) => [p.post_title, p.ID]))]));

/** Придумать день. Работы на полсекунды, поэтому она идёт кусочками по 5–15 мс: pause() между ними отдаёт браузер листанию и нажатиям. Записи посетителя (номера от OWN) остаются, их время считается занятым. */
export async function makeDay(today, pause = async () => {}, ids = names(db.posts)) {
  for (const t of RECORDS) { db.tables[t] = (db.tables[t] || []).filter((r) => r.id >= (OWN[t] ?? 1)); db.auto[t] = FIRST[t] ?? 1; }
  const real = clock.now, set = (date, min) => { const t = at(date, min); clock.now = () => t; };
  const oops = [], bad = (what, r) => { if (F.is_wp_error(r)) { oops.push(what + ': ' + r.get_error_message()); return true; } return false; };
  const fresh = () => { newRequest(); env.page = null; env.user = 0; };
  const run = async (f) => { fresh(); let r; try { r = f(); } catch (e) { if (!isExit(e)) throw e; } await pause(); F.do_action('shutdown'); await pause(); return r; };

  const live = new Set([...toJS(F.shpil_services()), ...toJS(F.shpil_products())].map((x) => x.id)), masters = toJS(F.shpil_masters()), goods = ids.goods, can = (list) => list.every((t) => live.has(ids.services[t]));
  /** Свободные окна мастера в этот день для этих услуг, минуты от полуночи. */
  const windows = (m, date, what) => { if (!m || !can(what)) return []; const w = F.shpil_world(date, date, date + 'T00:00:00'); return toJS(X.E.slots(w, fromJS({ date, services: what.map((t) => ids.services[t]), master: m.id, admin: true }))).slots.map((s) => s.min); };
  const free = async (...a) => { fresh(); const r = windows(...a); await pause(); return r; };
  /** Записать ровно на это время. */
  const put = (m, date, min, what, name, tel, x = {}) => run(() => {
    const { self, source = 'site', ...rest } = x;
    const inp = F.shpil_booking_input(fromJS({ services: what.map((t) => ids.services[t]), master: m.id, date, start: String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0'), name, phone: TEL(tel), consent: 1, ...rest }), !self); if (bad(name, inp)) return null;
    inp.set('source', source); const r = F.shpil_booking_create(inp); return bad(name, r) ? null : r.get(0).get('id');
  });
  /** Записать на ближайшее к want окно. */
  const book = async (m, date, want, what, name, tel, x) => {
    const fr = await free(m, date, what); if (!fr.length) return null;
    const min = fr.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a)); return Math.abs(min - want) > 100 ? null : put(m, date, min, what, name, tel, x);
  };
  const mark = (id, st) => id && run(() => bad('отметка', F.shpil_booking_set_status(F.shpil_booking(id), st)));
  const works = async (m, date) => (await free(m, date, [['Стрижка машинкой'], ['Мужская стрижка'], ['Оформление бороды']].find(can) || ['нет'])).length > 0;
  const team = async (date) => { const r = []; for (const m of masters) if (await works(m, date)) r.push(m); return r; };
  const before = async (m, n) => { if (m) for (let i = n; i < n + 8; i++) { const d = plus(today, -i); if (await works(m, d)) return d; } return null; };

  await pause(); const on = await team(today), A = on.find((m) => m.name === 'Глеб'), B2 = on.find((m) => m !== A) || on[0] || masters[0];

  // прошлые визиты: у части клиентов уже есть история, а двое однажды не пришли
  const past = [];
  for (const [n, m, min, what, name, tel, st, x] of [
    [20, masters[0], 720, ['Мужская стрижка'], 'Алексей', 1, 'completed', { email: 'aleksej@example.com' }], [17, B2, 780, ['Стрижка + борода'], 'Денис', 2, 'completed', {}],
    [16, B2, 1080, ['Мужская стрижка'], 'Павел', 3, 'no_show', {}], [9, B2, 720, ['Мужская стрижка'], 'Павел', 3, 'no_show', {}], [12, masters[0], 900, ['Удлинённая стрижка'], 'Марк', 7, 'completed', { email: 'mark@example.com' }],
  ]) { const d = await before(m, n); if (!d) continue; set(plus(d, -2), 660); past.push([await book(m, d, min, what, name, tel, x), d, st]); }
  for (const [id, d, st] of past) { set(d, 1290); await mark(id, st); }

  // сегодня: одна запись за другой с открытия до вечера, между ними остаются окна для посетителя
  set(plus(today, -1), 1140);
  const now = minOf(demoNow()), done = []; let late = 0, gift = 0, call = 0;
  const day = async (m, list, end) => {
    let t = 0; const ids = [];
    for (const [gap, what, name, tel, x = {}] of list) {
      const min = (await free(m, today, what)).find((v) => v >= t + gap); if (min === undefined || min > end) break;
      const { need, ...rest } = x, self = need && min >= now + 40;      // записался сам на сайте после двух неявок: ждёт звонка
      const id = await put(m, today, min, what, name, tel, self ? { ...rest, self } : rest); if (!id) continue;
      if (self) call = id; const b = toJS(F.shpil_booking(id)); t = b.start_min + b.duration; ids.push([id, b.start_min, t]);
    }
    return ids;
  };
  const a = A ? await day(A, [
    [0, ['Мужская стрижка'], 'Алексей', 1, { drink: 'espresso', email: 'aleksej@example.com' }], [30, ['Оформление бороды'], 'Константин', 4, { comment: 'Любит, когда контур мягкий, без резкой линии' }],
    [15, ['Стрижка + борода'], 'Илья', 5, { drink: 'cappuccino', email: 'ilya@example.com' }], [45, ['Королевское бритьё опасной бритвой'], 'Роман', 6, { wish: 'Приду с сыном, он подождёт' }],
    [30, ['Удлинённая стрижка', 'Укладка'], 'Марк', 7, { email: 'mark@example.com' }],
  ], 1110) : [];
  const z = await day(B2, [
    [0, ['Стрижка машинкой'], 'Егор', 8], [30, ['Мужская стрижка'], 'Денис', 2], [15, ['Камуфляж седины бороды'], 'Виктор', 9], [15, ['Стрижка + борода'], 'Арсений', 13, { email: 'arseniy@example.com', drink: 'cappuccino' }],
    [0, ['Стрижка юноши (12–16 лет)'], 'Ольга, для Тимофея', 10, { comment: 'Записала мама, сыну 13 лет' }], [60, ['Мужская стрижка', 'Чёрная маска для лица'], 'Павел', 3, { need: 1 }], [45, ['Восковая коррекция (нос, уши)'], 'Лев', 11],
  ], 1230);
  // сертификат — у того, кто сейчас в кресле или следующий; «забыли отметить» — последний закончившийся у второго мастера
  gift = ((a.length ? a : z).find((x) => x[2] > now) || a.at(-1) || z.at(-1) || [0])[0];
  late = (z.filter((x) => x[2] <= now - 5).at(-1) || [0])[0];
  for (const x of [...a, ...z]) if (x[2] <= now && x[0] !== late) done.push(x[0]);
  if (!call) for (let i = 1; i < 4 && !call; i++) for (const m of masters) if (!call && await works(m, plus(today, i))) call = await book(m, plus(today, i), 1020, ['Мужская стрижка'], 'Павел', 3, { self: 1 });
  if (B2) await run(() => { const fr = windows(B2, today, ['Восковая коррекция (нос, уши)']), end = fr.at(-1); if (end && end > (z.at(-1)?.[2] || 0) + 45) bad('время', F.shpil_block_save(B2.id, fromJS({ date: today, start: hm(end - 45), end: hm(end + 15), note: 'Приём краски' }))); });

  // дальше на неделе
  const week = [['Мужская стрижка', 'Сергей', 12, 720], ['Стрижка + борода', 'Арсений', 13, 960], ['Стрижка с плавным переходом (фейд)', 'Кирилл', 14, 780], ['Ритуал «Шпиль»', 'Глеб Борисович', 15, 840], ['Мужская стрижка', 'Антон', 16, 900], ['Оформление бороды', 'Фёдор', 17, 1020], ['Мужская стрижка', 'Никита', 18, 1140]];
  let k = 0; for (let i = 1; i <= 5; i++) { const d = plus(today, i); for (const m of await team(d)) { const [w, name, tel, min] = week[k % week.length]; if (k++ >= 7) break; await book(m, d, min, [w], name, tel, tel === 13 ? { email: 'arseniy@example.com' } : {}); } }

  // магазин, сертификаты, вопросы
  set(today, Math.max(600, now - 170));
  const order = (x, st) => x.items.every((i) => live.has(i.id)) && run(() => { const r = F.shpil_order_create(M('lang', 'ru', 'name', x.name, 'phone', TEL(x.tel), 'email', x.email || '', 'items', F.shpil_items_param(fromJS(x.items)), 'comment', x.comment || '', 'pickup', 'self')); if (bad('заказ', r)) return null; const o = r.has(0) ? r.get(0) : r; return st ? F.shpil_order_set_status(o, st) : o; });
  await order({ name: 'Вера', tel: 19, items: [{ id: goods['Набор «Борода»'], qty: 1 }] }, 'ready');
  set(today, Math.max(610, now - 55)); await order({ name: 'Марк', tel: 7, email: 'mark@example.com', items: [{ id: goods['Матовая глина'], qty: 1 }, { id: goods['Гребень из ацетата'], qty: 2 }], comment: 'Заберу вечером, после стрижки' });
  set(plus(today, -6), 840);
  const cert = (nominal, a, b, format, message) => run(() => F.shpil_cert_create(fromJS({ kind: 'amount', nominal, buyer: { name: a[0], phone: TEL(a[1]), email: a[2] }, recipient: { name: b, from: a[0], message }, format, lang: 'ru' })).get(0));
  const c1 = await cert(5000, ['Анна', 20, 'anna@example.com'], 'Илья', 'envelope', 'С днём рождения!'); await run(() => F.shpil_cert_activate(c1.get('id')));
  if (gift) { set(plus(today, -1), 1200); await run(() => { const b = F.shpil_booking(gift); return F.shpil_booking_update(gift, M('cert_code', c1.get('code')), b.get('history')); }); }
  set(today, Math.max(620, now - 90)); await cert(3000, ['Полина', 21, 'polina@example.com'], 'Дмитрий', 'pdf', '');
  const ask = (kind, name, tel, message, data) => $wpdb.insert('wp_shpil_requests', M('kind', kind, 'name', name, 'phone', tel ? TEL(tel) : '', 'email', '', 'message', message, 'data', data ? JSON.stringify(data) : '', 'status', 'new', 'created', F.shpil_mysql_now()));
  await run(() => ask('question', 'Никита', 18, 'Можно ли прийти вдвоём с другом на одно время?'));
  for (let i = 4; i < 14; i++) { const d = plus(today, i); if (!await works(B2, d)) continue; await run(() => ask('dayoff', B2.name, 0, `${F.shpil_day_short(d).replace('\u00a0', ' ')}: семейный праздник`, { master_id: B2.id, from: d, to: d, note: 'семейный праздник' })); break; }

  // до «сейчас»: прошедшие визиты закрыты, один мастер забыл отметить
  set(today, now); for (const id of done) if (id !== gift) await mark(id, 'completed');
  for (const t of RECORDS) { db.tables[t].sort((x, y) => x.id - y.id); db.auto[t] = Math.max(OWN[t] ?? 1, ...db.tables[t].map((r) => r.id + 1)); }
  clock.now = real; void L; void B; void C; return oops;
}
const hm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
