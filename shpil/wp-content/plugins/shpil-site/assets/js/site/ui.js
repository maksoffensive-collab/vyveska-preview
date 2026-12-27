// Общее для экранов сайта: Preact, подписи RU/EN, деньги и телефон, поля форм, выбор дня и времени, то, что помнит браузер.
import { h, render } from '../lib/preact.module.js';
import { useState, useEffect, useRef, useMemo } from '../lib/hooks.module.js';
import htm from '../lib/htm.module.js';
import { get, post, lang, ApiError } from './api.js';
import { cart, mine, promo, goal, token } from './store.js';
import { phoneMask } from '../lib/phone.js';
export { h, render, useState, useEffect, useRef, useMemo, get, post, lang, ApiError, cart, mine, promo, goal, token };

export const html = htm.bind(h);
export const EN = () => lang() === 'en';
export const T = (ru, en) => (EN() ? en : ru);
/** Адреса и контакты, которые страница передала в window.SHPIL (inc/frontend.php). */
export const cfg = (k, def = '') => (window.SHPIL && window.SHPIL[k]) || def;

/** Правило из настроек словами: rule('ready') → «за час». Те же слова стоят в письмах (inc/engine: rule_words). */
export const rule = (k) => (cfg('rules', {}) || {})[k] || '';

/* ---------- числа, даты, телефон ---------- */
const NB = '\u00a0';
export const rub = (n) => (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '₽';
export const dur = (m) => {
  const hh = Math.floor(m / 60), mm = m % 60;
  return [hh && hh + NB + T('ч', 'h'), mm && mm + NB + T('мин', 'min')].filter(Boolean).join(' ');
};
export const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many);
const DOW = () => (EN() ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс']);
const MON = () => (EN() ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']);
export const dayInfo = (iso) => {
  const d = new Date(iso + 'T12:00:00Z'), w = (d.getUTCDay() + 6) % 7;
  return { dow: DOW()[w], day: d.getUTCDate(), mon: MON()[d.getUTCMonth()], weekend: w > 4 };
};
export const dayText = (iso) => { const x = dayInfo(iso); return `${x.dow}${EN() ? ',' : ''} ${x.day}${NB}${x.mon}`; };
/** Маска телефона: «+7 (921) 123-45-67». Принимает 8…, 9…, +7… */
export const maskPhone = phoneMask;

/* ---------- проверки полей: те же слова, что отвечает сервер ---------- */
export const check = {
  name: (v) => (String(v).trim() ? '' : T('Напишите, как к вам обращаться.', 'Enter your name.')),
  phone: (v) => (/^7[3-9]\d{9}$/.test(String(v).replace(/\D/g, '').replace(/^8/, '7')) ? '' : T('Нужен номер: +7 и 10 цифр.', 'Enter a Russian mobile number: +7 and 10 digits.')),
  email: (v) => (!v || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? '' : T('Проверьте почту: похоже на опечатку.', 'Check the email address.')),
  consent: (v) => (v ? '' : T('Без согласия на обработку данных продолжить не можем.', 'We need your consent to continue.')),
};
/** { имя поля: текст ошибки } только для тех полей, где ошибка есть. */
export const errors = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v));

/** Состояние формы: значения, ошибки у полей, отправка с разбором ответа сервера. */
export function useForm(init) {
  const [form, setForm] = useState(init);
  const [fields, setFields] = useState({});
  const [err, setErr] = useState('');
  const [sending, setSending] = useState(false);
  const opened = useRef(Date.now());                                 // защита от роботов: форму не заполняют быстрее трёх секунд
  const put = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setFields((x) => (x[k] ? { ...x, [k]: '' } : x)); };
  const set = (k) => (e) => put(k, e.target.type === 'checkbox' ? e.target.checked : /phone/.test(k) ? maskPhone(e.target.value) : e.target.value);
  /** Проверить, отправить. bad — ошибки из check. Возвращает ответ или null; другие ошибки сервера отдаёт в onError. */
  const send = async (path, body, bad, onError) => {
    setErr(''); setFields(bad);
    if (Object.keys(bad).length) { focusError(); return null; }
    setSending(true);
    try { return await post(path, { ...body, ts: opened.current, website: '' }); } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      if (Object.keys(e.fields).length) { setFields(e.fields); focusError(); }
      if (!onError || onError(e) !== true) setErr(e.message);
      return null;
    } finally { setSending(false); }
  };
  return { form, put, set, fields, setFields, err, setErr, sending, send };
}
const focusError = () => requestAnimationFrame(() => { const el = document.querySelector('.sh-f.is-err input, .sh-f.is-err textarea, .sh-check.is-err input'); if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } });

/* ---------- элементы ---------- */
const PATHS = { x: 'M5 5l14 14M19 5 5 19', back: 'M20 12H4m7-7-7 7 7 7', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5' };
/** Тонкие значки одной толщины (1,5 px). */
export const Icon = ({ name, size = 22 }) => html`<svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${PATHS[name]} /></svg>`;
export const Err = ({ f, k }) => (f.fields[k] ? html`<em class="sh-err" id=${'sh-e-' + k}>${f.fields[k]}</em>` : null);
export function Field({ f, k, label, area, hint, ...attrs }) {
  const bad = f.fields[k];
  const p = { name: k, value: f.form[k], onInput: f.set(k), 'aria-invalid': !!bad, 'aria-describedby': bad ? 'sh-e-' + k : undefined, ...attrs };
  return html`<label class=${'sh-f' + (bad ? ' is-err' : '')}><span>${label}</span>${area ? html`<textarea ...${p}></textarea>` : html`<input ...${p} />`}
    ${hint && !bad ? html`<small>${hint}</small>` : null}<${Err} f=${f} k=${k} /></label>`;
}
export const PhoneField = (p) => html`<${Field} label=${T('Телефон*', 'Phone*')} k="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" ...${p} />`;
export const Consent = ({ f, offer = true }) => html`<div><label class=${'sh-check' + (f.fields.consent ? ' is-err' : '')}>
    <input type="checkbox" name="consent" checked=${f.form.consent} onChange=${f.set('consent')} aria-describedby=${f.fields.consent ? 'sh-e-consent' : undefined} />
    <span>${T('Даю', 'I give my')} <a href=${cfg('consentUrl', '/soglasie/')} target="_blank" rel="noopener">${T('согласие', 'consent')}</a> ${T('на обработку персональных данных', 'to the processing of my personal data')}</span></label><${Err} f=${f} k="consent" />
    ${offer && html`<p class="sh-muted sh-offer">${T('Отправляя форму, вы принимаете условия', 'By submitting the form you accept the')} <a href=${cfg('offerUrl', '/oferta/')} target="_blank" rel="noopener">${T('оферты', 'terms of service')}</a>.</p>`}</div>`;
/** Ответ сайта на месте формы или календаря. Они исчезли, страница стала короче, и человек оказался бы в подвале: показываем строку сами. Новый ответ — новый key. */
export const Said = ({ bad, children }) => {
  const p = useRef(null);
  useEffect(() => { const e = p.current, r = e.getBoundingClientRect(); e.focus({ preventScroll: true }); if (r.top < 120 || r.bottom > innerHeight - 90) e.scrollIntoView({ block: 'center' }); }, []);
  return html`<p class=${bad ? 'sh-errbox' : 'sh-note'} role=${bad ? 'alert' : 'status'} tabindex="-1" ref=${p}>${children}</p>`;
};
/** Плитки выбора: одна из многих. */
export const Chips = ({ name, legend, value, options, onPick }) => html`<fieldset class="sh-chips">${legend && html`<legend>${legend}</legend>`}
  ${options.map((o) => html`<label class=${'sh-chip' + (value === o.id ? ' is-on' : '')}><input type="radio" name=${name} checked=${value === o.id} onChange=${() => onPick(o.id)} />${o.title}</label>`)}</fieldset>`;
/** Количество: − 2 + */
export const Qty = ({ value, max = 20, onChange, label }) => html`<span class="sh-qty" role="group" aria-label=${label}>
  <button type="button" onClick=${() => onChange(value - 1)} disabled=${value < 1} aria-label=${T('Меньше', 'Less')}>−</button><b aria-live="polite">${value}</b>
  <button type="button" onClick=${() => onChange(value + 1)} disabled=${value >= max} aria-label=${T('Больше', 'More')}>+</button></span>`;

/** Товары, отложенные к визиту: строки в карточке записи. */
export const VisitGoods = ({ b }) => (b.goods && b.goods.length ? html`<p>${T('Товары к визиту', 'Products for the visit')}: ${b.goods.map((g, i) => html`${i ? ', ' : ''}${g.title}${g.qty > 1 ? `\u00a0×\u00a0${g.qty}` : ''}`)} <span class="sh-muted">· ${b.goods_text}</span></p>` : null);

/** Полоса дней и плитки времени. days() и slots(date) — запросы; value — { date, start, … }, onPick(value или null). */
export function DayTime({ days, slots, value, onPick }) {
  const [list, setList] = useState(null);
  const [date, setDate] = useState(value ? value.date : null);
  const [free, setFree] = useState(null);
  const [err, setErr] = useState('');
  const strip = useRef(null);
  useEffect(() => {
    days().then((r) => {
      setList(r.days);
      if (!r.days.some((d) => d.date === date && d.available)) setDate((r.days.find((d) => d.available) || {}).date || null);
    }, (e) => setErr(e.message));
  }, []);
  useEffect(() => {
    if (!date) return undefined;
    let live = true;                                                 // дни можно нажимать быстрее, чем отвечает сервер: берём ответ только на последний
    setFree(null);
    slots(date).then((r) => {
      if (!live) return;
      setFree(r.slots);
      if (value && !(value.date === date && r.slots.some((s) => s.start === value.start))) onPick(null);
    }, (e) => live && setErr(e.message));
    return () => { live = false; };
  }, [date]);
  useEffect(() => {                                                    // выбранный день — у левого края полосы
    const box = strip.current, el = box && box.querySelector('.is-on');
    if (el) box.scrollLeft += el.getBoundingClientRect().left - box.getBoundingClientRect().left - 16;
  }, [list]);
  const parts = [[T('Утро', 'Morning'), 0, 720], [T('День', 'Afternoon'), 720, 1020], [T('Вечер', 'Evening'), 1020, 1440]];
  return html`<div>
    ${err && html`<p class="sh-errbox" role="alert">${err}</p>`}
    <div class="sh-days" ref=${strip} role="group" aria-label=${T('Дата', 'Date')}>
      ${list ? list.map((d) => { const x = dayInfo(d.date), on = d.date === date; return html`<button type="button" aria-pressed=${on} disabled=${!d.available} aria-label=${dayText(d.date)}
        class=${'sh-day' + (on ? ' is-on' : '') + (x.weekend ? ' is-we' : '')} onClick=${() => setDate(d.date)}><small>${x.dow}</small> <b>${x.day}</b></button>`; }) : html`<p class="sh-muted">…</p>`}
    </div>
    ${list && !date && html`<p class="sh-note">${T(`В ближайшие ${rule('horizon')} окон нет. Позвоните, что-нибудь придумаем.`, `No free time in the next ${rule('horizon')}. Call us and we will work something out.`)}</p>`}
    ${date && !free && !err && html`<p class="sh-muted">${T('Ищем свободное время…', 'Looking for free time…')}</p>`}
    ${free && parts.map(([title, a, b]) => {
      const part = free.filter((s) => s.min >= a && s.min < b);
      return part.length ? html`<section class="sh-group"><h3>${title}</h3><div class="sh-slots">
        ${part.map((s) => { const on = !!value && value.date === date && value.start === s.start; return html`<button type="button" aria-pressed=${on} class=${'sh-slot' + (on ? ' is-on' : '')} onClick=${() => onPick({ ...s, date })}>${s.start}</button>`; })}</div></section>` : null;
    })}</div>`;
}
