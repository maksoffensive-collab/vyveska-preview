// Записать клиента: услуги → мастер → время → клиент на одной странице. Открывается пустой или с мастером, днём и временем из журнала.
import { html, useState, useEffect, useRef, E, cx, api, get, qs, go, say, useStore, useForm, dayWord, maskPhone, Btn, Icon, Page, Card, Face, Field, Select, Check, Fold, Note, Tag, count } from './lib.js';
import { ServicePick, SlotPicker } from './visit.js';

/** Телефон с подсказками: набрали три цифры или имя — показываем знакомых клиентов. */
function ClientPick({ f, id }) {
  const [list, setList] = useState([]);
  const [known, setKnown] = useState(null);
  const t = useRef(0);
  const look = (q) => {
    clearTimeout(t.current); setKnown(null);
    const d = q.replace(/\D/g, '').replace(/^[78]/, '');
    if ((/[а-яёa-z]/i.test(q) ? q.trim().length : d.length) < 3) { setList([]); return; }
    t.current = setTimeout(() => get('/admin/clients' + qs({ q: /[а-яёa-z]/i.test(q) ? q.trim() : d, limit: 5 })).then((r) => {
      const same = d.length === 10 && r.clients.find((c) => c.phone_raw === '+7' + d);
      if (same) { take(same); return; }
      setList(r.clients);
    }, () => {}), 250);
  };
  useEffect(() => { if (id) get('/admin/clients/' + id).then(({ client: c }) => { setKnown(c); f.reset({ ...f.v, phone: maskPhone(c.phone_raw), name: c.name, email: c.email || '' }); }, () => {}); }, []);   // пришли из карточки клиента
  const take = (c) => { setKnown(c); setList([]); f.set('phone', maskPhone(c.phone_raw)); f.set('name', c.name); f.set('email', c.email || ''); };
  return html`<div class="a-g2"><div class="a-client"><${Field} f=${f} k="phone" phone label="Телефон" req onInput=${look} />
      ${list.length > 0 && html`<ul class="a-sugg" aria-label="Знакомые клиенты">${list.map((c) => html`<li><button type="button" onClick=${() => take(c)}><b>${c.name || 'Без имени'}</b><small>${c.phone}${c.visits ? ' · ' + count(c.visits, 'визит', 'визита', 'визитов') : ''}</small></button></li>`)}</ul>`}</div>
    <${Field} f=${f} k="name" label="Имя" maxlength="60" onInput=${(v) => !known && look(v)} /></div>
    ${known && html`<div class="a-known"><${Icon} name="check" size=${18} /><span>Знакомый клиент: ${count(known.visits, 'визит', 'визита', 'визитов')}${known.last_visit ? `, последний ${known.last_visit}` : ''}</span>${known.no_shows ? html`<${Tag} kind="bad">${count(known.no_shows, 'неявка', 'неявки', 'неявок')}<//>` : null}</div>${known.note && html`<${Note} icon="pen">${known.note}<//>`}${known.needs_prepay && html`<${Note} kind="wait" icon="warn">Раньше не приходил. Попросите предоплату или предупредите, что ждать не будете.<//>`}`}`;
}

export function NewBooking({ q }) {
  const st = useStore();
  const f = useForm({ services: [], phone: '', name: '', email: '', drink: '', wish: '', comment: '', promo: '', cert: '', consent: false });
  const ms = st.masters.filter((m) => m.status === 'publish');
  const [master, setMaster] = useState(ms.some((m) => m.id === Number(q.master)) ? Number(q.master) : 'any');
  const [slot, setSlot] = useState(q.date && q.start ? { date: q.date, start: q.start, master_id: Number(q.master) || 0, price: 0 } : null);
  const [miss, setMiss] = useState('');
  const ids = f.v.services, list = ids.map((id) => st.services.find((s) => s.id === id)).filter(Boolean);
  const can = (m) => ids.every((id) => m.services.includes(id) && typeof (st.services.find((s) => s.id === id).prices || {})[m.level] === 'number');
  useEffect(() => { if (master !== 'any' && ids.length && !can(ms.find((m) => m.id === master))) { setMiss(ms.find((m) => m.id === master).name + ' это не делает, поэтому выбран любой свободный мастер.'); setMaster('any'); } }, [ids.join()]);
  const mins = list.reduce((a, s) => a + s.duration, 0);
  const m = slot && st.masters.find((x) => x.id === slot.master_id);
  const pick = (s) => { setSlot(s); if (!s && slot && ids.length) setMiss(`На ${E.fmtDate(slot.date)}, ${slot.start} эти услуги не помещаются. Выберите другое время.`); else if (s) setMiss(''); };
  const save = async () => {
    if (!ids.length) { f.setBad({ services: 'Выберите хотя бы одну услугу.' }); document.querySelector('.a-new').scrollIntoView({ behavior: 'smooth' }); return; }
    if (!slot) { setMiss('Выберите время.'); document.getElementById('a-when').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const r = await f.send((v) => api('POST', '/admin/bookings', { ...v, master: slot.master_id || master, date: slot.date, start: slot.start }));
    if (!r) return;
    const b = r.booking;
    say(`Записали: ${b.date_text}, ${b.start}, ${b.master ? b.master.name : ''}.${b.client && b.client.email ? ' Клиенту ушло письмо.' : ''}`, { link: ['#/new', 'Записать ещё'] });
    go('#/bookings/' + b.id);
  };
  const step = (n, title, ok) => html`<span class=${cx('a-step-n', ok && 'is-ok')}>${ok ? html`<${Icon} name="check" size=${16} />` : n}</span>${title}`;
  const phoneOk = !!E.normPhone(f.v.phone);
  return html`<${Page} class="a-new" title="Записать клиента" up=${['#/bookings', 'Записи']}><div class="a-split"><div>
      <${Card} title=${step(1, 'Что делаем', ids.length > 0)}><${ServicePick} value=${ids} onChange=${(x) => f.set('services', x)} level=${master === 'any' ? null : (ms.find((x) => x.id === master) || {}).level} max=${st.settings.booking.max_services} />${f.bad.services && html`<em class="a-f__e is-bad">${f.bad.services}</em>`}<//>
      <${Card} title=${step(2, 'К кому', ids.length > 0)}><div class="a-ms" role="radiogroup" aria-label="Мастер">${[{ id: 'any', title: 'Любой свободный', level_title: 'кто раньше' }, ...ms].map((x) => { const no = x.id !== 'any' && ids.length > 0 && !can(x); return html`<label class=${cx('a-m', master === x.id && 'is-on', no && 'is-off')}><input type="radio" name="master" checked=${master === x.id} disabled=${no} onChange=${() => { setMaster(x.id); setMiss(''); }} />${x.id === 'any' ? html`<span class="a-face"><${Icon} name="users" /></span>` : html`<${Face} m=${x} />`}<span><b>${x.title}</b><small>${no ? 'не делает' : x.level_title}</small></span></label>`; })}</div><//>
      <${Card} title=${step(3, 'Когда', !!slot && ids.length > 0)}><div id="a-when">${miss && html`<${Note} kind="wait" icon="info">${miss}<//>`}<${SlotPicker} key=${master + ids.join()} services=${ids} master=${master} value=${slot} onPick=${pick} first=${(slot && slot.date) || q.date} /></div><//>
      <${Card} title=${step(4, 'Клиент', phoneOk)}><${ClientPick} f=${f} id=${Number(q.client) || 0} />
        <${Fold} title="Почта, напиток, промокод и заметки" hint="Если нужно" open=${!!(f.bad.email || f.bad.promo || f.bad.cert)}><${Field} f=${f} k="email" type="email" label="Почта" hint="На неё придёт подтверждение и напоминание." /><div class="a-g2"><${Select} f=${f} k="drink" label="Напиток к приходу" options=${[{ id: '', title: 'Не нужен' }, ...st.settings.drinks.map((d) => ({ id: d.id, title: d.ru }))]} /><${Field} f=${f} k="wish" label="Пожелание клиента" maxlength="200" /></div>
          <div class="a-g2"><${Field} f=${f} k="promo" label="Промокод" /><${Field} f=${f} k="cert" label="Сертификат" placeholder="ШПЛ-0000-0000" /></div><${Field} f=${f} k="comment" area label="Заметка для своих" hint="Клиент её не увидит." maxlength="500" /><//>
        <${Check} f=${f} k="consent">Клиент согласен, что мы храним его имя и телефон. Спросите вслух, это требование закона.<//><//></div>
    <aside class="a-sum"><h2>Запись</h2><dl><div><dt>Услуги</dt><dd>${list.length ? list.map((s) => html`<span>${s.title}</span>`) : '…'}</dd></div><div><dt>Мастер</dt><dd>${m ? m.name : master === 'any' ? 'любой' : (ms.find((x) => x.id === master) || {}).name}</dd></div><div><dt>Когда</dt><dd>${slot && ids.length ? html`${dayWord(slot.date)}, ${slot.start}${mins ? '–' + E.hhmm(E.nowParts('2000-01-01T' + slot.start + ':00').min + mins) : ''}` : '…'}</dd></div>${mins > 0 && html`<div><dt>Займёт</dt><dd>${E.fmtDur(mins)}</dd></div>`}</dl>
      <p class="a-total"><span>Цена</span><b>${slot && slot.price ? E.fmtRub(slot.price) : '…'}</b></p><${Btn} kind="main" wide busy=${f.busy} onClick=${save}>Записать<//></aside></div><//>`;
}
