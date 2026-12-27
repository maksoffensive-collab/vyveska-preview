// Экран мастера: мой день по порядку, отметки, свободные окна, «закрыть время», мой график и просьба о выходном. Рассчитан на телефон у кресла.
import { html, useState, useEffect, useRef, E, cx, count, CFG, api, qs, go, say, tryDo, put, useLoad, useAgain, useStamp, useStore, useForm, setClock, nowMin, useTick, dayFull, dayWord, dow, dayNum, Btn, Icon, Page, Card, Load, Empty, Phone, Tag, Modal, Times, Field, Note } from './lib.js';
import { BookingCard, STATE, isGone, isLate, isOpen, mark, who } from './visit.js';
import { Month, Legend } from './schedule.js';

const owner = CFG.role === 'owner';
const hm = E.hhmm;

/** Что было, есть и будет за день, по порядку: визиты, закрытое время, перерывы, свободные окна. */
export function lineup(day, now) {
  const m = day.masters[0], work = m ? m.work : [], live = day.bookings.filter((b) => !isGone(b));
  const rows = [...live.map((b) => ({ t: b.start_min, b })), ...day.blocks.map((x) => ({ t: x.start_min, x }))];
  work.slice(1).forEach((w, i) => rows.push({ t: work[i][1], rest: [work[i][1], w[0]] }));
  const busy = [...live.map((b) => [b.start_min, b.end_min]), ...day.blocks.map((x) => [x.start_min, x.end_min])];
  E.subtract(work, busy).forEach(([a, b]) => { const s = Math.max(a, now); if (b - s >= 15) rows.push({ t: s, free: [s, b] }); });
  return rows.sort((p, q) => p.t - q.t || (p.free ? 1 : -1));
}

function Visit({ b, day, now, onDone }) {
  const began = day.date < day.today || (day.date === day.today && b.start_min <= now), on = began && now < b.end_min && day.date === day.today && isOpen(b);
  const late = isLate(b), c = b.client, can = (a) => b.acts.includes(a);
  return html`<article class=${cx('a-mv', 'a-mv--' + (late ? 'late' : STATE[b.status][0] || 'on'), on && 'is-now')}>
    <a class="a-mv__t" href=${'#/me/' + b.id} aria-label=${`Открыть запись: ${b.start}, ${who(b)}`}><time>${b.start}</time><small>до ${b.end}</small></a>
    <div class="a-mv__b"><h2><a href=${'#/me/' + b.id}>${who(b)}</a>${on && html`<${Tag} kind="bad">сейчас<//>`}${b.status !== 'confirmed' ? html`<${Tag} kind=${STATE[b.status][0]}>${STATE[b.status][1]}<//>` : null}${c && !c.gone && !c.visits && isOpen(b) ? html`<${Tag} kind="new">первый раз<//>` : null}</h2>
      <p>${b.what} · ${b.duration_text}</p>
      ${(b.drink_text || b.wish || b.comment || (c && c.note) || b.goods.length > 0) && html`<ul>${b.drink_text && html`<li><${Icon} name="cup" size=${18} />${b.drink_text}</li>`}${b.wish && html`<li><${Icon} name="msg" size=${18} />${b.wish}</li>`}${b.goods.length > 0 && html`<li><${Icon} name="bag" size=${18} />Отдать: ${b.goods.map((g) => g.title + (g.qty > 1 ? `\u00a0×\u00a0${g.qty}` : '')).join(', ')}</li>`}${c && c.note && html`<li><${Icon} name="pen" size=${18} />${c.note}</li>`}${b.comment && html`<li><${Icon} name="pen" size=${18} />${b.comment}</li>`}</ul>`}</div>
    <div class="a-mv__a">${isOpen(b) && !late && html`<${Phone} c=${c} />`}${began && can('completed') && html`<${Btn} kind=${late || on ? 'main' : 'line'} icon="check" onClick=${() => mark(b, 'completed', onDone, '/me')}>Пришёл<//>`}${began && can('no_show') && html`<${Btn} onClick=${() => mark(b, 'no_show', onDone, '/me')}>Не пришёл<//>`}</div></article>`;
}

/** Закрыть время: врач, обед, уборка. Клиенты на сайте этого времени не увидят. */
function CloseBox({ day, from, to, onClose, onSaved }) {
  const w = (day.masters[0] || { work: [] }).work, edge = w.length ? [w[0][0], w[w.length - 1][1]] : [600, 1320];
  const [t, setT] = useState([Math.ceil(from / 15) * 15, Math.min(to, Math.ceil(from / 15) * 15 + 60)]), [note, setNote] = useState(''), [busy, setBusy] = useState(false);
  const save = async () => { setBusy(true); const r = await tryDo(() => api('POST', '/me/blocks', { date: day.date, start: hm(t[0]), end: hm(t[1]), note })); setBusy(false); if (r) { say(`Закрыли ${hm(t[0])}–${hm(t[1])}.`, { undo: async () => { await tryDo(() => api('DELETE', '/me/blocks/' + r.id)); onSaved(); } }); onSaved(); onClose(); } };
  return html`<${Modal} title="Закрыть время" onClose=${onClose} foot=${html`<${Btn} kind="main" busy=${busy} disabled=${t[0] >= t[1]} onClick=${save}>Закрыть<//><${Btn} onClick=${onClose}>Не надо<//>`}><p>${E.fmtDate(day.date)}. Записаться на это время будет нельзя.</p>
    <div class="a-f"><span class="a-f__l">С какого по какое</span><${Times} value=${t} onChange=${setT} step=${15} from=${edge[0]} to=${edge[1]} label="Закрыть время" /></div>
    <div class="a-f"><label class="a-f__l" for="a-mnote">Почему</label><input id="a-mnote" maxlength="200" placeholder="Например: стоматолог" value=${note} onInput=${(e) => setNote(e.target.value)} /><small class="a-f__s">Увидят только свои.</small></div><//>`;
}

function Days({ date, onPick, stamp }) {
  const st = useStore(), from = st.today, d = useLoad('/me/days' + qs({ from, to: E.addDays(from, 20) })), box = useRef(null);
  useAgain(d.load, stamp);
  useEffect(() => { const el = box.current && box.current.querySelector('.is-on'); if (el) box.current.scrollLeft += el.getBoundingClientRect().left - box.current.getBoundingClientRect().left - 60; }, [date, !!d.data]);
  const n = d.data ? Object.fromEntries(d.data.days.map((x) => [x.date, x])) : {};
  const list = Array.from({ length: 21 }, (_, i) => E.addDays(from, i));
  return html`<div class="a-days a-days--me" ref=${box} role="group" aria-label="День">${(date < from ? [date, ...list] : list).map((x) => { const c = n[x], off = c && !c.masters; return html`<button type="button" key=${x} aria-pressed=${x === date} aria-label=${(x === from ? `сегодня ${dayNum(x)}, ` : '') + E.fmtDate(x) + (off ? ', выходной' : c && c.count ? ', ' + count(c.count, 'запись', 'записи', 'записей') : '')} class=${cx('a-day', x === date && 'is-on', off && 'is-off')} onClick=${() => onPick(x)}><small>${x === from ? 'сегодня' : dow(x)}</small> <b>${dayNum(x)}</b><i aria-hidden="true">${off ? 'вых.' : c ? c.count || '–' : ''}</i></button>`; })}</div>`;
}

export function Me({ seg, q }) {
  const st = useStore(), id = Number(seg[0]) || 0;
  const [date, setDate0] = useState(/^\d{4}-\d\d-\d\d$/.test(q.d || '') ? q.d : st.today);
  const d = useLoad('/me/day?date=' + date), [box, setBox] = useState(null), [stamp, bump] = useState(0);
  const reload = () => { d.load(true); bump((x) => x + 1); };
  useStamp(reload); useTick(30000);
  // у мастера нет общих счётчиков: раз в минуту экран сам смотрит, не записался ли кто
  useEffect(() => { if (owner) return undefined; const f = () => document.visibilityState === 'visible' && reload(); const t = setInterval(f, 60000); document.addEventListener('visibilitychange', f); return () => { clearInterval(t); document.removeEventListener('visibilitychange', f); }; }, [date]);
  useEffect(() => { if (d.data && !d.busy) { setClock(d.data.now); if (d.data.today !== st.today) put({ today: d.data.today }); } }, [d.data]);
  const setDate = (x) => { setDate0(x); history.replaceState(null, '', (owner ? '#/me' : '#/') + (x === st.today ? '' : '?d=' + x)); };
  const day = d.data && !d.busy ? d.data : null, now = !day || day.date > day.today ? 0 : day.date < day.today ? 1440 : nowMin();
  const live = day ? day.bookings.filter((b) => !isGone(b)) : [], gone = day ? day.bookings.filter(isGone) : [], work = day && day.masters[0] ? day.masters[0].work : [];
  const next = live.find((b) => isOpen(b) && b.start_min > now), rows = day ? lineup(day, now) : [];
  const lead = !day ? ' ' : !work.length && !live.length ? '' : [live.length ? count(live.length, 'запись', 'записи', 'записей') : 'Записей нет', work.length ? `смена ${hm(work[0][0])}–${hm(work[work.length - 1][1])}` : 'выходной', day.date === day.today && next ? `следующий в ${next.start}` : ''].filter(Boolean).join(', ') + '.';
  return html`<${Page} title=${dayFull(date)} lead=${lead} actions=${html`${date !== st.today && html`<${Btn} onClick=${() => setDate(st.today)}>Сегодня<//>`}${day && work.length > 0 && day.date >= day.today && html`<${Btn} icon="lock" onClick=${() => setBox([Math.max(now, work[0][0]), work[work.length - 1][1]])}>Закрыть время<//>`}`}>
    <${Days} date=${date} onPick=${setDate} stamp=${stamp} />
    ${!day ? html`<${Load} err=${d.err} load=${d.load} />` : !rows.length ? html`<${Empty} icon=${work.length ? 'check' : 'cup'} title=${work.length ? 'День закончился' : day.masters[0] && day.masters[0].off ? day.masters[0].off[0].toUpperCase() + day.masters[0].off.slice(1) : 'Выходной'}><p>${work.length ? 'Записей не было.' : 'Записаться к вам на этот день нельзя.'}</p><//>`
      : html`<div class="a-mvs">${rows.map((r) => (r.b ? html`<${Visit} key=${'b' + r.b.id} b=${r.b} day=${day} now=${now} onDone=${reload} />`
        : html`<div class=${cx('a-mfree', r.free && 'is-free')} key=${(r.x ? 'x' + r.x.id : r.free ? 'f' : 'r') + r.t}><time>${hm(r.t)}</time><span>${r.free ? `Свободно до ${hm(r.free[1])}` : r.x ? `Закрыто до ${r.x.end}${r.x.note ? `: ${r.x.note}` : ''}` : `Перерыв до ${hm(r.rest[1])}`}</span>${r.free ? html`<button type="button" class="a-link" onClick=${() => setBox(r.free)}>Закрыть</button>` : r.x && r.x.end_min > now ? html`<button type="button" class="a-link" onClick=${async () => { if (await tryDo(() => api('DELETE', '/me/blocks/' + r.x.id))) { say('Время снова открыто.'); reload(); } }}>Открыть</button>` : null}</div>`))}</div>`}
    ${gone.length > 0 && html`<p class="a-sub a-mgone">Отменили: ${gone.map((b, i) => html`${i ? ', ' : ''}<a href=${'#/me/' + b.id}>${b.start} ${who(b)}</a>`)}</p>`}
    ${box && html`<${CloseBox} day=${day} from=${box[0]} to=${box[1]} onClose=${() => setBox(null)} onSaved=${reload} />`}
    ${id > 0 && html`<${BookingCard} key=${id} id=${id} base="/me" onClose=${() => go((owner ? '#/me' : '#/') + (date === st.today ? '' : '?d=' + date))} onChange=${(b) => { if (b.date !== date) setDate0(b.date); reload(); }} />`}<//>`;
}

/* ---------- мой график ---------- */
function AskBox({ from, today, onClose }) {
  const f = useForm({ from, to: '', note: '' });
  const send = async () => { const r = await f.send((v) => api('POST', '/me/dayoff', v)); if (r) { put({ asked: r.asked }); say('Отправили владельцу. Ответ придёт вам на почту.'); onClose(); } };
  return html`<${Modal} title="Попросить выходной" onClose=${onClose} foot=${html`<${Btn} kind="main" busy=${f.busy} onClick=${send}>Попросить<//><${Btn} onClick=${onClose}>Не надо<//>`}><div class="a-g2"><${Field} f=${f} k="from" type="date" label="С какого числа" min=${today} req /><${Field} f=${f} k="to" type="date" label="По какое" min=${f.v.from || today} hint="Если один день, оставьте пустым." /></div><${Field} f=${f} k="note" label="Почему" maxlength="200" placeholder="Например: еду к родителям" /><//>`;
}
export function MySchedule() {
  const st = useStore(), d = useLoad('/me/schedule'), [ask1, setAsk] = useState('');
  return html`<${Page} title="Мой график" lead="График меняет владелец. Нужен выходной или отпуск: попросите здесь, он ответит одной кнопкой." actions=${html`<${Btn} kind="main" icon="cup" onClick=${() => setAsk(st.today)}>Попросить выходной<//>`}>
    ${(st.asked || []).length > 0 && html`<${Note} kind="wait" icon="clock">Ждём ответа владельца: ${st.asked.map((x, i) => html`${i ? '; ' : ''}<b>${x.text}</b>`)}.<//>`}
    ${!d.data ? html`<${Load} err=${d.err} load=${d.load} />` : html`<div class="a-narrow"><${Card} title=${d.data.text || 'График пока не задан'} sub="Нажмите на день, чтобы попросить выходной. Цифра в углу: сколько записей."><${Month} d=${d.data} rules=${d.data.schedule} onDay=${setAsk} /><${Legend} /><//></div>`}
    ${ask1 && html`<${AskBox} key=${ask1} from=${ask1} today=${st.today} onClose=${() => setAsk('')} />`}<//>`;
}
