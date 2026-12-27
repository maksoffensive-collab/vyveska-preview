// Сертификаты: проверить код, продать, отметить оплату, списать, вернуть, напечатать.
import { html, useState, useEffect, useRef, E, cx, api, qs, say, ask, tryDo, useLoad, useStamp, useStore, refresh, useForm, go, Btn, Icon, Page, Card, Load, Empty, Tag, Phone, Note, Side, Tabs, Field, Check, Fold, Wrap } from './lib.js';

const KIND = { active: 'ok', pending: 'wait', used: '', blocked: 'bad', expired: 'bad', refunded: '' };
const rub = E.fmtRub;
const Bar = ({ c }) => html`<span class="a-bar" role="img" aria-label=${`Осталось ${c.balance_text} из ${c.nominal_text}`}><i style=${{ width: Math.round((c.balance / c.nominal) * 100) + '%' }}></i></span>`;

/* ---------- карточка сертификата ---------- */
function Amount({ c, op, title, label, max, yes, start, note, onDone, onBack, done }) {
  const f = useForm({ amount: start ?? '', note: '' });
  const save = async () => { const r = await f.send((v) => api('POST', `/admin/certificates/${c.id}/${op}`, v)); if (r) { say(done(r.certificate)); onDone(r.certificate); } };
  return html`<div class="a-panel"><h3>${title}</h3><${Field} f=${f} k="amount" num suffix="₽" label=${label} hint=${`Можно до ${rub(max)}`} />${note && html`<${Field} f=${f} k="note" label="Почему" maxlength="200" hint="Останется в истории." />`}<div class="a-row a-row--in"><${Btn} kind="main" busy=${f.busy} onClick=${save}>${yes}<//><${Btn} onClick=${onBack}>Назад<//></div></div>`;
}
function CertCard({ id, first, onClose, onChange }) {
  const d = useLoad('/admin/certificates/' + id), [mode, setMode] = useState(''), [busy, setBusy] = useState(false);
  const c = d.data && !d.busy ? d.data.certificate : first;
  if (!c) return html`<${Side} title="Сертификат" onClose=${onClose}><${Load} err=${d.err} load=${d.load} /><//>`;
  const took = (n) => { d.set({ certificate: n }); setMode(''); onChange(n); refresh('counts'); };
  const op = async (k, text, q) => {
    if (q && !(await ask(q))) return;
    setBusy(true); const r = await tryDo(() => api('POST', `/admin/certificates/${c.id}/${k}`, {})); setBusy(false);
    if (r) { say(text); took(r.certificate); }
  };
  const mail = c.buyer && c.buyer.email, used = c.nominal - c.balance, st = c.state;
  const paid = () => op('activate', `Сертификат ${c.code} действует.${mail ? ' Покупателю ушло письмо с кодом.' : ''}`, { title: 'Деньги получены?', text: `${c.nominal_text}. После этого сертификатом можно платить.${mail ? ` Код уйдёт на ${mail}.` : ''}`, yes: 'Да, получили' });
  return html`<${Side} title=${`Сертификат ${c.code}`} onClose=${onClose} head=${html`<h2>${c.code}</h2><${Tag} kind=${KIND[st]}>${c.state_text}<//>`}>
    <div class="a-when"><b>${c.service || (st === 'pending' ? c.nominal_text : c.balance_text)}</b><span>${st === 'active' ? `${used > 0 ? `осталось из ${c.nominal_text}, ` : ''}действует до ${c.valid_text}` : st === 'pending' ? 'ещё не оплачен' : c.state_text.toLowerCase()}</span></div>
    ${st === 'active' && used > 0 && html`<div class="a-gap"><${Bar} c=${c} /></div>`}
    ${!mode && html`<div class="a-acts">${st === 'pending' && html`<${Btn} kind="main" icon="check" busy=${busy} onClick=${paid}>Деньги получили<//>`}${st === 'active' && html`<${Btn} kind="main" icon="check" onClick=${() => setMode('redeem')}>Списать<//>`}
      ${['active', 'pending'].includes(st) && html`<${Btn} icon="print" href=${c.print_url} target="_blank" rel="noopener">Напечатать<//>`}${used > 0 && ['active', 'used', 'expired'].includes(st) && html`<${Btn} icon="undo" onClick=${() => setMode('return')}>Вернуть на него<//>`}
      ${['active', 'pending'].includes(st) && html`<${Btn} icon="x" onClick=${() => op('block', `Сертификат ${c.code} заблокирован.`, { title: st === 'pending' ? 'Отменить заявку?' : 'Заблокировать сертификат?', text: st === 'pending' ? 'Покупатель передумал или не оплатил. Сертификатом нельзя будет заплатить.' : 'Расплатиться им станет нельзя. Разблокировать можно в любой момент.', yes: st === 'pending' ? 'Отменить заявку' : 'Заблокировать', danger: true })}>${st === 'pending' ? 'Отменить заявку' : 'Заблокировать'}<//>`}
      ${st === 'blocked' && html`<${Btn} kind="main" icon="undo" busy=${busy} onClick=${() => op('unblock', `Сертификат ${c.code} снова действует.`)}>Разблокировать<//>`}</div>`}
    ${mode === 'redeem' && html`<${Amount} c=${c} op="redeem" title="Списать с сертификата" label="Сколько списать" max=${c.balance} start=${c.service ? c.balance : ''} yes="Списать" onDone=${took} onBack=${() => setMode('')} done=${(n) => `Списали. На сертификате осталось ${n.balance_text}.`} />`}
    ${mode === 'return' && html`<${Amount} c=${c} op="return" title="Вернуть на сертификат" label="Сколько вернуть" max=${used} yes="Вернуть" note onDone=${took} onBack=${() => setMode('')} done=${(n) => `Вернули. Теперь на сертификате ${n.balance_text}.`} />`}
    ${st === 'active' && !mode && html`<p class="a-sub a-gap">Если клиент платит сертификатом за визит, удобнее закрыть визит в «Записях»: сумма спишется сама.</p>`}
    <section class="a-blk"><h3>Кому и от кого</h3>${c.recipient && (c.recipient.name || c.recipient.from || c.recipient.message) ? html`<dl class="a-dl">${c.recipient.name && html`<div><dt>Кому</dt><dd>${c.recipient.name}</dd></div>`}${c.recipient.from && html`<div><dt>От кого</dt><dd>${c.recipient.from}</dd></div>`}${c.recipient.message && html`<div><dt>Пожелание</dt><dd>${c.recipient.message}</dd></div>`}</dl>` : html`<p class="a-sub">Не указали.</p>`}</section>
    <section class="a-blk"><h3>Покупатель</h3>${c.buyer && (c.buyer.name || c.buyer.phone || c.buyer.email) ? html`<p class="a-blk__n">${c.buyer.name || 'Без имени'}</p>${c.buyer.phone && html`<${Phone} c=${{ phone: c.buyer.phone_text, phone_raw: c.buyer.phone }} />`}${mail && html`<a class="a-tel" href=${'mailto:' + mail}><${Icon} name="mail" size=${18} />${mail}</a>`}` : html`<p class="a-sub">Не указали.</p>`}</section>
    <${Fold} title="История"><ul class="a-hist">${(c.ops || []).map((o) => html`<li><small>${o.at} · ${o.who}</small>${o.text}${o.amount_text ? ` ${o.amount_text}` : ''}${o.booking ? html`, <a href=${'#/bookings/' + o.booking}>визит</a>` : ''}${o.note ? `: ${o.note}` : ''}</li>`)}<li><small>${c.created_text}</small>${c.format === 'envelope' ? 'Продали в барбершопе' : 'Оформили на сайте'}</li></ul><//>
    ${st === 'active' && c.balance > 0 && html`<button type="button" class="a-link a-link--bad" onClick=${() => op('refund', `Отметили: вернули ${c.balance_text}. Сертификат больше не действует.`, { title: `Вернуть ${c.balance_text} деньгами?`, text: 'Деньги вы отдаёте сами, на кассе или переводом. Здесь сертификат закроется, и заплатить им будет нельзя.', yes: 'Деньги отдали, закрыть', danger: true })}>Вернуть остаток деньгами</button>`}<//>`;
}

/* ---------- продать ---------- */
function Sell() {
  const st = useStore(), cfg = st.settings.certs;
  const f = useForm({ amount: cfg.nominals[1] || cfg.nominals[0] || cfg.min, to: '', from: '', message: '', buyer_name: '', buyer_phone: '', buyer_email: '', paid: true });
  const v = f.v, own = !cfg.nominals.includes(v.amount), [other, setOther] = useState(own);
  const save = async () => { const r = await f.send((x) => api('POST', '/admin/certificates', x)); if (!r) return; const c = r.certificate; refresh('counts'); say(v.paid ? `Сертификат ${c.code} готов.${v.buyer_email ? ' Письмо с кодом ушло покупателю.' : ''}` : `Сертификат ${c.code} ждёт оплаты.`, { link: [c.print_url, 'Напечатать'] }); go('#/certs/' + c.id); };
  return html`<${Page} up=${['#/certs', 'Сертификаты']} title="Продать сертификат"><div class="a-split"><div>
      <${Card} title="На какую сумму"><${Wrap} f=${f} k="amount" group><div class="a-chips">${cfg.nominals.map((n) => html`<label class=${cx('a-chip a-chip--big', !other && v.amount === n && 'is-on')}><input type="radio" name="amount" checked=${!other && v.amount === n} onChange=${() => { setOther(false); f.set('amount', n); }} />${rub(n)}</label>`)}<label class=${cx('a-chip a-chip--big', other && 'is-on')}><input type="radio" name="amount" checked=${other} onChange=${() => { setOther(true); f.set('amount', ''); }} />Другая</label></div><//>
        ${other && html`<${Field} f=${{ ...f, bad: {} }} k="amount" num suffix="₽" label="Сумма" hint=${`От ${rub(cfg.min)} до ${rub(cfg.max)}`} />`}<//>
      <${Card} title="Что написать на сертификате" sub="Можно оставить пустым и вписать от руки."><div class="a-g2"><${Field} f=${f} k="to" label="Кому" maxlength="40" placeholder="Андрею" /><${Field} f=${f} k="from" label="От кого" maxlength="40" /></div><${Field} f=${f} k="message" area rows="2" label="Пожелание" maxlength="200" /><//>
      <${Card} title="Покупатель" sub="Если оставит почту, сертификат придёт и туда."><div class="a-g3"><${Field} f=${f} k="buyer_name" label="Имя" maxlength="60" /><${Field} f=${f} k="buyer_phone" phone label="Телефон" /><${Field} f=${f} k="buyer_email" type="email" label="Почта" /></div><//></div>
    <aside class="a-sum"><h2>Сертификат</h2><p class="a-total"><span>Сумма</span><b>${v.amount ? rub(v.amount) : '…'}</b></p><p class="a-sub a-gap">Код придумаем сами. Действует ${cfg.valid_months} мес.</p><${Check} f=${f} k="paid">Деньги уже получили<//><${Btn} kind="main" wide busy=${f.busy} onClick=${save}>${v.paid ? 'Выпустить' : 'Выпустить без оплаты'}<//></aside></div><//>`;
}

export function Certs({ seg, q }) {
  const [text, setText] = useState(''), [find, setFind] = useState(''), t = useRef(0), last = useRef(null);
  const d = useLoad(seg[0] === 'new' ? null : '/admin/certificates' + qs({ q: find }));
  useStamp(d.load);
  useEffect(() => { setText(''); setFind(''); }, [q.f]);                  // открыли другую вкладку — прежний поиск уже не нужен
  if (seg[0] === 'new') return html`<${Sell} />`;
  if (d.data) last.current = d.data;
  const all = last.current ? last.current.certificates : [], id = Number(seg[0]) || 0, by = (s) => all.filter((c) => s.includes(c.state));
  const tabs = [{ id: '', title: 'Действуют', list: by(['active']) }, { id: 'pending', title: 'Ждут оплаты', list: by(['pending']) }, { id: 'closed', title: 'Закрытые', list: by(['used', 'blocked', 'expired', 'refunded']) }].map((x) => ({ ...x, n: x.id === 'pending' ? x.list.length : 0 }));
  const cur = tabs.find((x) => x.id === (q.f || '')) || tabs[0], list = find ? all : cur.list, f = q.f ? '?f=' + q.f : '';
  const took = (c) => d.set((x) => ({ certificates: x.certificates.map((y) => (y.id === c.id ? c : y)) }));
  const type = (v) => { setText(v); clearTimeout(t.current); t.current = setTimeout(() => setFind(v.trim()), 300); };
  return html`<${Page} title="Сертификаты" lead="Клиент показал код? Впишите его в поиск: увидите остаток и срок." actions=${html`<${Btn} kind="main" icon="plus" href="#/certs/new">Продать сертификат<//>`}>
    <label class="a-search"><${Icon} name="search" size=${20} /><input type="search" aria-label="Поиск сертификата" placeholder="Код, имя или телефон" value=${text} onInput=${(e) => type(e.target.value)} /></label>
    ${!find && html`<div class="a-gap"><${Tabs} label="Какие сертификаты" items=${tabs} value=${cur.id} onPick=${(k) => go('#/certs' + (k ? '?f=' + k : ''))} /></div>`}
    ${!last.current ? html`<${Load} err=${d.err} load=${d.load} />` : list.length ? html`<ul class="a-items">${list.map((c) => html`<li key=${c.id}><a class="a-item" href=${`#/certs/${c.id}${f}`}><span class="a-item__t"><b class="a-code">${c.code}</b><small>${[c.recipient && c.recipient.name && 'для: ' + c.recipient.name, c.buyer && c.buyer.name && 'от: ' + c.buyer.name].filter(Boolean).join(', ') || c.created_text}</small></span><span class="a-item__w a-item__w--l">${c.service || (c.state === 'active' && c.balance < c.nominal ? `${c.balance_text} из ${c.nominal_text}` : c.nominal_text)}<br /><small>${c.state === 'active' ? 'до ' + c.valid_text : c.created_text}</small></span><span class="a-item__s"><${Tag} kind=${KIND[c.state]}>${c.state === 'active' ? 'Действует' : c.state_text}<//></span></a></li>`)}</ul>`
      : html`<${Empty} icon="gift" title=${find ? 'Такого сертификата нет' : cur.id === 'pending' ? 'Никто не ждёт' : 'Здесь пока пусто'}><p>${find ? 'Проверьте код: четыре цифры, чёрточка, четыре цифры.' : cur.id === 'pending' ? 'Сюда попадают заявки с сайта, пока вы не получили деньги.' : 'Сертификаты с сайта и проданные в барбершопе появятся здесь.'}</p><//>`}
    ${id ? html`<${CertCard} key=${id} id=${id} first=${all.find((c) => c.id === id)} onClose=${() => go('#/certs' + f)} onChange=${took} />` : null}<//>`;
}
