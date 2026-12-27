// Подарочный сертификат (BRIEF 9): конструктор с живой карточкой, проверка остатка. Оплата в барбершопе или через Робокассу, если она включена.
import { html, h, render, useState, useEffect, get, T, cfg, rub, check, errors, useForm, Field, Consent, Chips, goal } from './ui.js';
import { Card } from './manage.js';

function Maker() {
  const [cat, setCat] = useState(null);
  const C = cfg('certs', { min: 2000, max: 30000, nominals: [3000, 5000, 10000] });
  const f = useForm({ kind: 'amount', amount: C.nominals[1] || C.nominals[0], own: '', service_id: 0, level: 'barber', to: '', from: '', message: '', format: 'email', buyer_name: '', buyer_phone: '', buyer_email: '', consent: false });
  useEffect(() => { get('/catalog').then((r) => { setCat(r); const s = r.services.find((x) => x.popular) || r.services[0]; if (s) f.put('service_id', s.id); }, () => {}); }, []);
  const v = f.form, svc = cat && cat.services.find((s) => s.id === +v.service_id);
  const levels = svc ? Object.keys(cat.levels).filter((l) => svc.prices[l] != null) : [];
  const level = levels.includes(v.level) ? v.level : levels[0];
  const sum = v.kind === 'amount' ? (v.amount === 'own' ? parseInt(String(v.own).replace(/\D/g, ''), 10) || 0 : v.amount) : svc && level ? svc.prices[level] : 0;
  const submit = async (e) => {
    e.preventDefault();
    const own = v.kind === 'amount' && v.amount === 'own' ? 'own' : 'amount';                 // ошибка суммы — у того поля, где её пишут
    const r = await f.send('/certificates', { ...v, amount: sum, level, service_id: +v.service_id }, errors({
      [own]: v.kind === 'amount' && (sum < C.min || sum > C.max) ? T(`Сумма от ${rub(C.min)} до ${rub(C.max)}.`, `From ${rub(C.min)} to ${rub(C.max)}.`) : '',
      buyer_name: check.name(v.buyer_name), buyer_phone: check.phone(v.buyer_phone), consent: check.consent(v.consent),
      buyer_email: check.email(v.buyer_email) || (v.format === 'email' && !v.buyer_email ? T('Нужна почта: на неё пришлём сертификат.', 'Enter your email: we will send the gift card there.') : '') }),
      (x) => { if (x.fields.amount) f.setFields({ ...x.fields, amount: '', [own]: x.fields.amount }); });
    if (!r) return;
    goal('certificate');
    location.href = r.pay_url || r.certificate.print_url + '&new=1';
  };
  return html`<form class="gm" onSubmit=${submit} novalidate>
    <div class="sh-form">
      <${Chips} name="kind" value=${v.kind} onPick=${(id) => f.put('kind', id)} options=${[{ id: 'amount', title: T('На сумму', 'An amount') }, { id: 'service', title: T('На услугу', 'A service') }]} />
      ${v.kind === 'amount' ? html`<${Chips} name="amount" legend=${T('Сумма', 'Amount')} value=${v.amount} onPick=${(id) => f.put('amount', id)} options=${[...C.nominals.map((n) => ({ id: n, title: rub(n) })), { id: 'own', title: T('Своя', 'Other') }]} />
          ${v.amount === 'own' && html`<${Field} f=${f} k="own" label=${T(`Своя сумма, от ${rub(C.min)} до ${rub(C.max)}`, `Your amount, ${rub(C.min)} to ${rub(C.max)}`)} inputmode="numeric" maxlength="7" />`}
          ${f.fields.amount && html`<em class="sh-err">${f.fields.amount}</em>`}`
        : html`<label class="sh-f"><span>${T('Услуга', 'Service')}</span><select value=${v.service_id} onChange=${f.set('service_id')}>${cat && cat.cats.map((c) => html`<optgroup label=${c.title}>${cat.services.filter((s) => s.cat && s.cat.id === c.id).map((s) => html`<option value=${s.id}>${s.title}</option>`)}</optgroup>`)}</select>${f.fields.service_id && html`<em class="sh-err">${f.fields.service_id}</em>`}</label>
          <${Chips} name="level" legend=${T('Уровень мастера', 'Barber level')} value=${level} onPick=${(id) => f.put('level', id)} options=${levels.map((l) => ({ id: l, title: `${cat.levels[l]} · ${rub(svc.prices[l])}` }))} />`}
      <div class="sh-two"><${Field} f=${f} k="to" label=${T('Кому', 'For')} maxlength="40" placeholder=${T('Михаилу', 'Michael')} /><${Field} f=${f} k="from" label=${T('От кого', 'From')} maxlength="40" placeholder=${T('Анны', 'Anna')} /></div>
      <${Field} f=${f} k="message" area label=${T('Пожелание', 'Message')} maxlength="200" rows="3" hint=${v.message ? `${v.message.length} / 200` : ''} />
      <${Chips} name="format" legend=${T('Как вручить', 'Delivery')} value=${v.format} onPick=${(id) => f.put('format', id)} options=${[{ id: 'email', title: T('Электронный, пришлём письмом', 'By email') }, { id: 'envelope', title: T('В конверте, заберёте у нас', 'In an envelope, at the barbershop') }]} />
      <h2 class="gm__h">${T('Кто дарит', 'Your details')}</h2>
      <div class="sh-two"><${Field} f=${f} k="buyer_name" label=${T('Имя*', 'Name*')} autocomplete="given-name" maxlength="60" /><${Field} f=${f} k="buyer_phone" label=${T('Телефон*', 'Phone*')} type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" /></div>
      <${Field} f=${f} k="buyer_email" type="email" autocomplete="email" label=${v.format === 'email' ? T('Почта*', 'Email*') : T('Почта', 'Email')} />
      <${Consent} f=${f} />
      ${f.err && html`<p class="sh-errbox" role="alert">${f.err}</p>`}
      <p class="sh-row"><button class="sh-btn" type="submit" disabled=${f.sending}>${f.sending ? T('Создаём…', 'Creating…') : `${T('Оформить', 'Get the gift card')}${sum ? ' · ' + rub(sum) : ''}`}</button></p>
      <p class="sh-muted">${cfg('payOnline') ? T('Дальше откроется страница оплаты.', 'The payment page opens next.') : T('Оплата в барбершопе: картой, по СБП или наличными. После оплаты сертификат сразу работает.', 'Pay at the barbershop by card, SBP or cash. The gift card is active right after that.')}</p>
    </div>
    <aside class="gm__side" aria-hidden="true"><${Card} demo=${true} to=${v.to} from=${v.from} message=${v.message} value=${v.kind === 'service' && svc ? svc.title : sum ? rub(sum) : '…'} /></aside>
  </form>`;
}

function Check() {
  const f = useForm({ code: '' });
  const [r, setR] = useState(null), [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); if (busy) return; setR(null);
    if (!f.form.code.trim()) { f.setFields({ code: T('Введите код с сертификата.', 'Enter the code from the gift card.') }); return; }
    setBusy(true);
    try { setR(await get('/certificates/check?code=' + encodeURIComponent(f.form.code))); f.setFields({}); } catch (x) { f.setFields({ code: x.message }); }
    setBusy(false);
  };
  return html`<form class="gm__check" onSubmit=${go} novalidate><${Field} f=${f} k="code" label=${T('Код сертификата', 'Gift card code')} placeholder=${T('ШПЛ-0000-0000', 'SHPL-0000-0000')} maxlength="20" autocomplete="off" />
    <button class="sh-btn sh-btn--ghost" type="submit" aria-disabled=${busy}>${busy ? T('Проверяем…', 'Checking…') : T('Проверить остаток', 'Check the balance')}</button>
    <div aria-live="polite">${r && html`<p class="sh-note">${r.ok ? html`${T('Остаток', 'Balance')}: <b class="sh-gold">${r.balance_text}</b>, ${T('действует до', 'valid until')} ${r.valid_till_text}.` : r.message}</p>`}</div></form>`;
}
export const mount = (el) => { el.textContent = ''; render(h(Maker), el); };
export const checker = (el) => { el.textContent = ''; render(h(Check), el); };
