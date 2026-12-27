// Главная: кто ждёт ответа, сегодняшний день по мастерам, что осталось до запуска, плитки разделов.
import { html, useState, E, cx, count, api, say, tryDo, useLoad, useStamp, useStore, useTick, put, dayFull, nowMin, Btn, Icon, Card, Page, Load, Face, Phone } from './lib.js';
import { isOpen, isGone, isLate, isNew, needsClose, mark, who } from './visit.js';

/** Когда мастер ещё свободен сегодня: промежутки от получаса. */
export function freeOf(m, day, from = 0) {
  const busy = [...day.bookings.filter((b) => b.master_id === m.id && !isGone(b)).map((b) => [b.start_min, b.end_min]), ...day.blocks.filter((x) => x.master_id === m.id).map((x) => [x.start_min, x.end_min])];
  return E.subtract(E.intersect(m.work, [[from, 1440]]), busy).filter(([a, b]) => b - a >= 30);
}
const span = (iv) => iv.map(([a, b]) => E.hhmm(a) + '–' + E.hhmm(b)).join(', ');

/* ---------- ждут вас ---------- */
function Wait({ list, gone }) {
  const st = useStore();
  const b = list.kind === 'confirm' || list.kind === 'open' ? list.booking : null;
  const r = list.request, o = list.order;
  const [busy, setBusy] = useState(false);
  const run = async (fn) => { setBusy(true); const x = await fn(); setBusy(false); if (x) gone(); };
  if (b) {
    const title = list.kind === 'confirm' ? 'Позвоните и подтвердите' : 'Визит прошёл. Клиент приходил?';
    return html`<li class="a-wait"><span class="a-wait__i"><${Icon} name=${list.kind === 'confirm' ? 'phone' : 'clock'} /></span><div class="a-wait__t"><b>${title}</b><p><a href=${'#/bookings/' + b.id}>${who(b)}</a>, ${E.fmtDate(b.date)} в ${b.start}, ${b.what.toLowerCase()}${b.master ? ', ' + b.master.name : ''}</p>${list.kind === 'confirm' && html`<${Phone} c=${b.client} />`}</div>
      <div class="a-wait__a">${list.kind === 'confirm' ? html`<${Btn} kind="main" small busy=${busy} onClick=${() => run(() => mark(b, 'confirmed'))}>Подтвердить<//><${Btn} small href=${'#/bookings/' + b.id}>Открыть<//>`
        : html`<${Btn} kind="main" small busy=${busy} onClick=${() => (needsClose(b) ? (location.hash = '#/bookings/' + b.id) : run(() => mark(b, 'completed', gone)))}>Пришёл<//><${Btn} small busy=${busy} onClick=${() => run(() => mark(b, 'no_show', gone))}>Не пришёл<//>`}</div></li>`;
  }
  if (r) {
    const patch = (body, text) => run(async () => { const x = await tryDo(() => api('PATCH', '/admin/requests/' + r.id, body)); if (x) { say(text); if (x.note) say(x.note, { bad: true }); } return x; });
    const off = r.kind === 'dayoff';
    return html`<li class="a-wait"><span class="a-wait__i"><${Icon} name=${off ? 'cal' : r.kind === 'callback' ? 'phone' : 'msg'} /></span><div class="a-wait__t"><b>${off ? `${r.name} просит выходной` : r.kind === 'callback' ? 'Просит перезвонить' : 'Вопрос с сайта'}</b><p>${off ? r.message : html`${r.name}${r.message ? ': ' + r.message : ''}`}</p>${!off && html`<${Phone} c=${r} />${!r.phone_raw && r.email && html`<a class="a-tel" href=${'mailto:' + r.email}><${Icon} name="mail" size=${18} />${r.email}</a>`}`}</div>
      <div class="a-wait__a">${off ? html`<${Btn} kind="main" small busy=${busy} onClick=${() => patch({ allow: true }, `Выходной в графике. ${r.name} получит письмо.`)}>Разрешить<//><${Btn} small busy=${busy} onClick=${() => patch({ allow: false }, `Отказали. ${r.name} получит письмо.`)}>Отказать<//>` : html`<${Btn} kind="main" small busy=${busy} onClick=${() => patch({ done: true }, 'Отметили: ответили.')}>Ответили<//>`}</div></li>`;
  }
  const pack = () => run(async () => { const x = await tryDo(() => api('PATCH', '/admin/orders/' + o.id, { status: 'ready' })); if (x) say('Заказ собран.' + (o.client && o.client.email ? ' Клиенту ушло письмо.' : ' Почты нет: позвоните клиенту.')); return x; });
  return html`<li class="a-wait"><span class="a-wait__i"><${Icon} name="bag" /></span><div class="a-wait__t"><b>Соберите заказ ${o.number}</b><p>${o.items.map((i) => i.title + (i.qty > 1 ? `\u00a0×\u00a0${i.qty}` : '')).join(', ')}, ${o.total_text}. ${o.visit ? `Заберёт на визите ${o.visit.text}.` : `Заберёт ${(o.client || {}).name || 'клиент'} в барбершопе.`}</p></div>
    <div class="a-wait__a"><${Btn} kind="main" small busy=${busy} onClick=${pack}>Собран<//><${Btn} small href=${'#/orders/' + o.id}>Открыть<//></div></li>`;
}

/* ---------- сегодня ---------- */
function MasterDay({ m, day }) {
  const now = nowMin();
  const all = day.bookings.filter((b) => b.master_id === m.id && !isGone(b));
  const past = all.filter((b) => !isOpen(b)), next = all.filter(isOpen);
  const free = freeOf(m, day, Math.ceil(now / 15) * 15);
  return html`<div class=${cx('a-md', !m.work.length && !all.length && 'is-off')}><header role="none"><${Face} m=${m} size=${52} /><div><b>${m.name}</b><small>${m.work.length ? span(m.work.length > 1 ? [[m.work[0][0], m.work[m.work.length - 1][1]]] : m.work) : m.off}</small></div></header>
    ${next.length ? html`<ul>${next.map((b) => html`<li key=${b.id}><a href=${'#/bookings/' + b.id} class=${cx('a-line', isLate(b) && 'is-wait', b.status !== 'confirmed' && 'is-wait', b.start_min <= now && b.end_min > now && 'is-now')}><time>${b.start}</time><span><b>${who(b)}${isNew(b) ? html`<i title="Первый раз">новый</i>` : null}</b><small>${b.what}</small></span></a></li>`)}</ul>` : m.work.length ? html`<p class="a-sub">${all.length ? 'Больше записей нет.' : 'Записей пока нет.'}</p>` : null}
    ${past.length > 0 && html`<p class="a-md__p"><${Icon} name="check" size=${16} />${count(past.length, 'визит закрыт', 'визита закрыто', 'визитов закрыто')}</p>`}
    ${free.length > 0 && html`<div class="a-md__f"><span>Свободно</span>${free.slice(0, 4).map(([a, b]) => html`<a href=${`#/new?master=${m.id}&date=${day.date}&start=${E.hhmm(a)}`}>${E.hhmm(a)}–${E.hhmm(b)}</a>`)}</div>`}</div>`;
}

/* ---------- плитки ---------- */
function Tiles() {
  const st = useStore(), c = st.counts, pub = (l) => l.filter((x) => x.status === 'publish');
  const n = (k, one, few, many, zero) => (c[k] ? count(c[k], one, few, many) : zero);
  const groups = [
    ['Каждый день', [['#/bookings', 'cal', 'Записи', 'Журнал по мастерам'], ['#/new', 'plus', 'Записать клиента', 'По звонку или с улицы'], ['#/orders', 'bag', 'Заказы', n('orders', 'новый', 'новых', 'новых', 'Новых нет')], ['#/certs', 'gift', 'Сертификаты', n('certs', 'ждёт оплаты', 'ждут оплаты', 'ждут оплаты', 'Продать или списать')]]],
    ['Сайт', [['#/services', 'scissors', 'Услуги и цены', `${count(pub(st.services).length, 'услуга', 'услуги', 'услуг')} на сайте`], ['#/masters', 'chair', 'Мастера и график', pub(st.masters).map((m) => m.name).join(', ')], ['#/products', 'jar', 'Товары', 'Цены и остатки'], ['#/promos', 'percent', 'Промокоды', 'Скидки и условия'], ['#/texts', 'text', 'Тексты', 'Нажмите на текст и поправьте'], ['#/gallery', 'image', 'Фото', 'Работы и зал']]],
    ['Настройки', [['#/contacts', 'pin', 'Контакты и часы', 'Адрес, телефон, праздники'], ['#/settings', 'sliders', 'Правила записи', 'Шаг, отмена, предоплата'], ['#/letters', 'mail', 'Письма клиентам', 'Что приходит после записи'], ['#/notify', 'bell', 'Уведомления', c.failed ? count(c.failed, 'письмо не дошло', 'письма не дошли', 'писем не дошло') : 'Почта, Telegram, MAX']]],
  ];
  return html`<div class="a-tiles">${groups.map(([t, list]) => html`<section><h2>${t}</h2><div>${list.map(([href, icon, title, sub]) => html`<a class="a-tile" href=${href}><${Icon} name=${icon} size=${26} /><b>${title}</b><small>${sub}</small></a>`)}</div></section>`)}</div>`;
}

function Start({ list }) {
  const done = list.filter((x) => x.done).length;
  if (done === list.length) return null;
  return html`<${Card} class="a-start" title=${`Перед запуском: готово ${done} из ${list.length}`} act=${html`<span class="a-bar" role="img" aria-label=${`${done} из ${list.length}`}><i style=${{ width: Math.round((done / list.length) * 100) + '%' }}></i></span>`}><ul>${list.map((x) => html`<li class=${x.done ? 'is-done' : ''}><span class="a-start__c">${x.done && html`<${Icon} name="check" size=${16} />`}</span>${x.done ? html`<b>${x.title}</b>` : html`<a href=${x.link}><b>${x.title}</b><small>${x.hint}</small></a>`}</li>`)}</ul><//>`;
}

export function Home() {
  const st = useStore();
  const d = useLoad('/admin/home');
  useStamp(d.load); useTick(60000);
  const again = () => { d.load(true).then((r) => r && put({ counts: r.counts })); };
  const x = d.data;
  return html`<${Page} class="a-home" title=${dayFull(st.today)} actions=${html`<${Btn} kind="main" icon="plus" href="#/new">Записать клиента<//>`}>
    ${!x ? html`<${Load} err=${d.err} load=${d.load} rows=${5} />` : html`
      ${x.wait.length > 0 && html`<${Card} class="a-waits" title="Ждут вас"><ul>${x.wait.map((w) => html`<${Wait} key=${w.kind + (w.booking || w.request || w.order).id} list=${w} gone=${again} />`)}</ul><//>`}
      <${Card} title="Сегодня" act=${html`<a class="a-link" href="#/bookings">Весь журнал</a>`}>${x.day.shop.length ? null : html`<p class="a-sub">Барбершоп сегодня закрыт.</p>`}<div class="a-mds">${x.day.masters.map((m) => html`<${MasterDay} key=${m.id} m=${m} day=${x.day} />`)}</div>${!x.day.masters.length && html`<p>Мастеров пока нет. <a href="#/masters/new">Добавить первого</a></p>`}<//>
      <${Start} list=${x.checklist} />`}
    ${(x || d.err) && html`<${Tiles} />`}<//>`;   // плитки — вместе с днём: раньше они появлялись первыми и уезжали вниз из-под пальца
}
