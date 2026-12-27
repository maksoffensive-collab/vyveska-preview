// Журнал записей: день по мастерам (сетка времени), список, карточка записи, закрытое время.
import { html, useState, useEffect, useLayoutEffect, useRef, E, cx, count, api, get, qs, go, say, tryDo, useLoad, useAgain, useStamp, useStore, useTick, store, dayFull, dayWord, dow, dayNum, nowMin, Btn, Icon, Page, Load, Empty, Face, Modal, Times, Tabs, Tag } from './lib.js';
import { BookingCard, STATE, State, isGone, isLate, isNew, isOpen, who } from './visit.js';

const HOUR = 88, PX = HOUR / 60;                                         // высота часа: получасовая запись — две строки
const mem = { date: '', view: 'day', master: 0, f: 'soon' };             // где были, когда открыли карточку

/** Сколько часов показать: от открытия до закрытия плюс всё, что вышло за край. */
function hours(day) {
  const all = [...day.shop, ...day.masters.flatMap((m) => m.work), ...day.bookings.filter((b) => !isGone(b)).map((b) => [b.start_min, b.end_min]), ...day.blocks.map((b) => [b.start_min, b.end_min])];
  const a = all.length ? Math.min(...all.map((x) => x[0])) : 600, b = all.length ? Math.max(...all.map((x) => x[1])) : 1320;
  return [Math.floor(a / 60) * 60, Math.ceil(b / 60) * 60];
}

function Visit({ b, from }) {
  const h = (b.end_min - b.start_min) * PX, tight = h < 40;
  return html`<a href=${'#/bookings/' + b.id} class=${cx('a-v', 'a-v--' + (isLate(b) ? 'late' : STATE[b.status][0] || 'on'), tight && 'is-tight')} style=${{ top: (b.start_min - from) * PX + 1 + 'px', height: h - 3 + 'px' }} title=${`${b.start}–${b.end} ${who(b)}: ${b.what}`}>
    <span class="a-v__h"><time>${b.start}</time><b>${who(b)}</b>${b.status === 'completed' && html`<${Icon} name="check" size=${16} />`}</span>${!tight && html`<span class="a-v__w">${b.what}</span>`}
    ${h > 80 && html`<span class="a-v__m">${isNew(b) && html`<i>первый раз</i>`}${b.status !== 'confirmed' && b.status !== 'completed' && html`<i>${STATE[b.status][1].toLowerCase()}</i>`}${isLate(b) && html`<i>отметьте</i>`}${b.drink_text && html`<${Icon} name="cup" size=${16} />`}${(b.comment || b.wish) && html`<${Icon} name="msg" size=${16} />`}${(b.goods || []).length > 0 && html`<${Icon} name="bag" size=${16} />`}${b.cert_code && html`<${Icon} name="gift" size=${16} />`}</span>`}</a>`;
}

function Column({ m, day, from, to, onEmpty, onBlock }) {
  const [hov, setHov] = useState(null);
  const list = day.bookings.filter((b) => b.master_id === m.id && !isGone(b)), blocks = day.blocks.filter((x) => x.master_id === m.id);
  const off = E.subtract([[from, to]], m.work);
  const at = (e) => { const r = e.currentTarget.getBoundingClientRect(); return Math.max(from, Math.min(to - 15, from + Math.floor((e.clientY - r.top) / PX / 15) * 15)); };
  const inWork = (t) => m.work.some(([a, b]) => t >= a && t < b);
  return html`<div class=${cx('a-col', !m.work.length && 'is-off')} style=${{ height: (to - from) * PX + 'px' }} onMouseMove=${(e) => { const t = e.target === e.currentTarget || e.target.dataset.pass ? at(e) : null; if (t !== hov) setHov(t); }} onMouseLeave=${() => setHov(null)} onClick=${(e) => { if (e.target === e.currentTarget || e.target.dataset.pass) onEmpty(m, at(e)); }}>
    ${off.map(([a, b]) => html`<i class="a-col__off" data-pass="1" style=${{ top: (a - from) * PX + 'px', height: (b - a) * PX + 'px' }}></i>`)}
    ${!m.work.length && html`<p class="a-col__why" data-pass="1">${m.off}</p>`}
    ${blocks.map((x) => html`<button type="button" class="a-blkd" style=${{ top: (x.start_min - from) * PX + 1 + 'px', height: (x.end_min - x.start_min) * PX - 3 + 'px' }} onClick=${() => onBlock(m, x)}><b>${x.start}–${x.end}</b> ${x.note || 'закрыто'}</button>`)}
    ${hov !== null && inWork(hov) && html`<i class="a-col__ghost" data-pass="1" style=${{ top: (hov - from) * PX + 'px' }}>${E.hhmm(hov)}</i>`}
    ${list.map((b) => html`<${Visit} key=${b.id} b=${b} from=${from} />`)}</div>`;
}

/** Нажали на пустое место: записать клиента или закрыть время. */
function EmptyBox({ m, date, at, day, onClose, onSaved }) {
  const [close, setClose] = useState(false);
  const next = Math.min(...day.bookings.filter((b) => b.master_id === m.id && !isGone(b) && b.start_min > at).map((b) => b.start_min), ...day.masters.filter((x) => x.id === m.id).flatMap((x) => x.work).filter((w) => w[0] <= at && w[1] > at).map((w) => w[1]), at + 60);
  const [t, setT] = useState([at, Math.max(at + 15, next)]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async () => { setBusy(true); const r = await tryDo(() => api('POST', '/admin/blocks', { master_id: m.id, date, start: E.hhmm(t[0]), end: E.hhmm(t[1]), note })); setBusy(false); if (r) { say(`Закрыли ${E.hhmm(t[0])}–${E.hhmm(t[1])}: на это время не запишутся.`, { undo: async () => { await tryDo(() => api('DELETE', '/admin/blocks/' + r.id)); onSaved(); } }); onSaved(); onClose(); } };
  return html`<${Modal} title=${`${m.name}, ${E.hhmm(at)}`} onClose=${onClose}>${!close ? html`<div class="a-two"><${Btn} kind="main" icon="plus" href=${`#/new?master=${m.id}&date=${date}&start=${E.hhmm(at)}`}>Записать клиента<//><${Btn} icon="lock" onClick=${() => setClose(true)}>Закрыть время<//></div><p class="a-sub">${E.fmtDate(date)}. Закрытое время клиенты на сайте не увидят.</p>`
    : html`<div class="a-f"><span class="a-f__l">Не записывать</span><${Times} value=${t} onChange=${setT} step=${15} label="Закрыть время" /></div><div class="a-f"><label class="a-f__l" for="a-bnote">Почему, для своих</label><input id="a-bnote" value=${note} maxlength="200" placeholder="Например: стоматолог" onInput=${(e) => setNote(e.target.value)} /></div><div class="a-row"><${Btn} kind="main" busy=${busy} onClick=${save}>Закрыть время<//><${Btn} onClick=${() => setClose(false)}>Назад<//></div>`}<//>`;
}
function BlockBox({ m, x, onClose, onSaved }) {
  const open = async () => { if (await tryDo(() => api('DELETE', '/admin/blocks/' + x.id))) { say('Время снова открыто для записи.'); onSaved(); onClose(); } };
  return html`<${Modal} title=${`${m.name}: закрыто ${x.start}–${x.end}`} onClose=${onClose}>${x.note && html`<p>${x.note}</p>`}<p class="a-sub">На это время клиенты записаться не могут.</p><div class="a-row"><${Btn} kind="main" onClick=${open}>Открыть время<//><${Btn} onClick=${onClose}>Оставить<//></div><//>`;
}

/* ---------- день ---------- */
function Grid({ day, reload }) {
  const [from, to] = hours(day);
  const today = day.date === store.today;
  const [one, setOne] = useState(() => { const m = day.masters.find((x) => x.id === mem.master) || day.masters.find((x) => x.work.length) || day.masters[0]; return m ? m.id : 0; });
  const [box, setBox] = useState(null);
  const wrap = useRef(null);
  useTick(30000);
  useLayoutEffect(() => {                                                // сразу к «сейчас» или к первой записи
    const w = wrap.current; if (!w) return;
    const first = Math.min(...day.bookings.filter((b) => !isGone(b)).map((b) => b.start_min), to);
    const t = today ? nowMin() - 60 : first < to ? first - 30 : from;
    w.scrollTop = Math.max(0, (t - from) * PX);
  }, [day.date]);
  const now = nowMin(), marks = []; for (let t = from; t <= to; t += 60) marks.push(t);
  const n = (m) => day.bookings.filter((b) => b.master_id === m.id && !isGone(b)).length;
  return html`<div class="a-day-w"><div class="a-mtabs" role="tablist" aria-label="Мастер">${day.masters.map((m) => html`<button type="button" role="tab" aria-selected=${one === m.id} class=${cx(one === m.id && 'is-on', !m.work.length && 'is-off')} onClick=${() => { setOne(m.id); mem.master = m.id; }}><${Face} m=${m} size=${40} /><span>${m.name}<small>${n(m) ? count(n(m), 'запись', 'записи', 'записей') : m.work.length ? 'свободен' : m.off}</small></span></button>`)}</div>
    <div class="a-grid" ref=${wrap} style=${{ '--n': day.masters.length }}><div class="a-grid__h"><span></span>${day.masters.map((m) => html`<div class=${cx(m.id === one && 'is-one')} key=${m.id}><${Face} m=${m} size=${40} /><span><b>${m.name}</b><small>${m.work.length ? E.hhmm(m.work[0][0]) + '–' + E.hhmm(m.work[m.work.length - 1][1]) : m.off}</small></span></div>`)}</div>
      <div class="a-grid__b"><div class="a-grid__t" style=${{ height: (to - from) * PX + 'px' }}>${marks.map((t) => html`<time style=${{ top: (t - from) * PX + 'px' }}>${E.hhmm(t)}</time>`)}</div>
        ${day.masters.map((m) => html`<div key=${m.id} class=${cx('a-grid__c', m.id === one && 'is-one')}><${Column} m=${m} day=${day} from=${from} to=${to} onEmpty=${(x, at) => setBox({ m: x, at })} onBlock=${(x, bl) => setBox({ m: x, bl })} /></div>`)}
        ${today && now >= from && now <= to && html`<div class="a-now" style=${{ top: (now - from) * PX + 'px' }}><b>${E.hhmm(now)}</b></div>`}</div></div>
    ${box && (box.bl ? html`<${BlockBox} m=${box.m} x=${box.bl} onClose=${() => setBox(null)} onSaved=${reload} />` : html`<${EmptyBox} m=${box.m} at=${box.at} day=${day} date=${day.date} onClose=${() => setBox(null)} onSaved=${reload} />`)}</div>`;
}

function Week({ date, onPick, stamp }) {
  const from = E.addDays(date, 1 - E.isoDow(date));
  const d = useLoad('/admin/days' + qs({ from, to: E.addDays(from, 6) }));
  useAgain(d.load, stamp);
  const n = d.data ? Object.fromEntries(d.data.days.map((x) => [x.date, x])) : {};
  return html`<div class="a-week"><${Btn} kind="bare" icon="left" aria-label="Неделя раньше" onClick=${() => onPick(E.addDays(date, -7))} />
    ${Array.from({ length: 7 }, (_, i) => { const x = E.addDays(from, i), c = n[x]; return html`<button type="button" key=${x} aria-pressed=${x === date} class=${cx(x === date && 'is-on', x === store.today && 'is-today', c && !c.masters && 'is-off')} onClick=${() => onPick(x)}><small>${dow(x)}</small> <b>${dayNum(x)}</b><span class="a-sr">${E.fmtDate(x, 'ru', false).replace(/^\d+/, '')}${c && c.count ? ', ' + count(c.count, 'запись', 'записи', 'записей') : c && !c.masters ? ', выходной' : ''}</span><i aria-hidden="true">${c ? c.count || (c.masters ? '–' : 'вых.') : ''}</i></button>`; })}
    <${Btn} kind="bare" icon="right" aria-label="Неделя позже" onClick=${() => onPick(E.addDays(date, 7))} /></div>`;
}

/* ---------- список ---------- */
const FILTERS = { soon: ['Впереди', 0, 60, isOpen], open: ['Не отмечены', -60, 0, isLate], past: ['Прошли', -30, 0, (b) => !isOpen(b) && !isGone(b)], off: ['Отменены', -30, 60, isGone] };
function List({ f, onFilter, stamp }) {
  const st = useStore();
  const [m, setM] = useState(0);
  const [, a, b, keep] = FILTERS[f];
  const d = useLoad('/admin/bookings' + qs({ from: E.addDays(st.today, a), to: E.addDays(st.today, b), master: m || '' }));
  useAgain(d.load, stamp);
  let rows = d.data && !d.busy ? d.data.bookings.filter(keep) : null;
  if (rows && f !== 'soon') rows = [...rows].reverse();
  const by = rows ? rows.reduce((o, x) => { (o[x.date] = o[x.date] || []).push(x); return o; }, {}) : {};
  return html`<div class="a-list"><div class="a-list__f"><${Tabs} label="Какие записи" value=${f} onPick=${onFilter} items=${Object.entries(FILTERS).map(([id, x]) => ({ id, title: x[0], n: id === 'open' ? st.counts.open : 0 }))} /><select aria-label="Мастер" onChange=${(e) => setM(Number(e.target.value))}><option value="0">Все мастера</option>${st.masters.map((x) => html`<option value=${x.id}>${x.title}</option>`)}</select></div>
    ${!rows ? html`<${Load} err=${d.err} load=${d.load} />` : !rows.length ? html`<${Empty} icon="cal" title=${{ soon: 'Записей впереди нет', open: 'Все визиты отмечены', past: 'За месяц визитов нет', off: 'Отмен нет' }[f]} />`
      : Object.entries(by).map(([date, list]) => html`<section key=${date}><h2>${dayWord(date)}${/^[а-я]+$/.test(dayWord(date)) ? html`<small>${E.fmtDate(date)}</small>` : null}</h2><ul>${list.map((x) => html`<li key=${x.id}><a class="a-item" href=${'#/bookings/' + x.id}><time>${x.start}</time><span class="a-item__t"><b>${who(x)}${isNew(x) && html`<${Tag} kind="new">первый раз<//>`}</b><small>${x.what}${x.client && !x.client.gone && html` · <span class="a-nb">${x.client.phone}</span>`}</small></span><span class="a-item__m">${x.master ? x.master.name : ''}</span><span class="a-item__s"><${State} b=${x} /></span></a></li>`)}</ul></section>`)}</div>`;
}

export function Journal({ seg, q }) {
  const st = useStore();
  const id = Number(seg[0]) || 0;
  if (q.d) { mem.date = q.d; mem.view = 'day'; }
  if (q.v) { mem.view = q.v; mem.f = FILTERS[q.f] ? q.f : 'soon'; }
  const [date, setDate0] = useState(mem.date || st.today);
  const view = mem.view, [stamp, bump] = useState(0);
  const d = useLoad(view === 'day' ? '/admin/day?date=' + date : null);
  const reload = () => { d.load(true); bump((x) => x + 1); };
  useStamp(reload);
  const setDate = (x) => { mem.date = x; setDate0(x); history.replaceState(null, '', '#/bookings' + (x === st.today ? '' : '?d=' + x)); };
  useEffect(() => { if (q.d && q.d !== date) setDate0(q.d); }, [q.d]);
  useEffect(() => { if (id && !d.data) get('/admin/bookings/' + id).then((r) => { if (view === 'day' && r.booking.date !== date) { mem.date = r.booking.date; setDate0(r.booking.date); } }, () => {}); }, [id]);
  const close = () => go(view === 'list' ? '#/bookings?v=list&f=' + mem.f : '#/bookings' + (date === st.today ? '' : '?d=' + date));
  const changed = (b) => { if (view === 'day' && b.date !== date && b.id === id) { mem.date = b.date; setDate0(b.date); } reload(); };
  const cal = useRef(null);
  return html`<${Page} class="a-journal" title=${view === 'day' ? dayFull(date) : 'Записи'} actions=${html`${view === 'day' && date !== st.today && html`<${Btn} onClick=${() => setDate(st.today)}>Сегодня<//>`}${view === 'day' && html`<span class="a-btn a-btn--line a-btn--ic a-datebtn"><${Icon} name="cal" size=${20} /><input type="date" ref=${cal} aria-label="Выбрать дату" value=${date} onChange=${(e) => e.target.value && setDate(e.target.value)} onClick=${(e) => { try { e.target.showPicker(); } catch {} }} /></span>`}
      <${Btn} icon=${view === 'day' ? 'list' : 'cal'} href=${view === 'day' ? '#/bookings?v=list' : '#/bookings?d=' + date}>${view === 'day' ? 'Списком' : 'По дням'}<//><${Btn} kind="main" icon="plus" href=${'#/new' + (date > st.today && view === 'day' ? '?date=' + date : '')}>Записать<//>`}>
    ${view === 'day' ? html`<${Week} date=${date} onPick=${setDate} stamp=${stamp} />${!d.data ? html`<${Load} err=${d.err} load=${d.load} rows=${6} />` : d.data.masters.length ? html`<${Grid} key=${d.data.date} day=${d.data} reload=${reload} />` : html`<${Empty} icon="chair" title="Мастеров пока нет"><${Btn} kind="main" href="#/masters/new">Добавить мастера<//><//>`}` : html`<${List} f=${mem.f} onFilter=${(f) => go('#/bookings?v=list&f=' + f)} stamp=${stamp} />`}
    ${id > 0 && html`<${BookingCard} key=${id} id=${id} onClose=${close} onChange=${changed} />`}<//>`;
}
