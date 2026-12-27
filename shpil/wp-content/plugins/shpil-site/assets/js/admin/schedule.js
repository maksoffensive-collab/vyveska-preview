// График: по дням недели или «2 через 2», перерывы, календарь месяца с выходными, отпусками и особыми часами. id 0 — сам барбершоп.
// Календарь считает движок записи (E.masterWork), поэтому показывает ровно то, что увидят клиенты.
import { html, useState, useEffect, E, cx, count, api, say, tryDo, useLoad, useForm, store, dow, dayNum, dayFull, Btn, Icon, Card, Load, Modal, Note, Switch, Stepper, Times, Wrap, Save, Field, Choice } from './lib.js';

const WEEK = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const first = (iso) => iso.slice(0, 8) + '01';
const nextMonth = (iso, n) => { const y = Number(iso.slice(0, 4)), m = Number(iso.slice(5, 7)) - 1 + n; return new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10); };
const short = (t) => (t % 60 ? E.hhmm(t).replace(/^0/, '') : String(t / 60));
const span = (iv) => iv.map(([a, b]) => E.hhmm(a) + '–' + E.hhmm(b)).join(', ');

/** Мир для движка из ответа сервера: часы барбершопа, исключения, правила мастера. */
export function worldOf(d, rules) {
  const flat = d.exceptions.filter((e) => e.scope === 'shop').flatMap((e) => { const out = []; for (let x = e.from; x <= e.to && out.length < 400; x = E.addDays(x, 1)) out.push({ date: x, intervals: e.kind === 'hours' ? e.intervals : [] }); return out; });
  const shop = { weekly: d.id ? d.shop.weekly : rules.weekly, exceptions: flat };
  return { shop, master: { schedule: rules, exceptions: d.exceptions.filter((e) => e.scope === 'master') } };
}
/** Что с этим днём: { work, kind: off|vacation|hours|'', note, shut } */
export function dayInfo(d, rules, w, date) {
  const work = d.id ? E.masterWork({ shop: w.shop }, w.master, date) : E.shopIntervals({ shop: w.shop }, date);
  const e = d.exceptions.find((x) => x.scope === (d.id ? 'master' : 'shop') && x.from <= date && date <= x.to);
  const shut = !!d.id && !E.shopIntervals({ shop: w.shop }, date).length;
  return { work, e: e || null, kind: e ? e.kind : '', shut };
}

/** Месяц. Клетка: число, часы, сколько записей. onDay — нажали на день. */
export function Month({ d, rules, onDay, from }) {
  const [m, setM] = useState(first(from || d.today));
  const w = worldOf(d, rules), pad = E.isoDow(m) - 1, len = E.diffDays(m, nextMonth(m, 1));
  const days = Array.from({ length: len }, (_, i) => E.addDays(m, i));
  const min = first(d.today), max = nextMonth(min, 12);
  return html`<div class="a-cal"><div class="a-cal__h"><${Btn} kind="bare" icon="left" aria-label="Месяц назад" disabled=${m <= min} onClick=${() => setM(nextMonth(m, -1))} /><b aria-live="polite">${MONTHS[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}</b><${Btn} kind="bare" icon="right" aria-label="Месяц вперёд" disabled=${m >= max} onClick=${() => setM(nextMonth(m, 1))} /></div>
    <div class="a-cal__w" aria-hidden="true">${['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map((x) => html`<span>${x}</span>`)}</div>
    <div class="a-cal__g">${days.map((x, i) => {
      const o = dayInfo(d, rules, w, x), past = x < d.today, n = d.counts[x] || 0;
      const what = o.work.length ? `${short(o.work[0][0])}–${short(o.work[o.work.length - 1][1])}` : o.kind === 'vacation' ? 'отпуск' : o.shut ? 'закрыто' : 'выходной';
      const rest = `${E.fmtDate(x, 'ru', false).replace(/^\d+/, '')}, ${dow(x)}: ${o.work.length ? 'работает ' + span(o.work) : what}${n ? ', ' + count(n, 'запись', 'записи', 'записей') : ''}`;   // для программ чтения с экрана: «21» + « декабря, пн: работает…»
      const c = cx('a-cal__d', !o.work.length && 'is-off', o.kind === 'vacation' && 'is-vac', o.e && 'is-exc', past && 'is-past', x === d.today && 'is-today');
      const inn = html`<b>${dayNum(x)}</b><span class="a-sr">${rest}</span><small aria-hidden="true" data-s=${{ выходной: 'вых.', закрыто: 'закр.' }[what]}>${what}</small>${n > 0 && html`<i aria-hidden="true" title="Записей">${n}</i>`}`;
      const st = i === 0 ? { gridColumnStart: pad + 1 } : undefined;
      return onDay && !past ? html`<button type="button" key=${x} class=${c} style=${st} onClick=${() => onDay(x)}>${inn}</button>` : html`<span key=${x} class=${c} style=${st}>${inn}</span>`;
    })}</div></div>`;
}

/* ---------- один день или период ---------- */
function DayBox({ d, rules, date, onClose, onSaved }) {
  const w = worldOf(d, rules), o = dayInfo(d, rules, w, date), shop = !d.id;
  const usual = d.id ? E.masterWork({ shop: { weekly: w.shop.weekly } }, { schedule: rules }, date) : (rules.weekly || {})[String(E.isoDow(date))] || [];
  const start = o.e && o.e.kind === 'hours' && o.e.intervals.length ? o.e.intervals[0] : usual[0] || [600, 1200];
  const f = useForm({ kind: o.kind || (o.work.length ? 'off' : 'hours'), to: o.e && o.e.kind !== 'none' ? o.e.to : date, time: start, note: o.e ? o.e.note : '' });
  const v = f.v, kinds = shop ? [{ id: 'off', title: 'Закрыто' }, { id: 'hours', title: 'Другие часы' }] : [{ id: 'off', title: 'Выходной' }, { id: 'vacation', title: 'Отпуск' }, { id: 'hours', title: 'Другие часы' }];
  let n = 0; if (v.kind !== 'hours') for (let x = date; x <= (v.to || date) && n < 9999; x = E.addDays(x, 1)) n += d.counts[x] || 0;
  const send = async (kind) => {
    const r = await f.send(() => api('POST', '/admin/exceptions', { scope: shop ? 'shop' : 'master', master_id: d.id, from: date, to: v.to || date, kind, intervals: kind === 'hours' ? [v.time] : [], breaks: [], note: v.note }));
    if (!r) return;
    say(kind === 'none' ? 'Вернули обычные часы.' : kind === 'hours' ? 'Часы поменяли. Клиенты увидят только свободное время в них.' : shop ? 'Закрыли эти дни. Записаться на них нельзя.' : 'Отметили. Записаться на эти дни нельзя.');
    onSaved(r);
  };
  return html`<${Modal} title=${dayFull(date)} onClose=${onClose} foot=${html`<${Btn} kind="main" busy=${f.busy} onClick=${() => send(v.kind)}>Сохранить<//>${o.e && html`<${Btn} busy=${f.busy} onClick=${() => send('none')}>Вернуть как обычно<//>`}`}>
    <p>Сейчас: ${o.work.length ? 'работает ' + span(o.work) : o.kind === 'vacation' ? 'отпуск' : o.shut ? 'барбершоп закрыт' : shop ? 'закрыто' : 'выходной'}${o.e && o.e.note ? ` (${o.e.note})` : ''}.</p>
    <${Choice} f=${f} k="kind" label="Что сделать" options=${kinds} />
    ${v.kind === 'hours' && html`<${Wrap} f=${f} k="intervals" label="Часы" group><${Times} value=${v.time} onChange=${(x) => f.set('time', x)} label="Часы" /><//>`}
    <${Field} f=${f} k="to" type="date" label="По какое число включительно" min=${date} />
    ${shop && html`<${Field} f=${f} k="note" label="Причина" hint="Её увидите только вы." maxlength="100" placeholder="Новый год" />`}
    ${n > 0 && html`<${Note} kind="wait" icon="warn">На эти дни уже есть ${count(n, 'запись', 'записи', 'записей')}. ${n === 1 ? 'Она останется: перенесите её' : 'Они останутся: перенесите их'} в «Записях».<//>`}
  <//>`;
}

/* ---------- правила ---------- */
const init = (s, shop) => ({ type: s.type || 'weekly', weekly: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((k) => [k, (s.weekly || {})[k] || []])), breaks: s.breaks || [], anchor: s.anchor || store.today, on: s.on || 2, off: s.off || 2, intervals: (s.intervals && s.intervals.length ? s.intervals : [[600, 1200]]), shop });
const send = (v) => (v.type === 'shift' ? { type: 'shift', anchor: v.anchor, on: v.on, off: v.off, intervals: v.intervals, breaks: v.breaks } : { type: 'weekly', weekly: v.weekly, breaks: v.breaks });

function Week({ f, shop }) {
  const v = f.v, on = [1, 2, 3, 4, 5, 6, 7].filter((k) => v.weekly[k].length), base = on.length ? v.weekly[on[0]] : [[600, 1200]];
  const same = on.every((k) => JSON.stringify(v.weekly[k]) === JSON.stringify(base));
  return html`<${Wrap} f=${f} k="weekly" group label=${shop ? 'Часы работы' : 'Рабочие дни'}><ul class="a-weekly">${WEEK.map((t, i) => { const k = i + 1, iv = v.weekly[k]; return html`<li class=${iv.length ? '' : 'is-off'}><${Switch} on=${iv.length > 0} label=${t} text=${t} onChange=${(x) => f.set('weekly.' + k, x ? base.map((y) => [...y]) : [])} />
    <span>${iv.length ? iv.map((t2, j) => html`<${Times} value=${t2} label=${t} onChange=${(x) => f.set('weekly.' + k, iv.map((y, z) => (z === j ? x : y)))} />`) : html`<em>${shop ? 'закрыто' : 'выходной'}</em>`}${f.bad['weekly.' + k] ? html`<em class="a-f__e">${f.bad['weekly.' + k]}</em>` : null}</span></li>`; })}</ul>
    ${!same && on.length > 1 ? html`<button type="button" class="a-link" onClick=${() => on.forEach((k) => f.set('weekly.' + k, base.map((y) => [...y])))}>Сделать во все рабочие дни как в «${WEEK[on[0] - 1]}»</button>` : null}<//>`;
}
function Shift({ f }) {
  const v = f.v;
  return html`<${Wrap} f=${f} k="on" group label="Смены"><div class="a-shift"><span><span>Работает</span><${Stepper} value=${v.on} min=${1} max=${7} label="Рабочих дней подряд" onChange=${(n) => f.set('on', n)} /></span><span><span>отдыхает</span><${Stepper} value=${v.off} min=${1} max=${7} label="Выходных подряд" onChange=${(n) => f.set('off', n)} /></span></div><//>
    <div class="a-g2"><${Field} f=${f} k="anchor" type="date" label="Первый день любой смены" hint="От него считаются все остальные." /><${Wrap} f=${f} k="intervals" group label="Часы смены"><${Times} value=${v.intervals[0]} label="Часы смены" onChange=${(x) => f.set('intervals', [x])} /><//></div>`;
}
function Breaks({ f }) {
  const v = f.v;
  return html`<${Wrap} f=${f} k="breaks" group label="Перерыв каждый рабочий день" hint=${v.breaks.length ? 'В это время записаться нельзя.' : ''}><div class="a-breaks">${v.breaks.map((b, i) => html`<div><${Times} value=${b} step=${15} label="Перерыв" onChange=${(x) => f.set('breaks', v.breaks.map((y, z) => (z === i ? x : y)))} /><${Btn} kind="bare" icon="x" aria-label="Убрать перерыв" onClick=${() => f.set('breaks', v.breaks.filter((_, z) => z !== i))} /></div>`)}
    ${v.breaks.length < 3 && html`<button type="button" class="a-link" onClick=${() => f.set('breaks', [...v.breaks, [840, 870]])}>${v.breaks.length ? 'Ещё перерыв' : 'Добавить перерыв'}</button>`}</div><//>`;
}

function Editor({ d, set, onSaved }) {
  const shop = !d.id, f = useForm(init(d.schedule, shop)), [day, setDay] = useState('');
  const rules = send(f.v);
  const took = (r) => { set(r); if (r.note) say(r.note, { bad: true, link: ['#/bookings', 'К записям'] }); if (onSaved) onSaved(r); };
  const save = async () => { const r = await f.send(() => api('PUT', '/admin/schedule/' + d.id, rules)); if (r) { say(shop ? 'Часы сохранили. На сайте уже новые.' : 'График сохранили. Клиенты видят новое свободное время.', shop ? { link: [store.pages.contacts.ru, 'Посмотреть'] } : {}); took(r); } };
  return html`<div class="a-sched"><${Card} title=${shop ? 'Обычная неделя' : 'Обычный график'}>
      ${!shop && html`<${Choice} f=${f} k="type" label="" options=${[{ id: 'weekly', title: 'По дням недели', sub: 'например, вт–сб' }, { id: 'shift', title: 'Сменами', sub: 'например, 2 через 2' }]} />`}
      ${f.v.type === 'shift' ? html`<${Shift} f=${f} />` : html`<${Week} f=${f} shop=${shop} />`}${!shop && html`<${Breaks} f=${f} />`}
      <${Save} f=${f} onSave=${save} text=${shop ? 'Сохранить часы' : 'Сохранить график'} /><//>
    <${Card} title=${shop ? 'Праздники и особые дни' : 'Выходные, отпуск, особые часы'} sub="Нажмите на день, чтобы поменять только его. Цифра в углу: сколько записей."><${Month} d=${d} rules=${rules} onDay=${setDay} /><${Legend} shop=${shop} /><//>
    ${day && html`<${DayBox} key=${day} d=${d} rules=${rules} date=${day} onClose=${() => setDay('')} onSaved=${(r) => { setDay(''); took(r); }} />`}</div>`;
}
export const Legend = ({ shop }) => html`<p class="a-cal__k"><span><i class="is-work"></i>${shop ? 'открыто' : 'работает'}</span><span><i class="is-off"></i>${shop ? 'закрыто' : 'выходной'}</span><span><i class="is-exc"></i>поменяли только этот день</span></p>`;

export function Schedule({ id, onSaved }) {
  const d = useLoad('/admin/schedule/' + id);
  return d.data && !d.busy ? html`<${Editor} key=${id} d=${d.data} set=${d.set} onSaved=${onSaved} />` : html`<${Load} err=${d.err} load=${d.load} rows=${5} />`;
}
