// Общее для экранов админки: данные, запросы, адреса разделов, формы и поля, карточка сбоку, сообщения, фото, порядок, «Так увидят клиенты».
// Всё общение с сервером — через api(): в демо-витрине те же экраны работают без сервера, с данными в браузере (BRIEF 14).
import { h, render, Fragment } from '../lib/preact.module.js';
import { useState, useEffect, useLayoutEffect, useRef, useMemo } from '../lib/hooks.module.js';
import htm from '../lib/htm.module.js';
import * as E from '../engine/engine.js';
import { phoneMask } from '../lib/phone.js';
export { h, render, Fragment, useState, useEffect, useLayoutEffect, useRef, useMemo, E };
export const html = htm.bind(h);
export const CFG = window.SHPIL_ADMIN;
export const cx = (...a) => a.filter(Boolean).join(' ');
export const NB = '\u00a0';
export const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many);
/** «3 записи» */
export const count = (n, one, few, many) => n + NB + plural(n, one, few, many);

/* ---------- общее состояние ---------- */
const subs = new Set();
export const store = { ...CFG.boot, toasts: [], box: null, stamp: '' };
export function put(x) { Object.assign(store, x); [...subs].forEach((f) => f({})); }
export function useStore() {
  const [, f] = useState();
  useLayoutEffect(() => { subs.add(f); return () => { subs.delete(f); }; }, []);
  return store;
}
export const byId = (list, id) => (list || []).find((x) => x.id === id);

/* ---------- время барбершопа ---------- */
let clock = { at: Date.now(), now: store.now };
export const setClock = (now) => { clock = { at: Date.now(), now }; };
/** Минут от полуночи сейчас в барбершопе, где бы ни стоял компьютер. */
export const nowMin = () => E.nowParts(clock.now).min + Math.floor((Date.now() - clock.at) / 60000);
export function useTick(ms = 30000) { const [, f] = useState(0); useEffect(() => { const t = setInterval(() => f((x) => x + 1), ms); return () => clearInterval(t); }, []); }
const DOW = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
const DOW_FULL = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
export const dow = (iso) => DOW[E.isoDow(iso) - 1];
export const dayNum = (iso) => Number(iso.slice(8, 10));
/** «Суббота, 27 декабря» */
export const dayFull = (iso) => DOW_FULL[E.isoDow(iso) - 1] + ', ' + E.fmtDate(iso, 'ru', false);
/** «сегодня», «завтра» или «сб 2 января» */
export const dayWord = (iso) => { const k = E.diffDays(store.today, iso); return k === 0 ? 'сегодня' : k === 1 ? 'завтра' : k === -1 ? 'вчера' : E.fmtDate(iso); };

/* ---------- запросы ---------- */
export class ApiError extends Error {
  constructor(status, body) {
    super((body && body.message) || 'Сервер не ответил. Попробуйте ещё раз.');
    this.status = status; this.code = body && body.code;
    this.data = (body && body.data) || {};
    this.fields = Array.isArray(this.data.fields) ? {} : this.data.fields || {};
  }
}
let nonce = CFG.nonce;
async function call(method, path, body) {
  const file = body instanceof FormData;
  // PUT, PATCH и DELETE некоторые хостинги режут: шлём POST с пометкой, WordPress её понимает
  const over = method !== 'GET' && method !== 'POST';
  return fetch(CFG.api + path, {
    method: over ? 'POST' : method, credentials: 'same-origin',
    headers: { 'X-WP-Nonce': nonce, ...(over ? { 'X-HTTP-Method-Override': method } : {}), ...(body && !file ? { 'Content-Type': 'application/json' } : {}) },
    body: file ? body : body ? JSON.stringify(body) : undefined,
  });
}
export async function api(method, path, body) {
  let r, j = null;
  try {
    r = await call(method, path, body);
    if (r.status === 401 || r.status === 403) {                          // вкладка стояла открытой сутки: берём свежий ключ и повторяем
      j = await r.json().catch(() => null);
      if (j && /nonce|rest_forbidden|not_logged/.test(j.code || '')) {
        const fresh = await fetch(CFG.ajax + '?action=rest-nonce', { credentials: 'same-origin' }).then((x) => (x.ok ? x.text() : ''));
        if (/^[0-9a-f]{10}$/.test(fresh)) { nonce = fresh; r = await call(method, path, body); j = null; }
        else throw new ApiError(401, { code: 'logged_out', message: 'Вы вышли из админки. Обновите страницу и войдите снова.' });
      }
    }
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(0, { message: 'Нет связи. Проверьте интернет и попробуйте ещё раз.' });
  }
  if (!j) j = await r.json().catch(() => null);
  if (!r.ok) throw new ApiError(r.status, j);
  return j;
}
export const get = (p) => api('GET', p);
export const qs = (o) => { const s = Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => (Array.isArray(v) ? v.map((x) => `${k}[]=${encodeURIComponent(x)}`).join('&') : `${k}=${encodeURIComponent(v)}`)).join('&'); return s ? '?' + s : ''; };

/** Загрузить и держать: { data, err, load(тихо), set }. path = null — не загружать. */
export function useLoad(path) {
  const [s, setS] = useState({ data: null, err: '', of: null });
  const live = useRef(0);
  const load = (quiet) => {
    if (!path) return Promise.resolve(null);
    const n = ++live.current;
    if (!quiet) setS((x) => ({ ...x, err: '' }));
    return get(path).then((data) => { if (n === live.current) setS({ data, err: '', of: path }); return data; }, (e) => { if (n === live.current && !quiet) setS((x) => ({ ...x, err: e.message })); return null; });
  };
  useEffect(() => { load(); return () => { live.current++; }; }, [path]);
  return { ...s, busy: s.of !== path && !s.err, load, set: (f) => setS((x) => ({ ...x, data: typeof f === 'function' ? f(x.data) : f })) };
}
/** Перечитать тихо, когда на сервере что-то изменилось (раз в 45 секунд спрашивает app.js). */
export function useStamp(load) {
  const st = useStore(), was = useRef(st.stamp);
  useEffect(() => { if (st.stamp && was.current !== st.stamp) { const first = !was.current; was.current = st.stamp; if (!first) load(true); } }, [st.stamp]);
}
/** Перечитать тихо, когда сменился ключ. При первом показе не нужно: useLoad уже спросил. */
export function useAgain(load, key) {
  const was = useRef(key);
  useEffect(() => { if (was.current !== key) { was.current = key; load(true); } }, [key]);
}
/** Поменяли услугу, мастера, раздел или настройки — обновить общий список. */
export async function refresh(...what) {
  const map = { services: ['/admin/services', (r) => ({ services: r.items })], masters: ['/admin/masters', (r) => ({ masters: r.items })], settings: ['/admin/settings', (r) => ({ settings: r.settings })], counts: ['/admin/pulse', (r) => ({ counts: r.counts })],
    'service-cats': ['/admin/service-cats', (r) => ({ cats: { ...store.cats, services: r.items } })], 'product-cats': ['/admin/product-cats', (r) => ({ cats: { ...store.cats, products: r.items } })] };
  await Promise.all(what.map((k) => get(map[k][0]).then((r) => put(map[k][1](r)), () => null)));
}

/* ---------- адреса разделов ---------- */
export function parse(hash = location.hash) {
  const [p, q] = hash.replace(/^#\/?/, '').split('?');
  return { seg: p.split('/').filter(Boolean).map(decodeURIComponent), q: Object.fromEntries(new URLSearchParams(q || '')) };
}
export const go = (hash) => { location.hash = hash; };
export const back = (hash) => { history.length > 1 && window.SHPIL_MOVES ? history.back() : go(hash); };

/* ---------- сообщения и вопросы ---------- */
let tn = 0;
/** say('Сохранили', { undo: () => … }) — внизу экрана; bad — ошибка, link: [адрес, текст]. */
export function say(text, o = {}) {
  const t = { id: ++tn, text, ...o };
  put({ toasts: [...store.toasts.slice(-2), t] });
  setTimeout(() => hush(t.id), o.undo || o.link || o.bad ? 9000 : 4500);
}
export const hush = (id) => put({ toasts: store.toasts.filter((t) => t.id !== id) });
/** Спросить и дождаться ответа: await ask({ title, text, yes: 'Удалить', danger: true }) → true или false. */
export const ask = (o) => new Promise((done) => put({ box: { ...o, done: (v) => { put({ box: null }); done(v); } } }));
/** Сделать запрос; ошибку показать внизу и вернуть null. */
export async function tryDo(fn) { try { return await fn(); } catch (e) { if (!(e instanceof ApiError)) throw e; say(e.message, { bad: true }); return null; } }

/* ---------- формы ---------- */
const dig = (o, path) => path.split('.').reduce((x, k) => (x == null ? undefined : x[k]), o);
const plant = (o, [k, ...rest], v) => { const c = Array.isArray(o) ? [...o] : { ...(o || {}) }; c[k] = rest.length ? plant(c[k], rest, v) : v; return c; };
const guards = new Set();
export const unsaved = () => [...guards].some((g) => g.current);
/** Состояние формы. Ключ — путь: 'title', 'prices.top', 'drinks.2.ru'. Ошибки сервера приходят с теми же путями. */
export function useForm(init) {
  const [v, setV] = useState(init);
  const [bad, setBad] = useState({});
  const [busy, setBusy] = useState(false);
  const base = useRef(JSON.stringify(init));
  const dirty = JSON.stringify(v) !== base.current;
  const flag = useRef(false); flag.current = dirty;
  useEffect(() => { guards.add(flag); return () => { guards.delete(flag); }; }, []);
  const set = (k, x) => { setV((o) => plant(o, k.split('.'), typeof x === 'function' ? x(dig(o, k)) : x)); setBad((b) => { const c = Object.fromEntries(Object.entries(b).filter(([p]) => p !== k && !p.startsWith(k + '.') && !k.startsWith(p + '.'))); return c; }); };
  const reset = (x) => { const n = x === undefined ? JSON.parse(base.current) : x; base.current = JSON.stringify(n); flag.current = false; setV(n); setBad({}); };
  /** Отправить. fn получает значения и возвращает ответ; ошибки полей встают на места. */
  const send = async (fn) => {
    setBusy(true); setBad({});
    try { const r = await fn(v); base.current = JSON.stringify(v); flag.current = false; setV((o) => ({ ...o })); return r; } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      setBad(e.fields); say(e.message, { bad: true });
      requestAnimationFrame(() => { const el = document.querySelector('.a-app .is-bad'); if (el) { (el.closest('details') || {}).open = true; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); const i = el.querySelector('input,textarea,select,button'); if (i) i.focus({ preventScroll: true }); } });
      return null;
    } finally { setBusy(false); }
  };
  return { v, set, get: (k) => dig(v, k), bad, setBad, busy, dirty, send, reset };
}

/* ---------- элементы ---------- */
export const Icon = ({ name, size = 22 }) => html`<svg class="a-ic" width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=${name === 'grip' ? 2.4 : 1.6} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${CFG.icons[name]} /></svg>`;
/** Кнопка. kind: main (одна на экран), line, bad, bare. href — ссылка с видом кнопки. */
export function Btn({ kind = 'line', icon, children, busy, href, small, wide, class: c, ...a }) {
  const k = cx('a-btn', 'a-btn--' + kind, small && 'a-btn--sm', wide && 'a-btn--wide', !children && 'a-btn--ic', c);
  const inn = html`${icon && html`<${Icon} name=${icon} size=${small ? 18 : 20} />`}${children && html`<span>${children}</span>`}`;
  return href ? html`<a class=${k} href=${href} ...${a}>${inn}</a>` : html`<button type="button" class=${k} disabled=${busy || a.disabled} aria-busy=${!!busy} ...${a}>${inn}</button>`;
}
export const Tag = ({ kind = '', children }) => html`<span class=${cx('a-tag', kind && 'a-tag--' + kind)}>${children}</span>`;
export const Load = ({ err, load, rows = 4 }) => (err ? html`<div class="a-empty"><${Icon} name="warn" size=${30} /><p>${err}</p><${Btn} icon="refresh" onClick=${() => load()}>Попробовать ещё раз<//></div>` : html`<div class="a-skel" aria-busy="true" aria-label="Загружаем">${Array.from({ length: rows }, (_, i) => html`<i key=${i}></i>`)}</div>`);
export const Empty = ({ icon = 'info', title, children }) => html`<div class="a-empty"><${Icon} name=${icon} size=${34} /><h3>${title}</h3>${children}</div>`;
export const Phone = ({ c }) => (c && c.phone_raw ? html`<a class="a-tel" href=${'tel:' + c.phone_raw}><${Icon} name="phone" size=${18} />${c.phone}</a>` : null);
export const Face = ({ m, size = 44 }) => html`<span class="a-face" style=${{ width: size + 'px', height: size + 'px', fontSize: Math.round(size * 0.42) + 'px' }}>${m && m.photo ? html`<img src=${m.photo} alt="" />` : (m && m.name ? m.name[0] : '?')}</span>`;
export const Note = ({ kind = '', icon, children }) => html`<div class=${cx('a-note', kind && 'a-note--' + kind)}>${icon && html`<${Icon} name=${icon} />`}<div>${children}</div></div>`;

/** Страница: заголовок, пояснение, кнопки справа. */
export function Page({ title, lead, actions, up, children, class: c }) {
  useEffect(() => { document.title = title + ' — Шпиль'; }, [title]);
  return html`<div class=${cx('a-page', c)}>
    <header class="a-head" role="none">${up && html`<a class="a-up" href=${up[0]}><${Icon} name="left" size=${18} />${up[1]}</a>`}
      <div class="a-head__row"><h1>${title}</h1>${actions && html`<div class="a-head__act">${actions}</div>`}</div>${lead && html`<p class="a-lead">${lead}</p>`}</header>
    ${children}</div>`;
}
export const Card = ({ title, sub, act, children, class: c, ...a }) => html`<section class=${cx('a-card', c)} ...${a}>${(title || act) && html`<header class="a-card__h">${title && html`<h2>${title}</h2>`}${act}</header>`}${sub && html`<p class="a-sub">${sub}</p>`}${children}</section>`;
export function Tabs({ items, value, onPick, label }) {
  const el = useRef(null);
  // на телефоне вкладки листаются вбок: выбранную подводим к середине
  useLayoutEffect(() => { const b = el.current.querySelector('.is-on'); if (b && el.current.scrollWidth > el.current.clientWidth) el.current.scrollLeft = b.offsetLeft - el.current.offsetLeft - (el.current.clientWidth - b.offsetWidth) / 2; }, [value]);
  return html`<div class="a-tabs" role="tablist" aria-label=${label} ref=${el}>${items.map((t) => html`<button type="button" role="tab" aria-selected=${t.id === value} class=${cx('a-tab', t.id === value && 'is-on')} onClick=${() => onPick(t.id)}>${t.title}${t.n ? html`<b>${t.n}</b>` : null}</button>`)}</div>`;
}

/** Окно посередине (на телефоне — снизу). Закрывается крестиком, Esc и нажатием мимо. */
export function Modal({ title, onClose, children, wide, foot }) {
  const el = useRef(null);
  useLayoutEffect(() => { const d = el.current; if (!d.open) d.showModal(); return () => { if (d.open) d.close(); }; }, []);
  return html`<dialog class=${cx('a-modal', wide && 'a-modal--wide')} ref=${el} aria-label=${title} onCancel=${(e) => { e.preventDefault(); onClose(); }} onMouseDown=${(e) => { if (e.target === el.current) onClose(); }}>
    <div class="a-modal__in"><header><h2>${title}</h2><${Btn} kind="bare" icon="x" aria-label="Закрыть" onClick=${onClose} /></header><div class="a-modal__b">${children}</div>${foot && html`<footer>${foot}</footer>`}</div></dialog>`;
}
/** Карточка сбоку: на компьютере рядом со списком, на телефоне во весь экран. */
export function Side({ title, onClose, children, foot, head }) {
  const el = useRef(null);
  useEffect(() => {
    const was = document.activeElement, root = document.documentElement;
    el.current.focus({ preventScroll: true }); root.classList.add('a-has-side');
    const key = (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) onClose(); };
    addEventListener('keydown', key);
    return () => { removeEventListener('keydown', key); root.classList.remove('a-has-side'); if (was && was.isConnected) was.focus({ preventScroll: true }); };
  }, []);
  return html`<aside class="a-side" role="dialog" aria-label=${title} tabindex="-1" ref=${el}><header class="a-side__h"><div>${head || html`<h2>${title}</h2>`}</div><${Btn} kind="bare" icon="x" aria-label="Закрыть" onClick=${onClose} /></header><div class="a-side__b">${children}</div>${foot && html`<footer class="a-side__f">${foot}</footer>`}</aside>`;
}
/** Сообщения внизу и вопрос «Точно?». Рисует app.js один раз. */
export function Layer() {
  const st = useStore(), el = useRef(null);
  // поверх открытых окон браузер кладёт только «верхний слой», поэтому сообщения живут в popover
  useLayoutEffect(() => { const e = el.current; if (!e.showPopover) return; try { if (e.matches(':popover-open')) e.hidePopover(); if (st.toasts.length) e.showPopover(); } catch {} }, [st.toasts.length && st.toasts[st.toasts.length - 1].id]);
  const b = st.box;
  return html`<div class="a-toasts" ref=${el} popover="manual" role="status" aria-live="polite">${st.toasts.map((t) => html`<div key=${t.id} class=${cx('a-toast', t.bad && 'is-bad')}><${Icon} name=${t.bad ? 'warn' : 'check'} size=${20} /><p>${t.text}</p>
      ${t.undo && html`<button type="button" onClick=${() => { hush(t.id); t.undo(); }}>Отменить</button>`}${t.link && html`<a href=${t.link[0]} target=${/^http/.test(t.link[0]) ? '_blank' : undefined} rel="noopener" onClick=${() => hush(t.id)}>${t.link[1]}</a>`}
      <button type="button" class="a-toast__x" aria-label="Скрыть" onClick=${() => hush(t.id)}><${Icon} name="x" size=${18} /></button></div>`)}</div>
    ${b && html`<${Modal} title=${b.title} onClose=${() => b.done(false)} foot=${html`<${Btn} kind=${b.danger ? 'bad' : 'main'} autofocus onClick=${() => b.done(true)}>${b.yes || 'Да'}<//><${Btn} onClick=${() => b.done(false)}>${b.no || 'Не надо'}<//>`}>${typeof b.text === 'string' ? html`<p>${b.text}</p>` : b.text}<//>`}`;
}

/* ---------- поля ---------- */
const uid = (k) => 'a-' + k.replace(/[^\w]/g, '-');
/** Обёртка поля: подпись сверху, под полем ошибка или подсказка. */
export function Wrap({ f, k, label, hint, req, class: c, group, children }) {
  const bad = f && f.bad[k], id = uid(k || label || 'x');
  return html`<div class=${cx('a-f', bad && 'is-bad', c)} role=${group ? 'group' : undefined} aria-label=${group ? label : undefined}>${label && (group ? html`<span class="a-f__l">${label}${req && html`<i> *</i>`}</span>` : html`<label class="a-f__l" for=${id}>${label}${req && html`<i> *</i>`}</label>`)}${children}
    ${bad ? html`<em class="a-f__e" id=${id + '-h'}>${bad}</em>` : hint ? html`<small class="a-f__s" id=${id + '-h'}>${hint}</small>` : null}</div>`;
}
/** Поле, которое растёт вместе с текстом. */
export function Area(p) {
  const el = useRef(null);
  useLayoutEffect(() => { const e = el.current; e.style.height = 'auto'; e.style.height = e.scrollHeight + 2 + 'px'; }, [p.value]);
  return html`<textarea ref=${el} rows=${p.rows || 3} ...${p}></textarea>`;
}
export function Field({ f, k, label, hint, req, area, num, suffix, phone, class: c, onInput, ...a }) {
  const v = f.get(k), id = uid(k);
  const clean = (x) => (num ? x.replace(/\D/g, '').slice(0, 9) : phone ? maskPhone(x) : x);
  const p = { id, name: k, value: v ?? '', 'aria-invalid': !!f.bad[k], 'aria-describedby': f.bad[k] || hint ? id + '-h' : undefined, inputmode: num ? 'numeric' : phone ? 'tel' : undefined, autocomplete: 'off', ...(phone ? { type: 'tel', placeholder: '+7 (___) ___-__-__' } : {}),
    ...a, onInput: (e) => { const x = clean(e.target.value); if (x !== e.target.value) e.target.value = x; f.set(k, num && x !== '' ? Number(x) : x); if (onInput) onInput(x); } };
  return html`<${Wrap} f=${f} k=${k} label=${label} hint=${hint} req=${req} class=${cx(num && 'a-f--num', c)}>${area ? html`<${Area} ...${p} />` : suffix ? html`<span class="a-suf"><input ...${p} /><span>${suffix}</span></span>` : html`<input ...${p} />`}<//>`;
}
export function Select({ f, k, label, options, hint, req, class: c }) {
  return html`<${Wrap} f=${f} k=${k} label=${label} hint=${hint} req=${req} class=${c}><select id=${uid(k)} name=${k} value=${String(f.get(k) ?? '')} onChange=${(e) => { const o = options.find((x) => String(x.id) === e.target.value); f.set(k, o ? o.id : ''); }}>${options.map((o) => html`<option value=${String(o.id)} selected=${String(o.id) === String(f.get(k) ?? '')}>${o.title}</option>`)}</select><//>`;
}
/** Плитки: одна из многих (one) или несколько (many). */
export function Choice({ f, k, label, options, hint, req, many, class: c }) {
  const v = f.get(k), on = (o) => (many ? (v || []).includes(o.id) : v === o.id);
  const pick = (o) => f.set(k, many ? (x) => ((x || []).includes(o.id) ? x.filter((y) => y !== o.id) : [...(x || []), o.id]) : o.id);
  return html`<${Wrap} f=${f} k=${k} label=${label} hint=${hint} req=${req} class=${c} group><div class="a-chips">${options.map((o) => html`<label class=${cx('a-chip', on(o) && 'is-on')}><input type=${many ? 'checkbox' : 'radio'} name=${k} checked=${on(o)} onChange=${() => pick(o)} />${o.title}${o.sub && html`<small>${o.sub}</small>`}</label>`)}</div><//>`;
}
export const Check = ({ f, k, children, hint }) => html`<div class=${cx('a-f a-check', f.bad[k] && 'is-bad')}><label><input type="checkbox" name=${k} checked=${!!f.get(k)} onChange=${(e) => f.set(k, e.target.checked)} /><span>${children}</span></label>${f.bad[k] ? html`<em class="a-f__e">${f.bad[k]}</em>` : hint ? html`<small class="a-f__s">${hint}</small>` : null}</div>`;
/** Выключатель «на сайте / скрыто»: срабатывает сразу. */
export const Switch = ({ on, onChange, label, busy, text }) => html`<button type="button" role="switch" aria-checked=${!!on} aria-label=${label} disabled=${busy} class=${cx('a-sw', on && 'is-on')} onClick=${() => onChange(!on)}><i></i>${text && html`<span>${text}</span>`}</button>`;
/** Количество: − 3 + */
export const Stepper = ({ value, onChange, min = 0, max = 9999, label }) => html`<span class="a-step" role="group" aria-label=${label}><button type="button" aria-label="Меньше" disabled=${value <= min} onClick=${() => onChange(value - 1)}>−</button>
  <input inputmode="numeric" aria-label=${label} value=${value} onChange=${(e) => { const n = Math.max(min, Math.min(max, parseInt(e.target.value, 10) || 0)); e.target.value = n; onChange(n); }} /><button type="button" aria-label="Больше" disabled=${value >= max} onClick=${() => onChange(value + 1)}>+</button></span>`;
export const maskPhone = phoneMask;
/** Время «с … до …» двумя списками: одинаково на телефоне и компьютере и всегда 24 часа. */
export function Times({ value, onChange, step = 30, from = 360, to = 1440, label }) {
  const opts = (v) => { const a = []; for (let t = from; t <= to; t += step) a.push(t); if (v != null && !a.includes(v)) a.push(v); return a.sort((x, y) => x - y); };
  const sel = (i, name) => html`<select aria-label=${(label ? label + ': ' : '') + name} value=${String(value[i])} onChange=${(e) => { const n = [...value]; n[i] = Number(e.target.value); onChange(n); }}>${opts(value[i]).map((t) => html`<option value=${String(t)} selected=${t === value[i]}>${E.hhmm(t)}</option>`)}</select>`;
  return html`<span class="a-times">${sel(0, 'начало')}<span>–</span>${sel(1, 'конец')}</span>`;
}
/** Свёрнутый блок: редкое и английское. */
export const Fold = ({ title, hint, open, children }) => html`<details class="a-fold" open=${open}><summary>${title}${hint && html`<small>${hint}</small>`}<${Icon} name="down" size=${18} /></summary><div class="a-fold__b">${children}</div></details>`;

/** Полоса сохранения внизу формы. */
export function Save({ f, onSave, text = 'Сохранить и показать на сайте', extra }) {
  return html`<div class=${cx('a-save', f.dirty && 'is-dirty')}><${Btn} kind="main" busy=${f.busy} onClick=${onSave}>${f.busy ? 'Сохраняем…' : text}<//>${extra}${f.dirty && !f.busy ? html`<span class="a-save__n">Изменения ещё не сохранены</span>` : null}</div>`;
}

/* ---------- порядок в списках ---------- */
/** Порядок: за ручку мышью или кнопками ↑ ↓. onSort получает новый список. */
export function useSort(list, onSort) {
  const drag = useRef(-1), [over, setOver] = useState(-1);
  const move = (a, b) => { if (b < 0 || b >= list.length || a === b) return; const x = [...list]; x.splice(b, 0, x.splice(a, 1)[0]); onSort(x); };
  return {
    row: (i) => ({ 'data-over': over === i ? '1' : undefined, onDragOver: (e) => { if (drag.current < 0) return; e.preventDefault(); if (over !== i) setOver(i); }, onDrop: (e) => { if (drag.current < 0) return; e.preventDefault(); const a = drag.current; drag.current = -1; setOver(-1); move(a, i); } }),
    handle: (i, name) => html`<span class="a-sort"><span class="a-sort__g" draggable="true" title="Перетащить" onDragStart=${(e) => { drag.current = i; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i)); const r = e.target.closest('[data-row]'); if (r) e.dataTransfer.setDragImage(r, 20, 20); }} onDragEnd=${() => { drag.current = -1; setOver(-1); }}><${Icon} name="grip" size=${18} /></span>
      <button type="button" aria-label=${`Выше: ${name}`} disabled=${i === 0} onClick=${() => move(i, i - 1)}><${Icon} name="up" size=${16} /></button><button type="button" aria-label=${`Ниже: ${name}`} disabled=${i === list.length - 1} onClick=${() => move(i, i + 1)}><${Icon} name="down" size=${16} /></button></span>`,
  };
}

/* ---------- фото ---------- */
/** Уменьшить до 2400 точек и заново сжать: файл легче, а место съёмки из телефона на сайт не попадёт. */
async function shrink(file, max = 2400) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url;
    await img.decode().catch(() => { throw new ApiError(0, { message: 'Браузер не открыл этот файл. Сохраните фото как JPG или PNG.' }); });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.round(img.naturalWidth * k), hh = Math.round(img.naturalHeight * k);
    const c = document.createElement('canvas'); c.width = w; c.height = hh;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, hh);
    const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
    const blob = await new Promise((r) => c.toBlob(r, type, 0.9));
    return { blob, w, h: hh, name: file.name.replace(/\.[^.]+$/, '') + (blob.type === 'image/jpeg' ? '.jpg' : blob.type === 'image/webp' ? '.webp' : '.png') };
  } finally { URL.revokeObjectURL(url); }
}
export async function upload(file) {
  const s = await shrink(file);
  const d = new FormData(); d.append('file', s.blob, s.name);
  const r = await api('POST', '/admin/media', d);
  return { ...r.media, small: Math.max(s.w, s.h) < 900 };
}
export function FilePick({ onFiles, many, children, class: c, busy, label = many ? 'Выбрать фотографии' : 'Выбрать фото' }) {
  const [over, setOver] = useState(false);
  const take = (list) => { const x = [...list].filter((q) => /^image\//.test(q.type) || /\.(jpe?g|png|webp|heic)$/i.test(q.name)); if (x.length) onFiles(many ? x : x.slice(0, 1)); else if (list.length) say('Нужна фотография: JPG, PNG или WebP.', { bad: true }); };
  return html`<label class=${cx('a-drop', over && 'is-over', busy && 'is-busy', c)} onDragOver=${(e) => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); setOver(true); } }} onDragLeave=${() => setOver(false)} onDrop=${(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}>
    <input type="file" aria-label=${label} accept="image/jpeg,image/png,image/webp" multiple=${many} disabled=${busy} onChange=${(e) => { take(e.target.files); e.target.value = ''; }} />${children}</label>`;
}
/** Одно фото: нажать или перетащить. value — { id, thumb } или null; fixed — можно только заменить. */
export function Photo({ value, onChange, label = 'Фото', hint, tall, square, req, fixed }) {
  const [busy, setBusy] = useState(false);
  const take = async ([file]) => {
    setBusy(true);
    const m = await tryDo(() => upload(file));
    setBusy(false);
    if (m) { onChange(m); if (m.small) say('Фото маленькое: на большом экране будет мутным. Лучше взять от 1200 точек.', { bad: true }); }
  };
  return html`<div class=${cx('a-photo', tall && 'a-photo--tall', square && 'a-photo--sq')}>${label && html`<span class="a-f__l">${label}${req && html`<i> *</i>`}</span>`}<${FilePick} onFiles=${take} busy=${busy} class="a-photo__d">${value && value.thumb ? html`<img src=${value.thumb} alt="" />` : html`<span class="a-photo__e"><${Icon} name="image" size=${30} />Нажмите и выберите фото</span>`}
    ${busy && html`<span class="a-photo__b">Загружаем…</span>`}<//><div class="a-photo__a">${value && value.thumb && html`<span>Нажмите на фото, чтобы заменить.</span>${!fixed && html`<button type="button" class="a-link" onClick=${() => onChange(null)}>Убрать</button>`}`}</div>${hint && html`<small class="a-f__s">${hint}</small>`}</div>`;
}

/* ---------- «Так увидят клиенты» ---------- */
let mus = null;
/** Кусок сайта теми же шаблонами и стилями, что и на сайте. tpl — имя шаблона или сам шаблон строкой. Рисуется в рамке, чтобы стили админки не мешали. */
export function Preview({ tpl, ctx, label = 'Так увидят клиенты', width = 390, note }) {
  const el = useRef(null), [size, setSize] = useState({ h: 260, k: 1 });
  const S = CFG.site;
  const draw = async () => {
    mus = mus || await import('../engine/mustache.js');
    const fr = el.current; if (!fr) return;
    const d = fr.contentDocument; if (!d || !d.body || !d.body.dataset.ready) return;
    const parts = Object.fromEntries(Object.entries(S.tpl).filter(([k]) => k[0] === '_').map(([k, v]) => [k.slice(1), v]));
    d.body.innerHTML = '<div id="w" style="display:flow-root">' + mus.render(S.tpl[tpl] || tpl, { t: S.t, x: {}, url: {}, r: {}, ...ctx }, parts) + '</div>';
    d.querySelectorAll('a').forEach((a) => { a.removeAttribute('href'); });
    d.querySelectorAll('[hidden]').forEach((x) => x.remove());
    measure();
  };
  const measure = () => { const fr = el.current; if (!fr || !fr.contentDocument || !fr.contentDocument.body) return; const k = Math.min(1, fr.parentElement.clientWidth / width); setSize((s) => { const w = fr.contentDocument.getElementById('w'), n = { h: Math.max(80, Math.ceil(w ? w.getBoundingClientRect().height : 0)), k }; return n.h === s.h && n.k === s.k ? s : n; }); };
  useEffect(() => {
    const fr = el.current;
    const ready = () => { const d = fr.contentDocument; d.body.dataset.ready = '1'; draw(); if (d.fonts) d.fonts.ready.then(measure); setTimeout(measure, 600); };
    fr.addEventListener('load', ready);
    fr.srcdoc = `<!doctype html><html lang="ru"><head><meta charset="utf-8">${S.css.map((c) => `<link rel="stylesheet" href="${c}">`).join('')}<style>${S.palette}body{margin:0;overflow:hidden}.sh-sec{padding:0!important}.sh-wrap{padding:20px!important}.pl__nav,.pl__cat .sh-side{display:none!important}</style></head><body class="sh-site"></body></html>`;
    const o = new ResizeObserver(measure); o.observe(fr.parentElement);
    return () => { fr.removeEventListener('load', ready); o.disconnect(); };
  }, []);
  useEffect(() => { const t = setTimeout(draw, 60); return () => clearTimeout(t); }, [JSON.stringify(ctx), tpl]);
  return html`<div class="a-prev"><p class="a-prev__l"><${Icon} name="eye" size=${18} />${label}</p><div class="a-prev__w" style=${{ height: Math.round(size.h * size.k) + 'px' }}><iframe ref=${el} title=${label} tabindex="-1" style=${{ width: width + 'px', height: size.h + 'px', transform: size.k < 1 ? `scale(${size.k})` : undefined }}></iframe></div>${note && html`<p class="a-sub">${note}</p>`}</div>`;
}
/** Пробелы, которые нельзя разрывать, ставятся на сервере; в превью хватает точек и абзацев. */
export const para = (s) => String(s || '').trim().split(/\n{2,}/).filter(Boolean).map((p) => '<p>' + p.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/\*([^*\n]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>') + '</p>').join('');
