// Память витрины: начальные данные + то, что посетитель поменял. Живёт в его браузере (localStorage, фото в IndexedDB), никуда не отправляется.
// Две вкладки (сайт и админка) видят одно и то же: перед каждым запросом сверяемся, не изменила ли что-то другая.
import * as api from './api.js';
import { makeDay, demoNow, dateOf } from './den.js';

const KEY = 'shpil-demo-v1', VER = 1, D = window.SHPIL_DEMO, { db, env, F, toJS } = api;
const CONTENT = ['options', 'posts', 'meta', 'terms', 'termmeta', 'rel'], TABLES = ['promos', 'schedule', 'exceptions'];
let seed = null, base = null, extra = null, rev = '', day = '', up = null, line = Promise.resolve();
const mem = {};                                              // если браузер не даёт хранить: живём до закрытия вкладки
const read = (k) => { try { return localStorage.getItem(k) ?? mem[k] ?? null; } catch { return mem[k] ?? null; } };
const write = (k, v) => { delete mem[k]; try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { if (v != null) mem[k] = v; return false; } };
const map = (v) => (Array.isArray(v) ? Object.fromEntries(v.map((x) => [x.ID ?? x.term_id, x])) : v);
const texts = (o) => Object.fromEntries(Object.entries(map(o)).map(([k, v]) => [k, JSON.stringify(v)]));
/** Пауза между кусочками работы. Ответа никто не ждёт — работаем, только когда браузер свободен: листание первого экрана важнее.
    Ждут (открыли запись, корзину, админку) — почти без пауз, но нажатия и отрисовка успевают пройти. */
let hurry = 0, until = 0, wake = null;
const wire = new MessageChannel(), next = []; wire.port1.onmessage = () => next.shift()();
const pause = () => (performance.now() < until ? null : new Promise((ok) => {
  let went = false; const go = () => { if (went) return; went = true; if (wake === go) wake = null; until = performance.now() + (hurry ? 12 : 2); ok(); };
  if (hurry || document.visibilityState !== 'visible') { next.push(go); wire.port2.postMessage(0); return; }
  wake = go; window.requestIdleCallback ? requestIdleCallback(go, { timeout: 100 }) : setTimeout(go, 12);
}));
/** Одно дело за раз: пока одно меняет данные, другое ждёт. lazy — на экране его никто не ждёт. */
const turn = (f, lazy) => { if (!lazy) { hurry++; if (wake) wake(); } const r = line = line.then(f, f); return lazy ? r : r.finally(() => { hurry--; }); };
const fields = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k]]));

/** Что отличается от начальных данных. Списки хранятся по номеру: изменилась одна цена — запишется одна услуга. */
function diff() {
  const d = { tables: {}, auto: db.auto };
  for (const part of [...CONTENT, 'users', 'usermeta']) { const now = texts(db[part]), was = base[part], x = {}; for (const k in now) if (now[k] !== was[k]) x[k] = JSON.parse(now[k]); for (const k in was) if (!(k in now)) x[k] = null; if (Object.keys(x).length) d[part] = x; }
  for (const t in db.tables) if (JSON.stringify(db.tables[t]) !== base.tables[t]) d.tables[t] = db.tables[t];
  return d;
}
function apply(d) {
  for (const part in d) {
    if (part === 'tables' || part === 'auto') { Object.assign(db[part], d[part]); continue; }
    if (!Array.isArray(db[part])) { for (const [k, v] of Object.entries(d[part])) v === null ? delete db[part][k] : (db[part][k] = v); continue; }
    const id = part === 'terms' ? 'term_id' : 'ID'; for (const [k, v] of Object.entries(d[part])) { const i = db[part].findIndex((x) => String(x[id]) === k); if (v === null) { if (i >= 0) db[part].splice(i, 1); } else if (i >= 0) db[part][i] = v; else db[part].push(v); }
  }
}
/** То, от чего зависит вид сайта (цены, тексты, графики), одной строкой: сравнили до и после — видно, менялся ли он. */
const site = () => JSON.stringify([...CONTENT.map((k) => (k === 'options' ? { ...db.options, shpil_morning: 0 } : db[k])), ...TABLES.map((t) => db.tables[t])]);

function start() {
  api.start(seed, { files: extra.files, vers: extra.vers, base: D.root, plugin: D.root + '/wp-content/plugins/shpil-site/', kind: 'production' }); api.clock.now = demoNow;
  env.known = extra.known; env.host = extra.host; env.admin = (p) => { const h = p.split('#')[1] || ''; return `${D.root}/admin-demo/${h.startsWith('/me') ? 'master/' : h ? '#' + h : ''}`; };
  // чужих служб в витрине нет: Telegram «отвечает», что всё дошло, а боту «писали» из одного чата
  env.net = (u) => (u.includes('/getUpdates') ? { code: 200, body: JSON.stringify({ result: [{ message: { chat: { id: -1002026, title: 'Шпиль: записи', type: 'group' } } }] }) } : { code: 200, body: '{}' });
}
function save() {
  rev = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const text = () => JSON.stringify({ v: VER, day, ...diff() });
  if (!write(KEY, text())) { for (const r of db.tables.notify) if (r.id < 600) r.body = ''; write(KEY, text()); }     // место кончилось: письма придуманных клиентов можно забыть
  write(KEY + '-rev', rev);
}
const stale = () => (read(KEY + '-rev') || '') !== rev || day !== dateOf(demoNow());
async function load() {
  const s = read(KEY), today = dateOf(demoNow()); rev = read(KEY + '-rev') || ''; start(); await pause();
  let d = null; try { d = s && JSON.parse(s); } catch { /* запись испорчена: начинаем заново */ }
  if (d && d.v === VER) { day = d.day; delete d.v; delete d.day; apply(d); } else day = '';
  await photos.load();
  if (day !== today) { day = today; const oops = await makeDay(today, pause, extra.ids); if (oops.length) console.warn('Витрина, день:', oops); api.clock.now = demoNow; await pause(); save(); }
}
async function ready() {
  await (up ||= (async () => {
    await D.core(); const [a, b] = await Promise.all(D.data);
    const at = (t) => JSON.parse(t.replaceAll('%BASE%', D.root)); await pause(); seed = at(a); await pause(); extra = at(b); extra.known = new Set(extra.known); await pause();
    base = { tables: Object.fromEntries(Object.entries(seed.tables).map(([k, v]) => [k, JSON.stringify(v)])) };
    for (const part of [...CONTENT, 'users', 'usermeta']) { base[part] = texts(seed[part]); await pause(); }
    await load();
  })());
  if (stale()) await load();
}

/* ---------- фото посетителя ---------- */
const photos = {
  open: () => new Promise((ok, no) => { const r = indexedDB.open(KEY, 1); r.onupgradeneeded = () => r.result.createObjectStore('foto'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }),
  async run(mode, f) { const b = await this.open(); return new Promise((ok, no) => { const t = b.transaction('foto', mode), r = f(t.objectStore('foto')); t.oncomplete = () => { b.close(); ok(r.result); }; t.onerror = t.onabort = () => { b.close(); no(t.error); }; }); },
  async load() { if (!read(KEY + '-foto')) return; try { const k = await this.run('readonly', (s) => s.getAllKeys()), v = await this.run('readonly', (s) => s.getAll()); k.forEach((id, i) => { db.media[id] = v[i]; }); } catch { /* приватный режим: фото живут до закрытия вкладки */ } },
  async put(id) { try { await this.run('readwrite', (s) => s.put(db.media[id], Number(id))); write(KEY + '-foto', '1'); } catch { /* то же */ } },
  async clear() { try { if (read(KEY + '-foto')) await this.run('readwrite', (s) => s.clear()); } catch { /* то же */ } write(KEY + '-foto', null); },
};
/** Уменьшить фото прямо в браузере: до 900 px по длинной стороне. */
async function shrink(file) {
  const no = { bad: 'Нужна фотография: JPG, PNG или WebP.' }; if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) return no;
  if (Object.values(db.media).filter((m) => m.mine).length >= 12) return { bad: 'В демо помещается 12 своих фото. «Сбросить всё» вверху освободит место.' };
  let img; try { img = await createImageBitmap(file); } catch { return no; }
  const k = Math.min(1, 900 / Math.max(img.width, img.height)), w = Math.round(img.width * k), h = Math.round(img.height * k), c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  c.getContext('2d').drawImage(img, 0, 0, w, h); const s = c.toDataURL('image/webp', 0.82); return { url: s.startsWith('data:image/webp') ? s : c.toDataURL('image/jpeg', 0.82), w, h };
}

/* ---------- то, что в витрине честнее сказать иначе ---------- */
const TWEAK = {
  'GET /admin/home': (b) => { b.checklist = []; },          // «Перед запуском» нужен до открытия, а «Шпиль» уже работает
  'POST /admin/notify/test': (b) => { b.message = 'В демо письма и сообщения не уходят. На настоящем сайте проверка пришла бы сразу.'; },
};
/** Запрос к «серверу». user: 0 — посетитель, иначе номер вошедшего. news — письма и сообщения, которые из-за него ушли бы. */
export const request = (method, path, json, { user = 0, form = null } = {}) => turn(async () => {
  await ready();
  const read1 = method === 'GET', was = read1 ? '' : site(), n0 = db.auto.notify, files = form ? { file: await shrink(form.get('file')) } : null;
  const r = api.request(method, path, json, { user, files });
  if (r.body && r.status < 400) TWEAK[`${method} ${path.split('?')[0]}`]?.(r.body);
  if (!read1) {
    if (files && r.status === 201) await photos.put(r.body.media.id);
    if (r.status < 400 && site() !== was) write(KEY + '-page', '1');
    save();
  }
  return { ...r, headers: { ...env.headers }, news: db.tables.notify.filter((x) => x.id >= n0) };
}, path.startsWith('/nearest'));                             // «Сегодня есть время…» допишется, когда браузер освободится
/** Страница сайта с нынешними данными: шапка, содержимое, подвал и настройки для скриптов. */
export const page = (key, lang, o) => turn(async () => {
  await ready();
  if (typeof key === 'number') { const p = db.posts.find((x) => x.ID === key); if (!p || p.post_status !== 'publish') key = '404'; }
  const r = api.page(key, lang, o), c = toJS(F.shpil_contacts(lang));
  return { ...r, key, cfg: { phone: c.phone, phoneRaw: c.phone_raw, address: c.address, hours: c.hours, payOnline: !!F.shpil_settings('payments.online'), rules: toJS(F.shpil_rules(lang)), certs: fields(toJS(F.shpil_settings('certs')), ['min', 'max', 'nominals']) } };
});
/** Оплата понарошку: то же, что сделал бы сайт, получив от кассы «оплачено». Возвращает адрес сертификата или записи. */
export const pay = (target, id) => turn(async () => {
  await ready(); const n0 = db.auto.notify, p0 = db.auto.payments; let url = '';
  api.request('GET', `/pay/${target}/${id}`, null, { user: 0 }); const p = db.tables.payments.find((x) => x.id >= p0);     // сайт завёл платёж; дальше то же, что в shpil_rk_result()
  api.newRequest(); env.user = 0; if (p) p.status = 'paid';
  if (target === 'cert' && F.shpil_cert(id)) { if (p && F.shpil_cert_activate(id, p.id)) { const c = F.shpil_cert(id); F.shpil_notify_cert(c); F.shpil_notify_cert_owner(c); } url = toJS(F.shpil_a_cert_out(F.shpil_cert(id))).print_url; }
  if (target === 'booking' && F.shpil_booking(id)) { const b = F.shpil_booking(id); if (p && F.shpil_booking_update(id, api.M('status', 'confirmed', 'hold_until', null), F.shpil_history_push(b, 'system', 'paid', 'pending_payment', 'confirmed'), 'pending_payment')) F.do_action('shpil_booking_created', F.shpil_booking(id)); url = toJS(F.shpil_a_booking_full(F.shpil_booking(id))).manage_url; }
  F.do_action('shutdown'); save(); return { url, sum: p ? p.amount : 0, news: db.tables.notify.filter((x) => x.id >= n0) };
});
/** Начать заново: забыть всё, что посетитель сделал. */
export async function reset() { await photos.clear(); for (const k of ['', '-page', '-rev']) write(KEY + k, null); try { sessionStorage.removeItem(KEY + '-new'); } catch { /* нечего */ } }

/** Кто может войти: владелец и мастера с доступом. Первым из мастеров — тот, у кого сегодня смена. */
export const people = () => turn(async () => {
  await ready(); const today = toJS(F.shpil_a_day_data(dateOf(demoNow()))).masters, busy = (id) => (today.find((m) => m.id === id)?.work?.length ? 0 : 1);
  const all = db.users.map((u) => ({ id: u.ID, name: u.display_name, role: u.role, master: Number(db.usermeta[u.ID]?.shpil_master_id || 0) }));
  return { owner: all.find((u) => u.role === 'shpil_owner'), masters: all.filter((u) => u.role === 'shpil_barber' && u.master).map((u, i) => [busy(u.master) * 100 - i, u]).sort((a, b) => a[0] - b[0]).map((x) => x[1]) };
});
/** Данные первой загрузки админки: то, что на сайте печатает inc/admin.php. */
export const config = (user) => turn(async () => { await ready(); api.newRequest(); env.user = user; env.inAdmin = true; try { return toJS(F.shpil_app_config()); } finally { env.inAdmin = false; env.user = 0; } });
