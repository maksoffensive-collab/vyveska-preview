// Мастер онлайн-записи «Шпиля» (BRIEF 7.1): услуги → мастер → дата и время → контакты → готово.
// Окно поверх страницы, на телефоне во весь экран: open({ master, service }). На странице /zapis/ тот же мастер стоит в самой странице: mount(элемент).
// Кнопки [data-book], [data-book-master="id"], [data-book-service="id"] слушает app.js. Без JS они ведут на /zapis/.
import { html, h, render, useState, useEffect, useRef, useMemo, get, post, T, EN, cfg, rule, rub, dur, dayText, check, errors, useForm, Field, PhoneField, Consent, Chips, Qty, DayTime, VisitGoods, Icon, cart, mine, goal } from './ui.js';

const STEPS = ['services', 'master', 'time', 'contacts'];
const TITLE = { services: ['Услуги', 'Services'], master: ['Мастер', 'Barber'], time: ['Дата и время', 'Date & time'], contacts: ['Контакты', 'Your details'] };

function Booking({ preset, onClose, onDone, inline }) {
  const [cat, setCat] = useState(null);
  const [err, setErr] = useState('');
  const [step, setStep] = useState(preset.service && preset.master ? 'time' : preset.service ? 'master' : 'services');
  const [svc, setSvc] = useState(preset.service ? [+preset.service] : []);
  const [master, setMaster] = useState(preset.master ? +preset.master : null);   // null — не выбран, 'any' — любой
  const [nearest, setNearest] = useState(null);
  const [slot, setSlot] = useState(null);
  const [done, setDone] = useState(null);
  const [alt, setAlt] = useState(null);
  const [deal, setDeal] = useState(null);                            // проверенный промокод: скидка и итог
  const [goods, setGoods] = useState({});                            // товары к визиту: { id: сколько }
  const f = useForm({ name: '', phone: '', email: '', wish: '', drink: '', promo: preset.promo || '', cert: '', consent: false });
  const box = useRef(null), first = useRef(true);

  useEffect(() => { get('/catalog').then(setCat, (e) => setErr(e.message)); }, []);
  const steps = useMemo(() => (preset.master ? STEPS.filter((s) => s !== 'master') : STEPS), []);   // мастер выбран заранее — его шаг не нужен
  useEffect(() => {
    if (first.current) { first.current = false; if (inline) return; }
    if (box.current) { box.current.focus({ preventScroll: true }); const b = box.current.querySelector('.bk__body'); if (b) b.scrollTop = 0; if (inline) box.current.scrollIntoView({ block: 'start' }); }
  }, [step, done]);
  useEffect(() => { if (step === 'master' && svc.length) { setNearest(null); get('/nearest?services=' + svc.join(',')).then(setNearest, () => setNearest({ masters: {} })); } }, [step]);

  const list = useMemo(() => (cat ? svc.map((id) => cat.services.find((s) => s.id === id)).filter(Boolean) : []), [cat, svc]);
  const total = list.reduce((a, s) => a + s.duration, 0);
  const names = list.map((s) => s.title.toLowerCase()).join(' + ');
  const priceAt = (level) => list.reduce((a, s) => (a === null || s.prices[level] == null ? null : a + s.prices[level]), 0);
  const who = cat && slot && cat.masters.find((m) => m.id === slot.master_id);
  const price = slot && (slot.price || (who && priceAt(who.level)));
  const chosen = cat && master > 0 && cat.masters.find((m) => m.id === master);
  // услуги, которые делает уже выбранный мастер: остальные ему в запись не поставить
  const offered = cat ? cat.services.filter((s) => !chosen || (chosen.services.includes(s.id) && s.prices[chosen.level] != null)) : [];
  const cost = (s) => (chosen ? rub(s.prices[chosen.level]) : `${T('от', 'from')} ${rub(s.from)}`);

  const go = (to) => { setErr(''); setStep(to); };
  const next = () => go(steps[steps.indexOf(step) + 1]);
  const back = () => go(steps[steps.indexOf(step) - 1]);
  const pick = (v) => { setSlot(v); setDeal(null); };
  const toggle = (id) => { pick(null); setSvc((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= cat.rules.max_services ? cur : [...cur, id])); };
  const choose = (m) => { setMaster(m); pick(null); next(); };

  const tryPromo = async () => {
    setDeal(null);
    if (!f.form.promo.trim() || !who) return;
    try {
      setDeal(await post('/promo/check', { code: f.form.promo, phone: f.form.phone, at: `${slot.date}T${slot.start}`, items: list.map((s) => ({ kind: 'service', id: s.id, price: s.prices[who.level] })) }));
      f.setFields((x) => ({ ...x, promo: '' }));
    } catch (e) { f.setFields((x) => ({ ...x, promo: e.message })); }
  };
  const submit = async (e) => {
    if (e) e.preventDefault();
    setAlt(null);
    const v = f.form, products = Object.entries(goods).filter(([, q]) => q > 0).map(([id, qty]) => ({ id: +id, qty }));
    const r = await f.send('/bookings', { services: svc, master: master || 'any', date: slot.date, start: slot.start, ...v, products },
      errors({ name: check.name(v.name), phone: check.phone(v.phone), email: check.email(v.email), consent: check.consent(v.consent) }),
      (x) => { if (x.code === 'slot_taken') setAlt(x.data.alternative || null); });
    if (!r) return;
    products.forEach((p) => cart.set(p.id, cart.qty(p.id) - p.qty));
    mine.add(r.booking); setDone(r.booking); goal('booking');
    if (onDone) onDone();
  };
  const takeAlt = () => { setSlot({ date: alt.date, start: alt.start, master_id: alt.master_id, price: alt.price || null }); setAlt(null); f.setErr(''); };

  /* ---------- вид ---------- */
  const n = steps.indexOf(step);
  const shell = (body, foot) => html`<div class="bk__panel" ref=${box} tabindex="-1">
    <header class="bk__head">
      ${!done && n > 0 ? html`<button class="bk__round" type="button" onClick=${back} aria-label=${T('Назад', 'Back')}><${Icon} name="back" /></button>` : html`<i></i>`}
      <div class="bk__title"><p class="sh-label">${done ? T('Готово', 'Done') : `${T('Запись', 'Booking')} · ${n + 1}/${steps.length}`}</p>
        <h2 id="bk-title">${done ? (done.status === 'confirmed' ? T('Вы записаны', 'You are booked') : T('Заявка принята', 'Request received')) : TITLE[step][EN() ? 1 : 0]}</h2></div>
      ${inline ? html`<i></i>` : html`<button class="bk__round" type="button" onClick=${onClose} aria-label=${T('Закрыть', 'Close')}><${Icon} name="x" /></button>`}
    </header>
    <div class="bk__body">${body}</div>${foot}</div>`;
  const bar = (left, btn) => html`<div class="bk__bar"><div aria-live="polite">${left}</div>${btn}</div>`;
  const nextBtn = html`<button class="sh-btn" type="button" onClick=${next}>${T('Дальше', 'Next')}</button>`;

  if (!cat) return shell(html`<p class=${err ? 'sh-errbox' : 'sh-muted sh-wait'}>${err || T('Загружаем услуги…', 'Loading…')}</p>`);
  if (done) return shell(html`<${Done} b=${done} />`);

  if (step === 'services') {
    const groups = cat.cats.map((c) => ({ c, items: offered.filter((s) => s.cat && s.cat.id === c.id) })).filter((g) => g.items.length);
    return shell(html`${chosen && html`<p class="bk__who">${T('Мастер', 'Barber')} <b>${chosen.name}</b> · ${chosen.level_title}</p>`}
      ${groups.map((g) => html`<section class="sh-group"><h3>${g.c.title}</h3>
        ${g.items.map((s) => {
          const on = svc.includes(s.id), full = !on && svc.length >= cat.rules.max_services;
          return html`<label class=${'bk__svc' + (on ? ' is-on' : '') + (full ? ' is-off' : '')}><input type="checkbox" checked=${on} disabled=${full} onChange=${() => toggle(s.id)} />
            <span class="bk__svc-t">${s.title}<small>${dur(s.duration)}</small></span><span class="bk__svc-p">${cost(s)}</span></label>`;
        })}</section>`)}`,
    svc.length ? bar(html`<p>${names}</p><p class="sh-muted">${dur(total)} · ${chosen ? rub(priceAt(chosen.level)) : `${T('от', 'from')} ${rub(list.reduce((a, s) => a + s.from, 0))}`}</p>`, nextBtn)
      : bar(html`<p class="sh-muted">${cat.rules.max_services > 1 ? T(`Выберите услугу, можно до ${rule('max')} подряд.`, `Choose a service, up to ${rule('max')} in a row.`) : T('Выберите услугу.', 'Choose a service.')}</p>`));
  }
  if (step === 'master') {
    const can = cat.masters.filter((m) => svc.every((id) => m.services.includes(id)) && priceAt(m.level) !== null);
    const near = (id) => nearest && nearest.masters && nearest.masters[id];
    return shell(html`<div class="bk__masters">
      <button type="button" class=${'bk__m' + (master === 'any' ? ' is-on' : '')} onClick=${() => choose('any')}><span class="bk__m-ph" aria-hidden="true">✦</span>
        <span class="bk__m-t"><b>${T('Любой мастер', 'Any barber')}</b><small>${T('ближайшее свободное время', 'the earliest free time')}</small></span></button>
      ${can.map((m) => html`<button type="button" class=${'bk__m' + (master === m.id ? ' is-on' : '')} onClick=${() => choose(m.id)}>
        ${m.photo ? html`<img class="bk__m-ph" src=${m.photo} alt="" loading="lazy" />` : html`<span class="bk__m-ph" aria-hidden="true">${m.name[0]}</span>`}
        <span class="bk__m-t"><b>${m.name}</b><small>${m.level_title} · ${rub(priceAt(m.level))}</small>
          <small class="sh-gold">${nearest ? (near(m.id) ? T('ближайшее: ', 'next: ') + near(m.id).text : T(`нет окон в ближайшие ${rule('horizon')}`, `no free time in ${rule('horizon')}`)) : '…'}</small></span></button>`)}</div>`);
  }
  if (step === 'time') {
    const q = `services=${svc.join(',')}&master=${master || 'any'}`;
    return shell(html`<p class="bk__who">${names}${chosen ? html` · <b>${chosen.name}</b>` : ''}</p>
      <${DayTime} key=${q} days=${() => get('/days?' + q)} slots=${(d) => get(`/slots?${q}&date=${d}`)} value=${slot} onPick=${pick} />`,
    slot && who && bar(html`<p>${master === 'any' ? T('Вас подстрижёт', 'Your barber is') : T('Мастер', 'Barber')} <b>${who.name}</b> <span class="sh-muted">(${who.level_title})</span></p>
      <p class="sh-muted">${dayText(slot.date)}, ${slot.start} · ${rub(price)}</p>`, nextBtn));
  }
  const goodsSum = Object.values(goods).some((x) => x > 0);
  return shell(html`<form class="sh-form" onSubmit=${submit} novalidate>
      ${f.err && !alt && html`<p class="sh-errbox" role="alert">${f.err}</p>`}
      <div class="bk__sum"><p><b>${dayText(slot.date)}, ${slot.start}</b>${who ? ` · ${who.name}` : ''}</p><p>${names} · ${deal ? html`<s>${rub(price)}</s> <b class="sh-gold">${rub(deal.total)}</b>` : rub(price)}</p></div>
      <${Field} f=${f} k="name" label=${T('Имя*', 'Name*')} autocomplete="given-name" maxlength="60" />
      <${PhoneField} f=${f} />
      <${Field} f=${f} k="email" label=${T('Почта', 'Email')} hint=${T('Пришлём подтверждение и напоминание.', 'For the confirmation and a reminder.')} type="email" autocomplete="email" />
      <${Chips} name="drink" legend=${T('Напиток к приходу', 'A drink on arrival')} value=${f.form.drink} onPick=${(id) => f.put('drink', id)} options=${[{ id: '', title: T('Без напитка', 'No drink') }, ...cat.drinks]} />
      <${Field} f=${f} k="wish" label=${T('Пожелание мастеру', 'A note for the barber')} maxlength="200" placeholder=${T('Например: покороче на висках', 'E.g. shorter on the sides')} />
      <${Goods} goods=${goods} setGoods=${setGoods} any=${goodsSum} open=${!!preset.goods} />
      <div class="sh-two"><${Field} f=${f} k="promo" label=${T('Промокод', 'Promo code')} maxlength="40" autocapitalize="characters" autocomplete="off" onBlur=${tryPromo} hint=${deal ? `${T('Скидка', 'Discount')} ${rub(deal.discount)}` : ''} />
        <${Field} f=${f} k="cert" label=${T('Код сертификата', 'Gift card code')} maxlength="20" autocomplete="off" placeholder=${T('ШПЛ-0000-0000', 'SHPL-0000-0000')} /></div>
      <${Consent} f=${f} />
      <button class="sh-sr" type="submit" tabindex="-1" aria-hidden="true">${T('Записаться', 'Book')}</button>
    </form>`,
  alt ? bar(html`<p class="sh-err" role="alert">${f.err}</p>`, html`<button class="sh-btn" type="button" onClick=${takeAlt}>${T('Выбрать', 'Add')} ${alt.date === slot.date ? '' : dayText(alt.date) + ', '}${alt.start}</button>`)
    : bar(html`<p class="sh-muted">${T('Итоговую стоимость назовёт мастер.', 'The barber confirms the final price.')}</p>`,
      html`<button class="sh-btn" type="button" disabled=${f.sending} onClick=${submit}>${f.sending ? T('Записываем…', 'Booking…') : T('Записаться', 'Book')}</button>`));
}

/** «Добавить товары к визиту»: свёрнутый список (раскрыт, если пришли с карточки товара). То, что уже лежит в корзине, предлагаем первым. */
function Goods({ goods, setGoods, any, open }) {
  const [list, setList] = useState(null);
  const load = (e) => {
    if (!e.target.open || list) return;
    get('/products').then((r) => {
      const inCart = Object.fromEntries(cart.items().map((x) => [x.id, x.qty]));
      const ok = r.products.filter((p) => p.in_stock).sort((a, b) => (inCart[b.id] ? 1 : 0) - (inCart[a.id] ? 1 : 0) || b.popular - a.popular);
      setList(ok); setGoods(Object.fromEntries(ok.filter((p) => inCart[p.id]).map((p) => [p.id, Math.min(inCart[p.id], p.stock)])));
    }, () => setList([]));
  };
  const sum = (list || []).reduce((a, p) => a + p.price * (goods[p.id] || 0), 0);
  return html`<details class="bk__goods" open=${open} onToggle=${load}><summary>${T('Добавить товары к визиту', 'Add products to the visit')}${any && sum ? html` <b class="sh-gold">${rub(sum)}</b>` : ''}</summary>
    <p class="sh-muted">${T('Соберём к вашему приходу, оплата в барбершопе.', 'We will have them ready; pay at the barbershop.')}</p>
    ${list ? list.map((p) => html`<div class="bk__good">${p.image ? html`<img src=${p.image} alt="" loading="lazy" />` : html`<i></i>`}<span>${p.title}<small>${[p.volume, rub(p.price)].filter(Boolean).join(' · ')}</small></span>
      <${Qty} label=${p.title} value=${goods[p.id] || 0} max=${Math.min(10, p.stock)} onChange=${(q) => setGoods((g) => ({ ...g, [p.id]: q }))} /></div>`) : html`<p class="sh-muted">…</p>`}</details>`;
}

/** Карточка записи и что с ней можно сделать дальше. */
function Done({ b }) {
  return html`<div class="sh-card">
      <p class="sh-big">${b.date_text}, ${b.start}–${b.end}</p>
      <p class="sh-muted">${b.number} · ${b.status_text}</p>
      ${b.services.map((s) => html`<p>${s.title} <span class="sh-muted">· ${dur(s.duration)}</span></p>`)}
      ${b.master && html`<p>${T('Мастер', 'Barber')}: <b>${b.master.name}</b> <span class="sh-muted">· ${b.master.level_title}</span></p>`}
      <p>${T('Стоимость (предварительно)', 'Price (estimate)')}: <b class="sh-gold">${b.price_text}</b>${b.discount_text && html` <span class="sh-muted">(${T('скидка', 'discount')} ${b.discount_text})</span>`}</p>
      ${b.drink_text && html`<p>${T('Напиток', 'Drink')}: ${b.drink_text}</p>`}
      <${VisitGoods} b=${b} />
    </div>
    ${b.goods_note && html`<p class="sh-note">${b.goods_note}</p>`}
    ${b.status === 'pending_confirm' && html`<p class="sh-note">${T('Мы позвоним, чтобы подтвердить время. Обычно в течение часа.', 'We will call to confirm the time, usually within an hour.')}</p>`}
    ${b.pay_url && html`<p class="sh-note">${T(`Время держим ${rule('hold')}: за это время нужно внести предоплату.`, `We hold the time for ${rule('hold')} while you pay the deposit.`)}</p><p><a class="sh-btn" href=${b.pay_url}>${T('Внести предоплату', 'Pay the deposit')} ${b.prepay_text}</a></p>`}
    <div class="sh-row"><a class="sh-btn sh-btn--ghost" href=${b.ics_url}>${T('Добавить в календарь', 'Add to calendar')}</a>
      <a class="sh-btn sh-btn--ghost" href=${b.manage_url}>${T('Перенести или отменить', 'Reschedule or cancel')}</a></div>
    <p class="sh-muted">${b.shop.address} · <a href=${`https://yandex.ru/maps/?rtext=~${b.shop.geo.join(',')}&rtt=pd`} target="_blank" rel="noopener">${T('Маршрут', 'Directions')}</a></p>
    <p class="sh-muted">${rule('before') ? T(`Изменить запись на сайте можно не позже чем за ${rule('before')} до визита, потом по телефону ${b.shop.phone}.`, `You can change the booking online up to ${rule('before')} before the visit. After that, please call ${b.shop.phone}.`) : T('Изменить запись на сайте можно в любой момент до визита.', 'You can change the booking online at any time before the visit.')} ${T(`Если опаздываете, ждём до ${rule('late')}.`, `If you are running late, we will wait up to ${rule('late')}.`)}</p>`;
}

/* ---------- окно и страница ---------- */
let dlg = null, last = '', finished = false;
export function open(preset = {}) {
  if (!('HTMLDialogElement' in window)) { location.href = cfg('bookUrl', '/zapis/') + '?' + new URLSearchParams(Object.entries(preset).filter(([, v]) => v)); return; }
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.className = 'bk'; dlg.setAttribute('aria-labelledby', 'bk-title');
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { document.documentElement.classList.remove('sh-lock'); if (finished) { render(null, dlg); last = ''; } });
    document.body.append(dlg);
  }
  // закрыл случайно и открыл снова ту же кнопку — всё, что выбрал и написал, на месте
  const key = JSON.stringify(preset);
  if (key !== last) { render(null, dlg); finished = false; last = key; render(h(Booking, { preset, onClose: () => dlg.close(), onDone: () => { finished = true; } }), dlg); }
  document.documentElement.classList.add('sh-lock');
  dlg.showModal();
  const p = dlg.querySelector('.bk__panel'); if (p) p.focus({ preventScroll: true });
}
export const close = () => dlg && dlg.close();
export function mount(el) {
  const q = new URLSearchParams(location.search);
  el.textContent = '';
  render(h(Booking, { inline: true, preset: { master: q.get('master'), service: q.get('service'), promo: q.get('promo') } }), el);
}
window.shpilBooking = { open, close };
