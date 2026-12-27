// Корзина и оформление заказа на одном экране (BRIEF 8): товары → получение → контакты → согласие. Цены и наличие каждый раз считает сервер.
import { html, h, render, useState, useEffect, useRef, get, post, T, cfg, rule, rub, plural, check, errors, useForm, Field, PhoneField, Consent, Qty, Icon, cart, mine, promo as saved, goal, EN } from './ui.js';

const PROBLEM = {
  few: (p) => T(`Осталось ${p.stock} шт., количество исправили.`, `Only ${p.stock} left, we corrected the quantity.`),
  out: () => T('Закончился, убрали из заказа.', 'Out of stock, removed from the order.'),
};

function Cart() {
  const [q, setQ] = useState(null);                                  // ответ сервера: строки, скидка, итог
  const [busy, setBusy] = useState(false);                           // сервер ещё считает: суммы на экране от прошлого количества
  const [items, setItems] = useState(cart.items());
  const [notes, setNotes] = useState({});
  const code = useRef('');                                           // применённый промокод
  const [wait, setWait] = useState('');                              // код из «Акций», которому пока не хватает условия
  const [link, setLink] = useState('');
  const visits = mine.list();
  const f = useForm({ name: '', phone: '', email: '', comment: '', promo: '', pickup: 'shop', visit: visits.length ? visits[0].token : '', consent: false });
  const turn = useRef(0), lost = useRef(false);

  const ask = async (promo = code.current || saved.kept()) => {
    const me = ++turn.current, list = cart.items();                  // ответы приходят не по порядку: нужен только последний
    setItems(list); setBusy(list.length > 0);
    if (!list.length) { setQ({ lines: [] }); return; }
    try {
      const r = await post('/cart/quote', { items: list, promo, phone: f.form.phone });
      if (me !== turn.current) return;
      const n = {};
      r.problems.forEach((p) => { if (PROBLEM[p.error]) n[p.id] = PROBLEM[p.error](p); cart.set(p.id, p.error === 'few' ? p.stock : 0); });
      if (r.problems.length) { setItems(cart.items()); setNotes(n); }
      if (promo) { code.current = promo; setWait(''); }
      if (lost.current) { lost.current = false; f.setErr(''); }       // связь вернулась
      setQ(r); setBusy(false);
    } catch (e) {
      if (me !== turn.current) return;
      if (!promo) { lost.current = true; f.setErr(e.message); setBusy(false); return; }
      const own = promo !== saved.kept();                            // набрали сами: ошибка у поля. Пришёл из «Акций»: ждём, пока условие выполнится
      if (own) f.setFields((x) => ({ ...x, promo: e.message })); else { setWait(`${promo}: ${e.message}`); if (!/min_amount|weekday|time/.test(e.code)) saved.drop(); }
      code.current = ''; ask('');
    }
  };
  useEffect(() => { ask(); const on = () => ask(); addEventListener('storage', on); return () => removeEventListener('storage', on); }, []);   // корзину сменили в соседней вкладке
  const change = (id, qty) => { cart.set(id, qty); setNotes((x) => ({ ...x, [id]: '' })); ask(); };
  const apply = () => { const c = f.form.promo.trim(); f.setFields((x) => ({ ...x, promo: '' })); code.current = c; ask(c); };

  const submit = async (e) => {
    e.preventDefault();
    const v = f.form, t = v.pickup === 'visit' ? v.visit || (link.match(/[?&]t=([\w-]+)/) || [])[1] || '' : '';
    const r = await f.send('/orders', { items: cart.items(), name: v.name, phone: v.phone, email: v.email, comment: v.comment, promo: code.current, pickup: v.pickup, booking_token: t, consent: v.consent },
      errors({ name: check.name(v.name), phone: check.phone(v.phone), email: check.email(v.email), consent: check.consent(v.consent),
        pickup: v.pickup === 'visit' && !t ? T('Вставьте ссылку из письма о записи или выберите «Заберу в барбершопе».', 'Paste the link from your booking email or choose pickup at the barbershop.') : '' }),
      (x) => { if (x.code === 'stock') ask(); });
    if (!r) return;
    cart.clear(); saved.drop(); goal('order');
    location.href = r.order.manage_url + '&new=1';
  };

  if (!q) return html`<p class=${f.err ? 'sh-muted' : 'sh-muted sh-wait'}>${f.err || T('Считаем корзину…', 'Loading the cart…')}</p>`;
  const gone = Object.values(notes).filter(Boolean);
  if (!q.lines.length) return html`<div class="ct__empty">${gone.map((x) => html`<p class="sh-note">${x}</p>`)}<p class="sh-big">${T('Корзина пуста', 'Your cart is empty')}</p>
    <p class="sh-muted">${T(`Выберите что-нибудь в магазине: соберём ${rule('ready')}, оплата при получении.`, `Pick something in the shop: ready ${rule('ready')}, pay on pickup.`)}</p><p><a class="sh-btn" href=${cfg('shopUrl', '/magazin/')}>${T('В магазин', 'Go to the shop')}</a></p></div>`;
  const count = items.reduce((a, x) => a + x.qty, 0), v = f.form;

  return html`<form class=${'ct' + (busy ? ' is-busy' : '')} onSubmit=${submit} novalidate>
    <div class="ct__main">
      <section class="ct__lines" aria-label=${T('Товары', 'Products')}>
        ${q.lines.map((l) => html`<div class="ct__line" key=${l.id}>${l.image ? html`<img src=${l.image} alt="" width="96" height="96" loading="lazy" />` : html`<i></i>`}
          <div class="ct__t"><b>${l.title}</b><small>${[l.volume, l.price_text].filter(Boolean).join(' · ')}</small>${notes[l.id] && html`<em class="sh-err">${notes[l.id]}</em>`}</div>
          <${Qty} value=${(items.find((x) => x.id === l.id) || l).qty} onChange=${(n) => change(l.id, n)} label=${l.title} />
          <span class="ct__sum">${l.sum_text}</span>
          <button class="ct__del" type="button" onClick=${() => change(l.id, 0)} aria-label=${T('Убрать: ', 'Remove: ') + l.title}><${Icon} name="x" size="20" /></button></div>`)}
        ${Object.entries(notes).filter(([id, t]) => t && !q.lines.some((l) => l.id === +id)).map(([, t]) => html`<p class="sh-note">${t}</p>`)}
      </section>
      <section><h2>${T('Как получить', 'Pickup')}</h2>
        <div class="sh-picks" role="radiogroup">
          <label class=${'sh-pick' + (v.pickup === 'shop' ? ' is-on' : '')}><input type="radio" name="pickup" checked=${v.pickup === 'shop'} onChange=${() => f.put('pickup', 'shop')} />
            <span><b>${T('Заберу в барбершопе', 'Pick up at the barbershop')}</b><small>${T(`Соберём ${rule('ready')}, храним ${rule('keep')}. ${cfg('address')}.`, `Ready ${rule('ready')}, kept for ${rule('keep')}. ${cfg('address')}.`)}</small></span></label>
          <label class=${'sh-pick' + (v.pickup === 'visit' ? ' is-on' : '')}><input type="radio" name="pickup" checked=${v.pickup === 'visit'} onChange=${() => f.put('pickup', 'visit')} />
            <span><b>${T('Заберу на визите', 'Pick up at my visit')}</b><small>${T('Мастер отдаст заказ, когда вы придёте стричься.', 'Your barber will hand it over at the appointment.')}</small></span></label>
        </div>
        ${v.pickup === 'visit' && (visits.length ? html`<div class="sh-picks">${visits.map((b) => html`<label class=${'sh-pick sh-pick--s' + (v.visit === b.token ? ' is-on' : '')}><input type="radio" name="visit" checked=${v.visit === b.token} onChange=${() => f.put('visit', b.token)} /><span><b>${b.text}</b></span></label>`)}</div>`
          : html`<label class=${'sh-f' + (f.fields.pickup ? ' is-err' : '')}><span>${T('Ссылка из письма о записи', 'The link from your booking email')}</span><input value=${link} onInput=${(e) => { setLink(e.target.value); f.setFields((x) => ({ ...x, pickup: '' })); }} placeholder=${T('…/moya-zapis/?t=…', '…/my-booking/?t=…')} />
              <small>${T('Ещё не записаны?', 'No booking yet?')} <a href=${cfg('bookUrl', '/zapis/')} data-book>${T('Запишитесь', 'Book a visit')}</a>${T(', товары можно добавить прямо в записи.', ', you can add products right there.')}</small></label>`)}
        ${f.fields.pickup && html`<em class="sh-err" id="sh-e-pickup">${f.fields.pickup}</em>`}
      </section>
      <section class="sh-form"><h2>${T('Контакты', 'Your details')}</h2>
        <div class="sh-two"><${Field} f=${f} k="name" label=${T('Имя*', 'Name*')} autocomplete="given-name" maxlength="60" /><${PhoneField} f=${f} /></div>
        <${Field} f=${f} k="email" type="email" autocomplete="email" label=${T('Почта', 'Email')} hint=${T('Напишем, когда заказ будет готов.', 'We will write when the order is ready.')} />
        <${Field} f=${f} k="comment" label=${T('Комментарий', 'Comment')} maxlength="500" />
        <${Consent} f=${f} /></section>
    </div>
    <aside class="ct__side"><div class="sh-card">
      <h2>${T('Итого', 'Total')}</h2>
      <p class="ct__row"><span>${count} ${EN() ? (count === 1 ? 'item' : 'items') : plural(count, 'товар', 'товара', 'товаров')}</span><span>${q.quote.subtotal_text}</span></p>
      ${q.quote.discount_text && html`<p class="ct__row sh-gold"><span>${T('Скидка', 'Discount')} ${code.current.toUpperCase()}</span><span>${q.quote.discount_text}</span></p>`}
      <p class="ct__row ct__row--all"><span>${T('К оплате', 'To pay')}</span><b aria-live="polite">${q.quote.total_text}</b></p>
      <div class="ct__promo"><${Field} f=${f} k="promo" label=${T('Промокод', 'Promo code')} hint=${wait} maxlength="40" autocomplete="off" autocapitalize="characters" onKeyDown=${(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }} />
        <button class="sh-btn sh-btn--ghost" type="button" onClick=${apply} disabled=${!v.promo.trim()}>${T('Применить', 'Apply')}</button></div>
      ${f.err && html`<p class="sh-errbox" role="alert">${f.err}</p>`}
      <button class="sh-btn sh-btn--wide" type="submit" disabled=${f.sending || busy}>${f.sending ? T('Оформляем…', 'Placing…') : T('Оформить заказ', 'Place the order')}</button>
      <p class="sh-muted">${T('Оплата при получении: карта, СБП, наличные.', 'Pay on pickup: card, SBP or cash.')}</p></div></aside>
  </form>`;
}
export const mount = (el) => { el.textContent = ''; render(h(Cart), el); };
