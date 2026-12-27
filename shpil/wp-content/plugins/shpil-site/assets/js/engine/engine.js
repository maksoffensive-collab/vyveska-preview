// Движок «Шпиля»: свободные окна, цены и промокоды, сертификаты, форматирование.
// Чистые функции без DOM и сети. Точная копия логики inc/engine/engine.php:
// любые правки — в обоих файлах, затем `node tests/run.mjs` и `php tests/run.php` (одни и те же примеры).
// Время — минуты от полуночи в часовом поясе барбершопа, даты — 'YYYY-MM-DD', «сейчас» — 'YYYY-MM-DDTHH:MM:SS'.

// ---------- даты ----------
const dayNum = (date) => { const [y, m, d] = date.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
export const addDays = (date, n) => new Date((dayNum(date) + n) * 86400000).toISOString().slice(0, 10);
export const diffDays = (a, b) => dayNum(b) - dayNum(a);
export const isoDow = (date) => { const w = new Date(dayNum(date) * 86400000).getUTCDay(); return w === 0 ? 7 : w; };
export const nowParts = (now) => ({ date: now.slice(0, 10), min: Number(now.slice(11, 13)) * 60 + Number(now.slice(14, 16)) });
export const hhmm = (min) => String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');

// ---------- интервалы [начало, конец) ----------
export function norm(list) {
  const a = (list || []).filter((x) => x[1] > x[0]).map((x) => [x[0], x[1]]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const out = [];
  for (const x of a) { const last = out[out.length - 1]; if (last && x[0] <= last[1]) { if (x[1] > last[1]) last[1] = x[1]; } else out.push(x); }
  return out;
}
export function intersect(A, B) {
  const out = []; A = norm(A); B = norm(B);
  for (const a of A) for (const b of B) { const s = Math.max(a[0], b[0]); const e = Math.min(a[1], b[1]); if (e > s) out.push([s, e]); }
  return norm(out);
}
export function subtract(A, B) {
  let cur = norm(A); B = norm(B);
  for (const b of B) {
    const next = [];
    for (const a of cur) {
      if (b[1] <= a[0] || b[0] >= a[1]) { next.push(a); continue; }
      if (b[0] > a[0]) next.push([a[0], b[0]]);
      if (b[1] < a[1]) next.push([b[1], a[1]]);
    }
    cur = next;
  }
  return norm(cur);
}
const ceilStep = (a, step) => (a % step === 0 ? a : a + (step - (a % step)));

// ---------- графики ----------
export function shopIntervals(world, date) {
  const ex = (world.shop.exceptions || []).find((e) => e.date === date);
  if (ex) return norm(ex.intervals || []);
  return norm((world.shop.weekly || {})[String(isoDow(date))] || []);
}
export function masterWork(world, m, date) {
  const shop = shopIntervals(world, date);
  if (!shop.length) return [];
  const exc = (m.exceptions || []).filter((e) => e.from <= date && date <= e.to);
  if (exc.some((e) => e.kind === 'off' || e.kind === 'vacation')) return [];
  const hours = exc.find((e) => e.kind === 'hours');
  const s = m.schedule || {};
  let base, breaks;
  if (hours) { base = hours.intervals || []; breaks = hours.breaks || []; }
  else {
    breaks = s.breaks || [];
    if (s.type === 'shift') {
      const cyc = s.on + s.off; const k = diffDays(s.anchor, date); const pos = ((k % cyc) + cyc) % cyc;
      base = pos < s.on ? (s.intervals || []) : [];
    } else base = (s.weekly || {})[String(isoDow(date))] || [];
  }
  return intersect(subtract(base, breaks), shop);
}

// ---------- занятость ----------
const BLOCKING = ['confirmed', 'pending_confirm', 'completed', 'no_show'];
export const isBlocking = (b, now) => BLOCKING.includes(b.status) || (b.status === 'pending_payment' && !!b.hold_until && b.hold_until > now);
function busyFor(world, mid, date, exclude) {
  const buf = world.settings.buffer || 0; const out = [];
  for (const b of world.busy || []) {
    if (b.master_id !== mid || b.date !== date || (exclude != null && b.id === exclude) || !isBlocking(b, world.now)) continue;
    out.push([b.start - buf, b.start + b.duration + buf]);
  }
  for (const k of world.blocks || []) if (k.master_id === mid && k.date === date) out.push([k.start, k.end]);
  return norm(out);
}
function bookedMinutes(world, mid, date, exclude) {
  let s = 0;
  for (const b of world.busy || []) if (b.master_id === mid && b.date === date && !(exclude != null && b.id === exclude) && isBlocking(b, world.now)) s += b.duration;
  return s;
}
export function canDo(m, svc) { return svc.every((s) => (m.services || []).includes(s.id) && typeof (s.prices || {})[m.level] === 'number'); }
const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || a.id - b.id;

// ---------- окна ----------
export function slots(world, q) {
  const svc = (q.services || []).map((id) => (world.services || []).find((s) => s.id === id));
  if (!svc.length || svc.some((s) => !s)) return { slots: [], duration: 0, error: 'bad_services' };
  const D = svc.reduce((a, s) => a + s.duration, 0);
  const st = world.settings; const now = nowParts(world.now);
  const k = diffDays(now.date, q.date);
  if (k < 0 || (!q.admin && k >= st.horizon_days)) return { slots: [], duration: D };
  const minStart = q.date === now.date ? now.min + (q.admin ? 0 : st.lead_min) : -1;
  const masters = (world.masters || [])
    .filter((m) => (q.master === 'any' || m.id === q.master) && (q.admin || m.online !== false) && canDo(m, svc))
    .sort(byOrder);
  const per = new Map();
  for (const m of masters) {
    const free = subtract(masterWork(world, m, q.date), busyFor(world, m.id, q.date, q.exclude_booking));
    const price = svc.reduce((a, s) => a + s.prices[m.level], 0);
    for (const [a, b] of free) {
      for (let t = ceilStep(a, st.step); t + D <= b; t += st.step) {
        if (t < minStart) continue;
        if (!per.has(t)) per.set(t, []);
        per.get(t).push({ m, price });
      }
    }
  }
  const load = new Map();
  const loadOf = (m) => { if (!load.has(m.id)) load.set(m.id, bookedMinutes(world, m.id, q.date, q.exclude_booking)); return load.get(m.id); };
  const out = [...per.keys()].sort((x, y) => x - y).map((t) => {
    const c = per.get(t); let best = c[0];
    for (const x of c.slice(1)) if (loadOf(x.m) < loadOf(best.m)) best = x;
    return { start: hhmm(t), min: t, master_id: best.m.id, price: best.price };
  });
  return { slots: out, duration: D };
}
export function days(world, q) {
  const now = nowParts(world.now); const out = [];
  for (let k = 0; k < world.settings.horizon_days; k++) {
    const date = addDays(now.date, k);
    out.push({ date, available: slots(world, { ...q, date }).slots.length > 0 });
  }
  return { days: out };
}
export function nearest(world, q) {
  const now = nowParts(world.now);
  for (let k = 0; k < world.settings.horizon_days; k++) {
    const date = addDays(now.date, k); const s = slots(world, { ...q, date }).slots;
    if (s.length) return { date, start: s[0].start, master_id: s[0].master_id, price: s[0].price };
  }
  return null;
}

// ---------- цены и промокоды ----------
export const promoKey = (code) => String(code || '').replace(/\s+/g, '').toUpperCase();
export function quote(inp) {
  const items = inp.items || []; const ctx = inp.ctx || {}; const p = inp.promo || null;
  let subtotal = 0, sServices = 0, sProducts = 0;
  for (const it of items) { const v = it.price * (it.qty ?? 1); subtotal += v; if (it.kind === 'service') sServices += v; else sProducts += v; }
  if (!p) return { subtotal, discount: 0, total: subtotal, promo: null };
  const fail = (error, extra = {}) => ({ subtotal, discount: 0, total: subtotal, promo: { ok: false, code: p.code, error, ...extra } });
  const date = String(ctx.at || '').slice(0, 10); const minute = nowParts(ctx.at || '0000-00-00T00:00:00').min;
  if (!p.active) return fail('inactive');
  if (p.valid_from && date < p.valid_from) return fail('not_started');
  if (p.valid_to && date > p.valid_to) return fail('expired');
  const applicable = p.applies_to === 'services' ? sServices : p.applies_to === 'products' ? sProducts : subtotal;
  if (applicable <= 0) return fail('not_applicable');
  if (p.weekdays && p.weekdays.length && !p.weekdays.includes(isoDow(date))) return fail('weekday');
  if (p.time_from != null && p.time_to != null && !(minute >= p.time_from && minute < p.time_to)) return fail('time');
  if (p.first_visit_only && ctx.phone_has_visits) return fail('first_visit');
  if (p.min_amount && applicable < p.min_amount) return fail('min_amount', { min: p.min_amount });
  if (p.max_uses_total != null && (ctx.total_uses || 0) >= p.max_uses_total) return fail('limit_total');
  if (p.max_uses_per_phone != null && (ctx.phone_uses || 0) >= p.max_uses_per_phone) return fail('limit_phone');
  const discount = p.type === 'percent' ? Math.floor((applicable * p.value) / 100) : Math.min(p.value, applicable);
  return { subtotal, discount, total: subtotal - discount, promo: { ok: true, code: p.code } };
}
export function certCheck(cert, today) {
  const base = { balance: cert.balance, valid_till: cert.valid_till };
  if (cert.status === 'pending') return { ok: false, error: 'not_paid', ...base };
  if (cert.status !== 'active') return { ok: false, error: 'blocked', ...base };
  if (cert.balance <= 0) return { ok: false, error: 'empty', ...base };
  if (cert.valid_till < today) return { ok: false, error: 'expired', ...base };
  return { ok: true, ...base };
}

// ---------- форматирование ----------
const NB = ' ';
export function fmtRub(n) { const s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB); return (n < 0 ? '−' : '') + s + NB + '₽'; }
export function fmtDur(min, lang = 'ru') {
  const h = Math.floor(min / 60), m = min % 60;
  const [H, M] = lang === 'en' ? ['h', 'min'] : ['ч', 'мин'];
  return [h ? h + NB + H : '', m ? m + NB + M : ''].filter(Boolean).join(' ') || '0' + NB + M;
}
const RU_D = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
const RU_M = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const EN_D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const EN_M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function fmtDate(date, lang = 'ru', weekday = true) {
  const d = Number(date.slice(8, 10)), m = Number(date.slice(5, 7)) - 1, w = isoDow(date) - 1;
  if (lang === 'en') return (weekday ? EN_D[w] + ', ' : '') + d + ' ' + EN_M[m];
  return (weekday ? RU_D[w] + ' ' : '') + d + ' ' + RU_M[m];
}
/** «15 минут», «2 часа», «7 дней»; gen — после «до», «меньше»: «до 1 часа». */
const UNITS = {
  min: [['минуту', 'минуты', 'минут'], 'минуты', ['minute', 'minutes']],
  hour: [['час', 'часа', 'часов'], 'часа', ['hour', 'hours']],
  day: [['день', 'дня', 'дней'], 'дня', ['day', 'days']],
  week: [['неделю', 'недели', 'недель'], 'недели', ['week', 'weeks']],
  month: [['месяц', 'месяца', 'месяцев'], 'месяца', ['month', 'months']],
  year: [['год', 'года', 'лет'], 'года', ['year', 'years']],
};
export function fmtCount(n, unit, lang = 'ru', gen = false) {
  const [acc, one, en] = UNITS[unit];
  if (lang === 'en') return n + NB + en[n === 1 ? 0 : 1];
  const i = n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 1 : 2;
  return n + NB + (gen ? (i === 0 ? one : acc[2]) : acc[i]);
}
/** Минуты словами: кратные часу — часами. */
export const fmtSpan = (min, lang = 'ru', gen = false) => (min >= 60 && min % 60 === 0 ? fmtCount(min / 60, 'hour', lang, gen) : fmtCount(min, 'min', lang, gen));
/** Правила из настроек словами. Одни и те же слова на экранах записи, в письмах и в документах. */
export function ruleWords(s, lang = 'ru') {
  const en = lang === 'en', b = s.booking, days = +b.horizon_days, max = Math.max(1, Math.min(5, +b.max_services)), h = Math.max(1, +s.shop.ready_hours);
  return {
    window: +b.cancel_window_min > 0 ? fmtSpan(+b.cancel_window_min, lang, true) : '',
    before: +b.cancel_window_min > 0 ? fmtSpan(+b.cancel_window_min, lang) : '',
    late: fmtCount(+b.late_min, 'min', lang, true),
    hold: fmtCount(+b.hold_min, 'min', lang),
    horizon: days >= 14 && days % 7 === 0 ? fmtCount(days / 7, 'week', lang) : fmtCount(days, 'day', lang),
    max: (en ? ['', 'one', 'two', 'three', 'four', 'five'] : ['', 'одной', 'двух', 'трёх', 'четырёх', 'пяти'])[max],
    ready: (en ? 'within ' : 'за ') + (h === 1 ? (en ? 'an hour' : 'час') : fmtCount(h, 'hour', lang)),
    keep: fmtCount(+s.shop.keep_days, 'day', lang),
    months: fmtCount(+s.certs.valid_months, 'month', lang),
  };
}
/** Телефон → +79211234567 или null. Десять цифр без кода страны годятся (921…, 812…), а «+7» и девять цифр — недобранный номер, а не чужой. */
export function normPhone(raw) {
  const s = String(raw || '').trim();
  let d = s.replace(/\D/g, '');
  if (d.length === 11 && (d[0] === '8' || d[0] === '7')) d = d.slice(1);
  else if (d.length !== 10 || s[0] === '+' || /^(7|89)/.test(d)) return null;
  if (!/^[3-9]/.test(d)) return null;
  return '+7' + d;
}
export function fmtPhone(p) {
  if (!p || p.length !== 12) return p || '';
  return '+7' + NB + p.slice(2, 5) + NB + p.slice(5, 8) + '-' + p.slice(8, 10) + '-' + p.slice(10, 12);
}
