// Страницы по личной ссылке из письма: «Моя запись» (перенести, отменить), «Мой заказ», сертификат для печати. Ссылка — ?t=токен.
import { html, h, render, useState, useEffect, get, post, T, cfg, rule, dur, DayTime, VisitGoods, Said, mine, token, goal } from './ui.js';

const Lost = ({ text }) => html`<div class="sh-card"><p class="sh-big">${text ? T('Ничего не нашли', 'Nothing found') : T('Нужна ссылка из письма', 'You need the link from the email')}</p>${text ? html`<p>${text}</p>` : ''}
  <p class="sh-muted">${text ? T('Откройте ссылку из письма ещё раз или позвоните:', 'Open the link from the email again or call us:') : T('Она открывает именно вашу страницу. Письма нет? Проверьте «Спам» или позвоните:', 'It opens your own page. No email? Check the spam folder or call us:')} <a href=${'tel:' + cfg('phoneRaw')}>${cfg('phone')}</a></p></div>`;
/** Загрузить по токену и показать; пока грузится — строка, нет такого — объяснение. */
function useByToken(path, key) {
  const [d, setD] = useState(null), [err, setErr] = useState(null);     // null — всё хорошо, '' — в адресе нет ключа
  const t = token();
  useEffect(() => { if (!t) setErr(''); else get(`/${path}/${encodeURIComponent(t)}`).then((r) => setD(r[key]), (e) => setErr(e.message)); }, []);
  return [d, setD, err, t];
}
const Wait = () => html`<p class="sh-muted sh-wait">${T('Загружаем…', 'Loading…')}</p>`;

function MyBooking() {
  const [b, setB, err, t] = useByToken('bookings', 'booking');
  const [mode, setMode] = useState('');                              // '' | move | cancel
  const [slot, setSlot] = useState(null);
  const [msg, setMsg] = useState(''), [bad, setBad] = useState(''), [busy, setBusy] = useState(false);
  if (err !== null) return html`<${Lost} text=${err} />`;
  if (!b) return html`<${Wait} />`;
  const act = async (path, body, text) => {
    setBusy(true); setBad('');
    try { const r = await post(`/bookings/${encodeURIComponent(t)}/${path}`, body); setB(r.booking); setMode(''); setSlot(null); setMsg([text, r.note].filter(Boolean).join(' ')); if (path === 'cancel') mine.drop(t); else mine.add(r.booking); goal(path); }
    catch (e) { setBad(e.message); if (e.code === 'slot_taken') { setSlot(null); setMode(''); setTimeout(() => setMode('move')); } } finally { setBusy(false); }
  };
  const over = ['cancelled_client', 'cancelled_shop', 'completed', 'no_show'].includes(b.status);
  return html`<div class="my">
    ${msg && html`<${Said} key=${msg}>${msg}<//>`}
    <div class=${'sh-card' + (over ? ' is-over' : '')}>
      <p class="sh-label">${b.number} · ${b.status_text}</p>
      <p class="sh-big">${b.date_text}, ${b.start}–${b.end}</p>
      ${b.services.map((s) => html`<p>${s.title} <span class="sh-muted">· ${dur(s.duration)}</span></p>`)}
      ${b.master && html`<p>${T('Мастер', 'Barber')}: <b>${b.master.name}</b> <span class="sh-muted">· ${b.master.level_title}</span></p>`}
      <p>${T('Стоимость (предварительно)', 'Price (estimate)')}: <b class="sh-gold">${b.price_text}</b></p>
      ${b.drink_text && html`<p>${T('Напиток', 'Drink')}: ${b.drink_text}</p>`}
      ${b.wish && html`<p>${T('Пожелание', 'Note')}: ${b.wish}</p>`}
      <${VisitGoods} b=${b} />
      <p class="sh-muted">${b.shop.address}</p>
    </div>
    ${bad && html`<${Said} key=${bad} bad=${true}>${bad}<//>`}
    ${over ? html`<p><a class="sh-btn" href=${cfg('bookUrl', '/zapis/')} data-book>${T('Записаться снова', 'Book again')}</a></p>`
      : !b.can_change ? html`<p class="sh-note">${rule('window') ? T(`До визита меньше ${rule('window')}, на сайте запись уже не изменить. Позвоните:`, `There is less than ${rule('window')} left before the visit, so the booking can no longer be changed online. Please call:`) : T('Визит уже начался. Позвоните:', 'The visit has already started. Please call:')} <a href=${'tel:' + b.shop.phone_raw}>${b.shop.phone}</a></p>`
      : mode === '' ? html`<div class="sh-row"><button class="sh-btn" type="button" onClick=${() => { setMode('move'); setMsg(''); }}>${T('Перенести', 'Reschedule')}</button>
          <button class="sh-btn sh-btn--ghost" type="button" onClick=${() => { setMode('cancel'); setMsg(''); }}>${T('Отменить', 'Cancel')}</button>
          <a class="sh-btn sh-btn--ghost" href=${b.ics_url}>${T('В календарь', 'Add to calendar')}</a></div>`
      : mode === 'cancel' ? html`<div class="sh-card"><p class="sh-big">${T('Точно отменить?', 'Cancel the booking?')}</p><p class="sh-muted">${T('Время освободится для других. Записаться снова можно в любой момент.', 'The time will be freed for others. You can book again at any time.')}${b.goods.length ? ' ' + T('Товары к этому визиту вернутся на полку.', 'The products for this visit go back on the shelf.') : ''}</p>
          <div class="sh-row"><button class="sh-btn" type="button" disabled=${busy} onClick=${() => act('cancel', {}, T('Запись отменена. Будем рады видеть вас в другой раз.', 'The booking is cancelled. We hope to see you another time.'))}>${T('Да, отменить', 'Yes, cancel')}</button>
            <button class="sh-btn sh-btn--ghost" type="button" onClick=${() => setMode('')}>${T('Оставить', 'Keep it')}</button></div></div>`
      : html`<div class="sh-card"><p class="sh-big">${T('Новое время', 'New time')}</p>
          <${DayTime} days=${() => get(`/bookings/${encodeURIComponent(t)}/slots`)} slots=${(d) => get(`/bookings/${encodeURIComponent(t)}/slots?date=${d}`)} value=${slot} onPick=${setSlot} />
          <div class="sh-row"><button class="sh-btn" type="button" disabled=${!slot || busy} onClick=${() => act('reschedule', { date: slot.date, start: slot.start }, T('Готово, запись перенесена. Письмо с новым временем уже отправили.', 'Done, the booking is moved. An email with the new time is on its way.'))}>${slot ? `${T('Перенести на', 'Move to')} ${slot.start}` : T('Выберите время', 'Choose a time')}</button>
            <button class="sh-btn sh-btn--ghost" type="button" onClick=${() => { setMode(''); setSlot(null); }}>${T('Не переносить', 'Keep as is')}</button></div></div>`}
  </div>`;
}

function MyOrder() {
  const [o, , err] = useByToken('orders', 'order');
  if (err !== null) return html`<${Lost} text=${err} />`;
  if (!o) return html`<${Wait} />`;
  const fresh = new URLSearchParams(location.search).has('new');
  const steps = [['new', T('Собираем', 'Packing')], ['ready', T('Можно забирать', 'Ready')], ['completed', T('Выдан', 'Picked up')]], at = steps.findIndex(([s]) => s === o.status);
  return html`<div class="my">
    ${fresh && o.status === 'new' && html`<p class="sh-note" role="status">${T('Спасибо! Заказ принят. Сохраните эту страницу: здесь видно, когда он готов.', 'Thank you! The order is placed. Keep this page: it shows when the order is ready.')}</p>`}
    <div class="sh-card"><p class="sh-label">${T('Заказ', 'Order')} ${o.number}</p><p class="sh-big">${o.status_text}</p>
      ${at >= 0 && html`<ol class="my__steps">${steps.map(([s, t], i) => html`<li class=${i <= at ? 'is-on' : ''} aria-current=${i === at ? 'step' : undefined}>${t}</li>`)}</ol>`}
      ${o.items.map((i) => html`<p class="ct__row"><span>${i.title}${i.qty > 1 ? `\u00a0×\u00a0${i.qty}` : ''}</span><span>${i.sum_text}</span></p>`)}
      ${o.discount_text && html`<p class="ct__row sh-gold"><span>${T('Скидка', 'Discount')} ${o.promo_code}</span><span>${o.discount_text}</span></p>`}
      <p class="ct__row ct__row--all"><span>${T('К оплате', 'To pay')}</span><b>${o.total_text}</b></p></div>
    <p class="sh-muted">${o.pickup === 'visit' ? T('Отдадим на визите.', 'We will hand it over at your visit.') : `${T('Забрать:', 'Pick up at:')} ${o.address}.`} ${T('Оплата при получении.', 'Pay on pickup.')} ${T('Вопросы:', 'Questions:')} <a href=${'tel:' + cfg('phoneRaw')}>${cfg('phone')}</a></p></div>`;
}

/** Сертификат: латунная карточка. Та же разметка — в живом превью конструктора (cert.js). */
export const Card = ({ to, from, message, value, code, till, demo }) => html`<div class="gc"><img class="gc__logo" src=${cfg('assets') + 'img/shpil-lockup-current.svg'} alt="Шпиль" width="150" height="48" />
  <p class="gc__kind">${T('Подарочный сертификат', 'Gift card')}</p><p class="gc__sum">${value}</p>
  ${to || from ? html`<p class="gc__to">${to && html`${T('Кому:', 'For:')} <b>${to}</b>`}${to && from ? ' · ' : ''}${from && html`${to ? T('от', 'from') : T('От', 'From')} <b>${from}</b>`}</p>`
    : demo && html`<p class="gc__to is-demo">${T('Кому:', 'For:')} <b>${T('Михаилу', 'Michael')}</b> · ${T('от', 'from')} <b>${T('Анны', 'Anna')}</b></p>`}
  ${message && html`<p class="gc__msg">${message}</p>`}<p class="gc__foot"><span>${code || T('ШПЛ-••••-••••', 'SHPL-••••-••••')}</span><span>${till ? `${T('до', 'until')} ${till}` : rule('months')}</span></p></div>`;

function MyCard() {
  const [c, , err] = useByToken('certificates', 'certificate');
  if (err !== null) return html`<${Lost} text=${err} />`;
  if (!c) return html`<${Wait} />`;
  const paid = c.status === 'active';
  return html`<div class="my my--card">
    ${new URLSearchParams(location.search).has('new') && html`<p class="sh-note sh-noprint" role="status">${T('Спасибо! Сертификат создан.', 'Thank you! The gift card is created.')}</p>`}
    <${Card} to=${c.to} from=${c.from} message=${c.message} value=${c.nominal_text} code=${c.code} till=${c.valid_till_num} />
    <div class="sh-noprint">${!paid && html`<p class="sh-note">${T(`Сертификат заработает после оплаты. Оплатить можно в барбершопе: назовите код ${c.code}.`, `The gift card is active once it is paid for. You can pay at the barbershop: just give the code ${c.code}.`)}</p>`}
      ${paid && html`<p>${T('Остаток', 'Balance')}: <b class="sh-gold">${c.balance_text}</b></p>`}
      <p class="sh-row"><button class="sh-btn" type="button" onClick=${() => print()}>${T('Распечатать', 'Print')}</button><a class="sh-btn sh-btn--ghost" href=${cfg('bookUrl', '/zapis/')} data-book>${T('Записаться', 'Book')}</a></p>
      <p class="sh-muted">${T('Код назовите при записи или на месте. Не успеете за срок, вернём остаток по заявлению.', 'Give the code when you book or at the barbershop. If it expires, we refund the balance on request.')}</p></div></div>`;
}
const at = (View) => (el) => { el.textContent = ''; render(h(View), el); };
export const booking = at(MyBooking), order = at(MyOrder), card = at(MyCard);
