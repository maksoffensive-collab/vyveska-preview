// Заказы из магазина, вопросы с сайта, клиенты.
import { html, useState, useEffect, useRef, E, cx, count, api, qs, say, ask, tryDo, useLoad, useStamp, useStore, store, refresh, useForm, go, Btn, Icon, Page, Card, Load, Empty, Tag, Phone, Note, Side, Tabs, Field, Check, Fold, Save, Wrap } from './lib.js';
import { State } from './visit.js';

/* ---------- заказы ---------- */
const OST = { new: ['new', 'Новый'], ready: ['wait', 'Собран, ждёт клиента'], completed: ['ok', 'Забрали'], cancelled: ['', 'Отменён'] };
const OTag = ({ o }) => html`<${Tag} kind=${OST[o.status][0]}>${OST[o.status][1]}<//>`;
const things = (o) => o.items.map((i) => i.title + (i.qty > 1 ? `\u00a0×\u00a0${i.qty}` : '')).join(', ');
/** Сменить состояние заказа. Отмена спрашивает: клиенту уйдёт письмо, товары вернутся на склад. */
async function move(o, status, after) {
  const mail = o.client && o.client.email;
  if (status === 'cancelled' && !(await ask({ title: `Отменить заказ ${o.number}?`, text: `Товары вернутся на склад. ${mail ? 'Клиенту уйдёт письмо об отмене.' : 'Почты клиента нет: предупредите его по телефону.'}`, yes: 'Отменить заказ', danger: true }))) return;
  const r = await tryDo(() => api('PATCH', '/admin/orders/' + o.id, { status }));
  if (!r) return;
  const n = r.order;
  say({ ready: `Заказ ${o.number} собран. ${mail ? 'Клиенту ушло письмо.' : 'Почты нет: позвоните клиенту, что можно забирать.'}`, completed: `Заказ ${o.number} отдали.`, cancelled: `Заказ ${o.number} отменили, товары снова на складе.`, new: `Заказ ${o.number} снова в работе.` }[status], status === 'completed' ? { undo: () => move(n, 'new', after) } : {});
  after(n); refresh('counts');
}
const Main = ({ o, after, small }) => (o.status === 'new' ? html`<${Btn} kind="main" small=${small} icon="check" onClick=${() => move(o, 'ready', after)}>Собран<//>` : o.status === 'ready' ? html`<${Btn} kind="main" small=${small} icon="check" onClick=${() => move(o, 'completed', after)}>Отдали клиенту<//>` : null);

function OrderCard({ id, first, onClose, onChange }) {
  const d = useLoad('/admin/orders/' + id), o = d.data && !d.busy ? d.data.order : first;
  if (!o) return html`<${Side} title="Заказ" onClose=${onClose}><${Load} err=${d.err} load=${d.load} /><//>`;
  const took = (n) => { d.set({ order: n }); onChange(n); }, c = o.client;
  return html`<${Side} title=${`Заказ ${o.number}`} onClose=${onClose} head=${html`<h2>Заказ ${o.number}</h2><${OTag} o=${o} />`}>
    <p class="a-sub a-gap">${o.created_text}</p>
    <div class="a-acts"><${Main} o=${o} after=${took} />${['new', 'ready'].includes(o.status) ? html`${o.status === 'new' && html`<${Btn} onClick=${() => move(o, 'completed', took)}>Уже отдали<//>`}<${Btn} icon="trash" onClick=${() => move(o, 'cancelled', took)}>Отменить<//>` : html`<${Btn} icon="undo" onClick=${() => move(o, 'new', took)}>Вернуть в работу<//>`}</div>
    ${o.visit ? html`<${Note} icon="cal">Заберёт на визите <a href=${'#/bookings/' + o.visit.id}>${o.visit.text}, ${o.visit.master}</a>.${o.visit.status.startsWith('cancelled') ? ' Но запись отменили: спросите клиента, заберёт ли он заказ.' : ''}<//>` : html`<${Note} icon="bag">Заберёт сам в барбершопе. Оплата на месте.<//>`}
    <section class="a-blk"><h3>Что собрать</h3><ul class="a-lines">${o.items.map((i) => html`<li><span>${i.title}${i.qty > 1 ? html` <b>× ${i.qty}</b>` : ''}</span><b>${i.sum_text}</b></li>`)}
      ${o.discount_text && html`<li><span>Промокод ${o.promo_code}</span><b>${o.discount_text}</b></li>`}<li class="a-lines__t"><span>Взять с клиента</span><b>${o.total_text}</b></li></ul></section>
    ${c && html`<section class="a-blk"><h3>Клиент</h3>${c.gone ? html`<p class="a-sub">Данные клиента удалены.</p>` : html`<p class="a-blk__n"><a href=${'#/clients/' + c.id}>${c.name || 'Без имени'}</a>${c.visits ? html`<span>${count(c.visits, 'визит', 'визита', 'визитов')}</span>` : null}</p><${Phone} c=${c} />${c.email && html`<a class="a-tel" href=${'mailto:' + c.email}><${Icon} name="mail" size=${18} />${c.email}</a>`}`}${o.comment && html`<${Note} icon="msg">${o.comment}<//>`}</section>`}
    <p class="a-sub"><a href=${o.page_url} target="_blank" rel="noopener">Страница заказа, которую видит клиент</a></p><//>`;
}
export function Orders({ seg, q }) {
  const d = useLoad('/admin/orders'), id = Number(seg[0]) || 0;
  useStamp(d.load);
  const all = d.data ? d.data.orders : [], n = (s) => all.filter((o) => o.status === s).length;
  const tabs = [['', 'Новые', 'new'], ['ready', 'Собраны', 'ready'], ['completed', 'Отданы', 'completed'], ['cancelled', 'Отменены', 'cancelled'], ['all', 'Все', null]].map(([k, title, s]) => ({ id: k, title, s, n: k === '' || k === 'ready' ? n(s) : 0 }));
  const cur = tabs.find((t) => t.id === (q.f || '')) || tabs[0], list = all.filter((o) => !cur.s || o.status === cur.s);
  const f = q.f ? '?f=' + q.f : '', took = (o) => d.set((x) => ({ ...x, orders: x.orders.map((y) => (y.id === o.id ? o : y)) }));
  return html`<${Page} title="Заказы" lead="Клиент выбирает товары на сайте, вы собираете, он забирает и платит в барбершопе.">
    <div class="a-gap"><${Tabs} label="Какие заказы" items=${tabs} value=${cur.id} onPick=${(k) => go('#/orders' + (k ? '?f=' + k : ''))} /></div>
    ${!d.data ? html`<${Load} err=${d.err} load=${d.load} />` : list.length ? html`<ul class="a-items">${list.map((o) => html`<li key=${o.id} class="a-ord"><a class="a-item" href=${`#/orders/${o.id}${f}`}><span class="a-item__t"><b>${o.number}, ${o.client && !o.client.gone ? o.client.name || o.client.phone : 'клиент'}${!cur.s ? html`<${OTag} o=${o} />` : null}</b><small>${things(o)}</small></span><span class="a-item__m">${o.total_text}</span><span class="a-item__w">${o.visit ? html`на визите<br /><span>${o.visit.text}</span>` : html`заберёт сам<br /><span>${o.created_text}</span>`}</span></a>${['new', 'ready'].includes(o.status) && html`<${Main} o=${o} after=${took} small />`}</li>`)}</ul>`
      : html`<${Empty} icon="bag" title=${cur.id === '' ? 'Новых заказов нет' : 'Здесь пока пусто'}><p>${cur.id === '' ? 'Когда клиент закажет товар, вы увидите его здесь и на главной, и придёт уведомление.' : 'Заказов в этом состоянии нет.'}</p><//>`}
    ${id ? html`<${OrderCard} key=${id} id=${id} first=${all.find((o) => o.id === id)} onClose=${() => go('#/orders' + f)} onChange=${took} />` : null}<//>`;
}

/* ---------- вопросы с сайта ---------- */
export function Requests({ q }) {
  const d = useLoad('/admin/requests'), [busy, setBusy] = useState(0);
  useStamp(d.load);
  const all = d.data ? d.data.requests : [], wait = all.filter((r) => !r.done), old = q.f === 'done', list = old ? all.filter((r) => r.done) : wait;
  const patch = async (r, body, text, undo) => {
    setBusy(r.id); const x = await tryDo(() => api('PATCH', '/admin/requests/' + r.id, body)); setBusy(0);
    if (!x) return;
    d.set({ requests: x.requests }); say(text, undo ? { undo: () => patch(r, { done: false }, 'Вернули в ожидающие.') } : {}); if (x.note) say(x.note, { bad: true, link: ['#/bookings', 'К записям'] }); refresh('counts');
  };
  return html`<${Page} title="Вопросы с сайта" lead="Вопросы из формы на странице «Контакты», просьбы перезвонить и просьбы мастеров о выходном.">
    <div class="a-gap"><${Tabs} label="Какие вопросы" items=${[{ id: '', title: 'Ждут ответа', n: wait.length }, { id: 'done', title: 'Отвеченные' }]} value=${old ? 'done' : ''} onPick=${(k) => go('#/requests' + (k ? '?f=' + k : ''))} /></div>
    ${!d.data ? html`<${Load} err=${d.err} load=${d.load} />` : list.length ? list.map((r) => { const off = r.kind === 'dayoff'; return html`<${Card} key=${r.id} class="a-req"><span class="a-wait__i"><${Icon} name=${off ? 'cal' : r.kind === 'callback' ? 'phone' : 'msg'} /></span><div><h2>${r.name || 'Без имени'} <small>${off ? 'просит выходной' : r.kind === 'callback' ? 'просит перезвонить' : 'спрашивает'}</small></h2>${r.message && html`<p class="a-req__m">${r.message}</p>`}
        <p class="a-req__c"><${Phone} c=${r} />${r.email && html`<a class="a-tel" href=${'mailto:' + r.email}><${Icon} name="mail" size=${18} />${r.email}</a>`}<small>${r.at}</small></p></div>
      <div class="a-req__a">${r.done ? !off && html`<${Btn} small icon="undo" busy=${busy === r.id} onClick=${() => patch(r, { done: false }, 'Вернули в ожидающие.')}>Вернуть<//>` : off ? html`<${Btn} kind="main" small busy=${busy === r.id} onClick=${() => patch(r, { allow: true }, `Выходной в графике. ${r.name} получит письмо.`)}>Разрешить<//><${Btn} small busy=${busy === r.id} onClick=${() => patch(r, { allow: false }, `Отказали. ${r.name} получит письмо.`)}>Отказать<//>` : html`<${Btn} kind="main" small icon="check" busy=${busy === r.id} onClick=${() => patch(r, { done: true }, 'Отметили: ответили.', true)}>Ответили<//>`}</div><//>`; })
      : html`<${Empty} icon="msg" title=${old ? 'Отвеченных пока нет' : 'Все вопросы закрыты'}><p>${old ? 'Здесь останутся вопросы, на которые вы ответили.' : 'Новый вопрос появится здесь и на главной.'}</p><//>`}<//>`;
}

/* ---------- клиенты ---------- */
function ClientList({ q }) {
  const [text, setText] = useState(q.q || ''), [find, setFind] = useState(q.q || ''), t = useRef(0);
  const d = useLoad('/admin/clients' + qs({ q: find })), last = useRef(null);
  if (d.data) last.current = d.data;                                          // пока ищем новое, прежний список не прячем
  const x = last.current;
  const type = (v) => { setText(v); clearTimeout(t.current); t.current = setTimeout(() => setFind(v.trim()), 300); };
  return html`<${Page} title="Клиенты" lead="Каждый, кто записался или заказал товар. Карточка появляется сама." actions=${html`<${Btn} kind="main" icon="plus" href="#/new">Записать клиента<//>`}>
    <label class="a-search"><${Icon} name="search" size=${20} /><input type="search" aria-label="Поиск клиента" placeholder="Имя, телефон или почта" value=${text} onInput=${(e) => type(e.target.value)} /></label>
    ${!x ? html`<${Load} err=${d.err} load=${d.load} />` : x.clients.length ? html`<ul class="a-items">${x.clients.map((c) => html`<li key=${c.id}><a class="a-item" href=${'#/clients/' + c.id}><span class="a-item__t"><b>${c.name || 'Без имени'}${c.no_shows ? html`<${Tag} kind="bad">${count(c.no_shows, 'неявка', 'неявки', 'неявок')}<//>` : null}${c.require_prepay ? html`<${Tag} kind="wait">по предоплате<//>` : null}</b><small>${c.phone}</small></span><span class="a-item__w a-item__w--l">${c.visits ? count(c.visits, 'визит', 'визита', 'визитов') : html`<span class="a-dim">визитов пока нет</span>`}${c.last_visit ? html`<br /><small>последний ${c.last_visit}</small>` : ''}</span><${Icon} name="right" size=${18} /></a></li>`)}</ul>${!find && x.total > x.clients.length ? html`<p class="a-sub a-gap">Показали последних ${x.clients.length} из ${x.total}. Остальных найдёт поиск.</p>` : null}`
      : html`<${Empty} icon="users" title=${find ? 'Никого не нашли' : 'Клиентов пока нет'}><p>${find ? 'Проверьте номер или попробуйте только имя.' : 'Первый появится, когда кто-нибудь запишется.'}</p><//>`}<//>`;
}
function ClientForm({ d }) {
  const x = d.data, c = x.client;
  const f = useForm({ name: c.name, phone: c.phone, email: c.email || '', note: c.note, require_prepay: c.require_prepay });
  const took = (n) => d.set((y) => ({ ...y, client: n }));
  const save = async () => { const r = await f.send((v) => api('PATCH', '/admin/clients/' + c.id, v)); if (r) { took(r.client); say('Карточку сохранили.'); } };
  const zero = async (k, text) => { const was = c[k], r = await tryDo(() => api('PATCH', '/admin/clients/' + c.id, { [k]: 0 })); if (r) { took(r.client); say(text, { undo: async () => { const z = await tryDo(() => api('PATCH', '/admin/clients/' + c.id, { [k]: was })); if (z) took(z.client); } }); } };
  const forget = async () => {
    if (!(await ask({ title: 'Удалить данные клиента?', text: 'Имя, телефон, почта и заметка сотрутся навсегда, вернуть их нельзя. Визиты и суммы останутся в журнале без имени. Так просит закон, если клиент попросил удалить его данные.', yes: 'Удалить навсегда', danger: true }))) return;
    const r = await tryDo(() => api('DELETE', '/admin/clients/' + c.id)); if (r) { f.reset(); say('Данные клиента удалили.'); go('#/clients'); }
  };
  const soon = x.bookings.filter((b) => ['confirmed', 'pending_confirm', 'pending_payment'].includes(b.status)), past = x.bookings.filter((b) => !soon.includes(b));
  const row = (b) => html`<li key=${b.id}><a class="a-item" href=${'#/bookings/' + b.id}><span class="a-item__t"><b>${E.fmtDate(b.date)}, ${b.start}</b><small>${b.what}, ${b.master ? b.master.name : ''}</small></span><span class="a-item__s"><${State} b=${b} /></span></a></li>`;
  return html`<div class="a-split"><div>
      ${soon.length > 0 && html`<section class="a-list__s"><h2>Записан</h2><ul class="a-items">${[...soon].reverse().map(row)}</ul></section>`}
      <section class="a-list__s"><h2>История</h2>${past.length ? html`<ul class="a-items">${past.map(row)}</ul>` : html`<p class="a-sub">Визитов ещё не было.</p>`}</section>
      ${x.orders.length > 0 && html`<section class="a-list__s"><h2>Заказы</h2><ul class="a-items">${x.orders.map((o) => html`<li key=${o.id}><a class="a-item" href=${'#/orders/' + o.id}><span class="a-item__t"><b>${o.number}, ${o.total_text}</b><small>${things(o)}</small></span><span class="a-item__s"><${OTag} o=${o} /></span></a></li>`)}</ul></section>`}</div>
    <aside><${Card} title="Карточка"><${Field} f=${f} k="name" label="Имя" maxlength="80" /><${Field} f=${f} k="phone" phone label="Телефон" /><${Field} f=${f} k="email" type="email" label="Почта" /><${Field} f=${f} k="note" area label="Заметка для своих" hint="Видят вы и мастера. Клиент не видит." maxlength="1000" /><${Check} f=${f} k="require_prepay">Записывать только по предоплате<//><${Save} f=${f} onSave=${save} text="Сохранить" /><//>
      <${Card} title="Учёт"><ul class="a-lines"><li><span>Визитов</span><b>${c.visits}</b></li><li><span>Неявок</span><b>${c.no_shows}</b></li>${c.no_shows ? html`<li class="a-lines__z"><button type="button" class="a-link" onClick=${() => zero('no_shows', 'Неявки обнулили.')}>Простить неявки</button></li>` : null}<li><span>Поздних отмен</span><b>${c.late_cancels}</b></li>${c.late_cancels ? html`<li class="a-lines__z"><button type="button" class="a-link" onClick=${() => zero('late_cancels', 'Поздние отмены обнулили.')}>Простить отмены</button></li>` : null}<li><span>С нами с</span><b>${c.since}</b></li></ul><//>
      <button type="button" class="a-link a-link--bad" onClick=${forget}>Удалить данные клиента</button></aside></div>`;
}
function Client({ id }) {
  const d = useLoad('/admin/clients/' + id), c = d.data && !d.busy ? d.data.client : null;
  return html`<${Page} up=${['#/clients', 'Клиенты']} title=${c ? c.name || 'Без имени' : 'Клиент'} actions=${c && html`${c.phone_raw && html`<${Btn} icon="phone" href=${'tel:' + c.phone_raw}>Позвонить<//>`}<${Btn} kind="main" icon="plus" href=${'#/new?client=' + c.id}>Записать<//>`}>${c ? html`<${ClientForm} key=${id} d=${d} />` : html`<${Load} err=${d.err} load=${d.load} />`}<//>`;
}
export const Clients = ({ seg, q }) => (Number(seg[0]) ? html`<${Client} key=${seg[0]} id=${Number(seg[0])} />` : html`<${ClientList} q=${q} />`);
