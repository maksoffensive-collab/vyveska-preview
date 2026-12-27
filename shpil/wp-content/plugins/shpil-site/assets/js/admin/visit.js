// Запись на визит: состояния, отметки, выбор времени, карточка, перенос, закрытие. Для владельца base = '/admin', для мастера '/me'.
import { html, useState, useEffect, useRef, E, cx, count, api, qs, say, tryDo, useLoad, useStore, store, dayWord, dow, dayNum, nowMin, Btn, Icon, Tag, Face, Phone, Note, Load, Side, Fold, Field, Check, Wrap, useForm } from './lib.js';

/** Состояние: [ вид, коротко ]. Цвет в журнале показывает состояние, а не мастера. */
export const STATE = {
  confirmed: ['', 'Записан'], pending_confirm: ['wait', 'Ждёт звонка'], pending_payment: ['wait', 'Ждёт предоплату'],
  completed: ['ok', 'Пришёл'], no_show: ['bad', 'Не пришёл'], cancelled_client: ['off', 'Отменил клиент'], cancelled_shop: ['off', 'Отменили мы'],
};
export const isOpen = (b) => ['confirmed', 'pending_confirm', 'pending_payment'].includes(b.status);
export const isGone = (b) => b.status.startsWith('cancelled');
/** Визит прошёл, а отметки нет. */
export const isLate = (b) => ['confirmed', 'pending_confirm'].includes(b.status) && (b.date < store.today || (b.date === store.today && b.end_min <= nowMin()));
export const State = ({ b }) => (isLate(b) ? html`<${Tag} kind="wait">Отметьте визит<//>` : html`<${Tag} kind=${STATE[b.status][0]}>${STATE[b.status][1]}<//>`);
export const who = (b) => (b.client && !b.client.gone && b.client.name) || (b.client && b.client.gone ? 'Данные удалены' : b.client && b.client.phone) || 'Клиент';
export const isNew = (b) => !!b.client && !b.client.gone && !b.client.visits && !b.client.no_shows;

const DONE = { completed: 'Отметили: клиент пришёл.', no_show: 'Отметили: клиент не пришёл.', cancelled_shop: 'Запись отменена.', cancelled_client: 'Запись отменена.' };
/** Поставить отметку. «Пришёл» и «не пришёл» можно сразу отменить. after получает свежую запись. */
export async function mark(b, status, after, base = '/admin') {
  const r = await tryDo(() => api('PATCH', `${base}/bookings/${b.id}`, { status }));
  if (!r) return null;
  const n = r.booking, mail = n.client && n.client.email;
  const text = DONE[status] || (b.status === 'pending_confirm' ? 'Запись подтверждена.' : 'Запись снова в журнале.');
  say(text + (mail && (isGone(n) || b.status === 'pending_confirm') ? ' Клиенту ушло письмо.' : ''), DONE[status] ? { undo: () => mark(n, 'confirmed', after, base) } : {});
  if (r.note) say(r.note, { bad: true });
  if (after) after(n);
  return n;
}
/** Если к визиту есть сертификат или неотданные товары, «Пришёл» открывает расчёт, а не закрывает молча. */
export const needsClose = (b) => !!b.cert_code || (b.goods || []).length > 0;

/* ---------- выбор дня и времени ---------- */
/** value — { date, start, master_id } или null. first — с какого дня начать. */
export function SlotPicker({ services, master = 'any', exclude, value, onPick, first, base = '/admin' }) {
  const st = useStore();
  const mine = base === '/me';
  const free = useLoad(services.length ? (mine ? '/me/slots' + qs({ exclude }) : '/admin/free' + qs({ services: services.join(','), master, exclude })) : null);
  const [date, setDate] = useState((value && value.date) || first || '');
  const list = free.data ? free.data.days : null;
  useEffect(() => { if (list && !date) setDate((list.find((d) => d.available) || {}).date || st.today); }, [list]);
  const slots = useLoad(services.length && date ? `${base}/slots` + qs(mine ? { exclude, date } : { services: services.join(','), master, exclude, date }) : null);
  const all = slots.data && !slots.busy ? slots.data.slots : null;
  useEffect(() => {                                                        // выбранное время после смены услуг или мастера: есть — обновить цену, нет — снять
    if (!all || !value || value.date !== date) return;
    const s = all.find((x) => x.start === value.start);
    if (!s) onPick(null); else if (s.master_id !== value.master_id || s.price !== value.price) onPick({ ...s, date });
  }, [all]);
  const box = useRef(null), cal = useRef(null);
  useEffect(() => { const el = box.current && box.current.querySelector('.is-on'); if (el) box.current.scrollLeft += el.getBoundingClientRect().left - box.current.getBoundingClientRect().left - 60; }, [list, date]);
  if (!services.length) return html`<p class="a-sub">Сначала выберите услугу: от неё зависит, сколько нужно времени.</p>`;
  const far = date && list && !list.some((d) => d.date === date);
  const days = list ? (far ? [...list, { date, available: true, far: true }] : list) : null;
  const parts = [['Утро', 0, 720], ['День', 720, 1020], ['Вечер', 1020, 1441]];
  return html`<div class="a-pick">${days ? html`<div class="a-days" ref=${box} role="group" aria-label="День">${days.map((d) => html`<button type="button" key=${d.date} aria-pressed=${d.date === date} aria-label=${E.fmtDate(d.date) + (d.available ? '' : ', мест нет')} class=${cx('a-day', d.date === date && 'is-on', !d.available && 'is-off')} onClick=${() => setDate(d.date)}><small>${dow(d.date)}</small> <b>${dayNum(d.date)}</b></button>`)}
      <span class="a-day a-day--cal"><${Icon} name="cal" size=${20} /><small>дата</small><input ref=${cal} type="date" aria-label="Другая дата" min=${st.today} value=${date} onChange=${(e) => e.target.value && setDate(e.target.value)} onClick=${(e) => { try { e.target.showPicker(); } catch {} }} /></span></div>` : html`<${Load} err=${free.err} load=${free.load} rows=${1} />`}
    ${date && html`<p class="a-pick__d">${E.fmtDate(date)}${all ? '' : ': ищем время…'}</p>`}
    ${slots.err && html`<p class="a-f__e">${slots.err}</p>`}
    ${all && !all.length && html`<p class="a-sub">В этот день свободного времени нет. Выберите другой${master !== 'any' && !mine ? ' или другого мастера' : ''}.</p>`}
    ${all && parts.map(([t, a, b]) => { const s = all.filter((x) => x.min >= a && x.min < b); return s.length ? html`<div class="a-slots" role="group" aria-label=${t}><span>${t}</span><div>${s.map((x) => { const on = value && value.date === date && value.start === x.start; return html`<button type="button" key=${x.start} aria-pressed=${!!on} class=${cx('a-slot', on && 'is-on')} onClick=${() => onPick({ ...x, date })}>${x.start}${master === 'any' && x.master_name ? html`<small>${x.master_name}</small>` : null}</button>`; })}</div></div>` : null; })}</div>`;
}

/* ---------- карточка ---------- */
const rub = E.fmtRub;
/** Услуги плитками по разделам. value — список id. */
export function ServicePick({ value, onChange, level, max }) {
  const st = useStore();
  const all = st.services.filter((s) => s.status === 'publish' || value.includes(s.id));
  const cats = [...st.cats.services, { id: 0, title: 'Без раздела' }];
  const pick = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  const price = (s) => { const p = level ? [s.prices[level]] : Object.values(s.prices); const n = p.filter((x) => typeof x === 'number'); return n.length ? (new Set(n).size > 1 ? 'от ' : '') + rub(Math.min(...n)) : ''; };
  return html`<div class="a-spick">${cats.map((c) => { const list = all.filter((s) => (s.cat ? s.cat.id : 0) === c.id); return list.length ? html`<div role="group" aria-label=${c.title}><span class="a-spick__c">${c.title}</span><div class="a-chips">${list.map((s) => { const on = value.includes(s.id), no = !on && ((level && typeof s.prices[level] !== 'number') || (max && value.length >= max)); return html`<label class=${cx('a-chip', on && 'is-on', no && 'is-off')}><input type="checkbox" checked=${on} disabled=${no} onChange=${() => pick(s.id)} />${s.title}<small>${E.fmtDur(s.duration)}${price(s) ? ' · ' + price(s) : ''}</small></label>`; })}</div></div>` : null; })}</div>`;
}

function Move({ b, base, onDone, onBack }) {
  const st = useStore();
  const ids = b.services.map((s) => s.id);
  const [master, setMaster] = useState(b.master_id);
  const [slot, setSlot] = useState(null);
  const [busy, setBusy] = useState(false);
  const can = base === '/me' ? [] : st.masters.filter((m) => m.id === b.master_id || (m.status === 'publish' && ids.every((id) => m.services.includes(id) && typeof ((st.services.find((s) => s.id === id) || { prices: {} }).prices || {})[m.level] === 'number')));
  const save = async () => {
    setBusy(true);
    const r = await tryDo(() => api('PATCH', `${base}/bookings/${b.id}`, { date: slot.date, start: slot.start, ...(slot.master_id && slot.master_id !== b.master_id ? { master_id: slot.master_id } : {}) }));
    setBusy(false);
    if (!r) return;
    say(`Перенесли на ${E.fmtDate(slot.date)}, ${slot.start}.${r.booking.client && r.booking.client.email ? ' Клиенту ушло письмо.' : ''}`);
    if (r.note) say(r.note, { bad: true });
    onDone(r.booking);
  };
  return html`<div class="a-panel"><h3>Перенести</h3>${can.length > 1 && html`<div class="a-chips a-chips--in">${can.map((m) => html`<label class=${cx('a-chip', master === m.id && 'is-on')}><input type="radio" name="move-master" checked=${master === m.id} onChange=${() => { setMaster(m.id); setSlot(null); }} />${m.name}<small>${m.level_title}</small></label>`)}</div>`}
    <${SlotPicker} key=${master} services=${ids} master=${master} exclude=${b.id} value=${slot} onPick=${setSlot} first=${b.date < st.today ? '' : b.date} base=${base} />
    <div class="a-row"><${Btn} kind="main" busy=${busy} disabled=${!slot} onClick=${save}>${slot ? `Перенести на ${E.fmtDate(slot.date)}, ${slot.start}` : 'Выберите время'}<//><${Btn} onClick=${onBack}>Назад<//></div></div>`;
}
function ChangeServices({ b, onDone, onBack }) {
  const st = useStore();
  const [ids, setIds] = useState(b.services.map((s) => s.id));
  const [busy, setBusy] = useState(false);
  const level = (st.masters.find((m) => m.id === b.master_id) || {}).level;
  const save = async () => {
    setBusy(true);
    const r = await tryDo(() => api('PATCH', `/admin/bookings/${b.id}`, { services: ids }));
    setBusy(false);
    if (r) { say(`Услуги поменяли. Теперь ${r.booking.duration_text}, ${r.booking.price_text}.`); if (r.note) say(r.note, { bad: true }); onDone(r.booking); }
  };
  return html`<div class="a-panel"><h3>Услуги визита</h3><${ServicePick} value=${ids} onChange=${setIds} level=${level} max=${st.settings.booking.max_services} /><div class="a-row"><${Btn} kind="main" busy=${busy} disabled=${!ids.length} onClick=${save}>Сохранить<//><${Btn} onClick=${onBack}>Назад<//></div></div>`;
}
/** Закрыть визит: сумма, сертификат, товары. Внизу видно, сколько взять на кассе. */
function Close({ b, onDone, onBack }) {
  const open = (b.orders || []).filter((o) => ['new', 'ready'].includes(o.status));
  const cert = b.cert && b.cert.ok ? b.cert : null;
  const price0 = b.price_final ?? b.price;
  const f = useForm({ price: price0, cert_code: b.cert_code || '', cert_amount: cert ? Math.min(cert.balance, Math.max(0, price0 - (b.paid || 0))) : '', goods: open.length > 0 });
  const goods = f.v.goods ? open.reduce((a, o) => a + o.total, 0) : 0;
  const left = Math.max(0, (Number(f.v.price) || 0) - (Number(f.v.cert_amount) || 0) - (b.paid || 0)) + goods;
  const save = async () => { const r = await f.send((v) => api('POST', `/admin/bookings/${b.id}/close`, v)); if (r) { say('Визит закрыт.'); onDone(r.booking); } };
  return html`<div class="a-panel"><h3>Закрыть визит</h3><${Field} f=${f} k="price" num suffix="₽" label="Сумма за услуги" />
    ${cert || b.cert_code ? html`${cert ? html`<${Field} f=${f} k="cert_amount" num suffix="₽" label=${`Списать с сертификата ${b.cert_code}`} hint=${`На нём ${cert.balance_text}`} />` : html`<${Note} kind="bad" icon="warn">Сертификат ${b.cert_code} списать нельзя: ${b.cert ? 'он закончился, не оплачен или вышел срок' : 'такого кода нет'}.<//>`}` : html`<${Fold} title="Клиент платит сертификатом"><${Field} f=${f} k="cert_code" label="Код с сертификата" placeholder="ШПЛ-0000-0000" /><${Field} f=${f} k="cert_amount" num suffix="₽" label="Сколько списать" /><//>`}
    ${open.length > 0 && html`<${Check} f=${f} k="goods">Отдали товары к визиту: ${open.flatMap((o) => o.items).map((i) => i.title + (i.qty > 1 ? `\u00a0×\u00a0${i.qty}` : '')).join(', ')} на ${rub(open.reduce((a, o) => a + o.total, 0))}<//>`}
    <p class="a-total"><span>Взять с клиента</span><b>${rub(left)}</b></p>${b.paid ? html`<p class="a-sub">Предоплата ${b.paid_text} уже учтена.</p>` : null}
    <div class="a-row"><${Btn} kind="main" icon="check" busy=${f.busy} onClick=${save}>Клиент пришёл, закрыть<//><${Btn} onClick=${onBack}>Назад<//></div></div>`;
}
function Cancel({ b, base, onDone, onBack }) {
  const own = base !== '/me', mail = b.client && b.client.email;
  const go = async (st) => { const n = await mark(b, st, null, base); if (n) onDone(n); };
  return html`<div class="a-panel"><h3>Отменить запись</h3><p>${own && !mail ? 'Почты клиента нет, письмо не уйдёт: предупредите его по телефону.' : own ? 'Клиенту сразу уйдёт письмо об отмене.' : 'Если клиент оставил почту, ему сразу уйдёт письмо об отмене.'} Время освободится для других.</p>
    <div class="a-row"><${Btn} kind="bad" onClick=${() => go('cancelled_client')}>Клиент попросил<//><${Btn} kind="bad" onClick=${() => go('cancelled_shop')}>Отменяем мы<//><${Btn} onClick=${onBack}>Назад<//></div></div>`;
}
/** Заметка сотрудников: сохраняется, когда из поля вышли. */
function Comment({ b, base, onSaved }) {
  const [v, setV] = useState(b.comment || '');
  const [state, setState] = useState('');
  const save = async () => { if (v.trim() === (b.comment || '')) return; setState('Сохраняем…'); const r = await tryDo(() => api('PATCH', `${base}/bookings/${b.id}`, { comment: v })); setState(r ? 'Сохранили' : ''); if (r) onSaved(r.booking); };
  return html`<${Wrap} label="Заметка для своих" k="comment" hint=${state || 'Клиент её не увидит.'}><textarea id="a-comment" rows="2" maxlength="500" value=${v} onInput=${(e) => { setV(e.target.value); setState(''); }} onBlur=${save}></textarea><//>`;
}

export function BookingCard({ id, onClose, onChange, base = '/admin' }) {
  const own = base !== '/me';
  const d = useLoad(`${base}/bookings/${id}`);
  const [mode, setMode] = useState('');
  useEffect(() => setMode(''), [id]);
  const b = d.data && !d.busy ? d.data.booking : null;
  if (!b) return html`<${Side} title="Запись" onClose=${onClose}><${Load} err=${d.err} load=${d.load} /><//>`;
  const took = (n) => { d.set({ booking: n }); setMode(''); if (onChange) onChange(n); };
  const can = (a) => b.acts.includes(a), c = b.client;
  const came = () => (own && needsClose(b) ? setMode('close') : mark(b, 'completed', took, base));
  const main = can('confirm') && b.status === 'pending_confirm' ? html`<${Btn} kind="main" icon="check" onClick=${() => mark(b, 'confirmed', took, base)}>Подтвердить<//>` : can('completed') ? html`<${Btn} kind="main" icon="check" onClick=${came}>Пришёл<//>` : can('reopen') ? html`<${Btn} icon="undo" onClick=${() => mark(b, 'confirmed', took, base)}>${isGone(b) ? 'Вернуть запись' : 'Убрать отметку'}<//>` : null;
  return html`<${Side} title=${`Запись ${b.number}`} onClose=${onClose} head=${html`<h2>Запись ${b.number}</h2><${State} b=${b} />`}>
    <div class="a-when"><b>${b.start}–${b.end}</b><span>${dayWord(b.date)}${['сегодня', 'завтра', 'вчера'].includes(dayWord(b.date)) ? ', ' + E.fmtDate(b.date) : ''} · ${b.duration_text}</span></div>
    ${own && b.master && html`<div class="a-who"><${Face} m=${b.master} size=${44} /><div><b>${b.master.name}</b><small>${b.master.level_title}</small></div></div>`}
    ${b.status === 'pending_confirm' && html`<${Note} kind="wait" icon="phone">${c && c.no_shows ? `Раньше не приходил: ${count(c.no_shows, 'раз', 'раза', 'раз')}. ` : ''}Позвоните клиенту и подтвердите запись. Пока вы этого не сделали, время держится за ним.<//>`}
    ${b.status === 'pending_payment' && html`<${Note} kind="wait" icon="clock">Ждём предоплату ${b.prepay_text || ''}. Не придёт вовремя, запись снимется сама.<//>`}
    ${!mode && html`<div class="a-acts">${main}${can('no_show') && html`<${Btn} icon="x" onClick=${() => mark(b, 'no_show', took, base)}>Не пришёл<//>`}
      ${can('move') && html`<${Btn} icon="clock" onClick=${() => setMode('move')}>Перенести<//>`}${own && can('services') && html`<${Btn} icon="scissors" onClick=${() => setMode('services')}>Услуги<//>`}${own && can('completed') && b.status === 'confirmed' && !needsClose(b) && html`<${Btn} icon="gift" onClick=${() => setMode('close')}>С расчётом<//>`}${can('cancel') && html`<${Btn} icon="trash" onClick=${() => setMode('cancel')}>Отменить<//>`}</div>`}
    ${mode === 'move' && html`<${Move} b=${b} base=${base} onDone=${took} onBack=${() => setMode('')} />`}
    ${mode === 'services' && html`<${ChangeServices} b=${b} onDone=${took} onBack=${() => setMode('')} />`}
    ${mode === 'close' && html`<${Close} b=${b} onDone=${took} onBack=${() => setMode('')} />`}
    ${mode === 'cancel' && html`<${Cancel} b=${b} base=${base} onDone=${took} onBack=${() => setMode('')} />`}
    ${c && html`<section class="a-blk"><h3>Клиент</h3>${c.gone ? html`<p class="a-sub">Имя и телефон удалены по просьбе клиента или по сроку хранения.</p>` : html`<p class="a-blk__n">${own ? html`<a href=${'#/clients/' + c.id}>${c.name || 'Без имени'}</a>` : c.name || 'Без имени'}${c.visits ? html`<span>${count(c.visits, 'визит', 'визита', 'визитов')}</span>` : isNew(b) ? html`<${Tag} kind="new">Первый раз<//>` : null}${c.no_shows ? html`<${Tag} kind="bad">${count(c.no_shows, 'неявка', 'неявки', 'неявок')}<//>` : null}</p>
      <${Phone} c=${c} />${c.email && html`<a class="a-tel" href=${'mailto:' + c.email}><${Icon} name="mail" size=${18} />${c.email}</a>`}${c.note && html`<${Note} icon="pen">${c.note}<//>`}`}</section>`}
    <section class="a-blk"><h3>Что делаем</h3><ul class="a-lines">${b.services.map((s) => html`<li><span>${s.title}<small>${E.fmtDur(s.duration)}</small></span>${own && html`<b>${s.price_text}</b>`}</li>`)}
      ${own && b.discount_text && html`<li><span>Промокод ${b.promo_code}</span><b>${b.discount_text}</b></li>`}${own && html`<li class="a-lines__t"><span>${b.price_final != null && b.status === 'completed' ? 'Взяли за услуги' : 'Всего'}</span><b>${b.price_final != null && b.status === 'completed' ? rub(b.price_final) : b.price_text}</b></li>`}</ul>
      ${own && b.paid ? html`<p class="a-sub">Предоплата ${b.paid_text} получена.</p>` : null}${own && b.cert_code && html`<p class="a-sub">Сертификат <a href=${b.cert ? '#/certs/' + b.cert.id : undefined}>${b.cert_code}</a>${b.cert_used ? `: списали ${rub(b.cert_used)}` : b.cert ? `: на нём ${b.cert.balance_text}` : ''}</p>`}
      ${(b.drink_text || b.wish) && html`<p class="a-wish">${b.drink_text && html`<span><${Icon} name="cup" size=${18} />${b.drink_text}</span>`}${b.wish && html`<span><${Icon} name="msg" size=${18} />${b.wish}</span>`}</p>`}</section>
    ${(b.goods || []).length > 0 && html`<section class="a-blk"><h3>Товары к визиту</h3><ul class="a-lines">${b.goods.map((g) => html`<li><span>${g.title}${g.qty > 1 ? `\u00a0×\u00a0${g.qty}` : ''}</span>${own && html`<b>${g.sum_text}</b>`}</li>`)}</ul>${own && (b.orders || []).map((o) => html`<p class="a-sub"><a href=${'#/orders/' + o.id}>Заказ № ${o.id}</a>: ${o.status_text.toLowerCase()}</p>`)}</section>`}
    <${Comment} key=${b.id} b=${b} base=${base} onSaved=${took} />
    ${own && html`<${Fold} title="История"><ul class="a-hist">${[...b.history].reverse().map((h) => html`<li><small>${h.at} · ${h.who}</small>${h.text}</li>`)}</ul><p class="a-sub"><a href=${b.manage_url} target="_blank" rel="noopener">Страница записи, которую видит клиент</a></p><//>`}
  <//>`;
}
