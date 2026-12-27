// Промокоды: скидка словами, условия, сколько раз использовали, живая карточка с сайта.
import { html, useState, useEffect, E, cx, plural, count, api, say, ask, tryDo, useLoad, useStore, useForm, go, CFG, Btn, Icon, Page, Card, Load, Empty, Switch, Field, Choice, Check, Wrap, Times, Fold, Save, Preview } from './lib.js';

const rub = E.fmtRub, WD = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
const val = (p) => (p.type === 'percent' ? `−${p.value || 0}%` : `−${rub(p.value || 0)}`);

function List({ d }) {
  const all = d.data ? d.data.promos : null;
  const flip = async (p, on) => { const r = await tryDo(() => api('PATCH', '/admin/promos/' + p.id, { active: on })); if (r) { d.set(r); say(on ? `${p.code} снова работает.` : `${p.code} выключили: на сайте не видно, скидку не даёт.`, { undo: () => flip(p, !on) }); } };
  return html`<${Page} title="Промокоды" lead="Клиент вписывает код при записи или в корзине, скидка считается сама." actions=${html`<${Btn} kind="main" icon="plus" href="#/promos/new">Добавить промокод<//>`}>
    ${!all ? html`<${Load} err=${d.err} load=${d.load} />` : all.length ? html`<ul class="a-promos">${all.map((p) => html`<li key=${p.id} class=${p.active ? '' : 'is-hidden'}><b class="a-promos__v">${val(p)}</b><div><h2><a href=${'#/promos/' + p.id}>${p.code}</a></h2><p>${p.text_ru || 'Без текста: на сайте не показывается, но код работает.'}</p><p class="a-sub">${p.where}</p></div><p class="a-promos__n">${p.uses ? html`<b>${p.uses}</b> ${plural(p.uses, 'раз', 'раза', 'раз')} использовали` : 'Пока не использовали'}</p><${Switch} on=${p.active} text=${p.active ? 'Работает' : 'Выключен'} label=${`Промокод ${p.code}`} onChange=${(x) => flip(p, x)} /></li>`)}</ul>`
      : html`<${Empty} icon="percent" title="Промокодов пока нет"><p>Например: скидка 20% на первое посещение.</p><${Btn} kind="main" icon="plus" href="#/promos/new">Добавить промокод<//><//>`}<//>`;
}

/** Условие, которое включают галочкой: пока выключено, поле не мешает. */
const Cond = ({ on, set, title, children }) => html`<div class=${cx('a-cond', on && 'is-on')}><label><input type="checkbox" checked=${on} onChange=${(e) => set(e.target.checked)} /><span>${title}</span></label>${on && children ? html`<div class="a-cond__b">${children}</div>` : null}</div>`;

function Form({ p, d }) {
  const st = useStore();
  const f = useForm({ code: '', active: true, type: 'percent', value: '', applies_to: 'services', text_ru: '', text_en: '', min_amount: '', max_uses_total: '', max_uses_per_phone: '', time_from: null, time_to: null, valid_from: '', valid_to: '', weekdays: [], first_visit_only: false, sort: d.data.promos.length + 1, ...(p || {}) });
  const v = f.v, put = (o) => Object.entries(o).forEach(([k, x]) => f.set(k, x));
  const save = async () => { const { uses, where, ...x } = v; const r = await f.send(() => api(p ? 'PUT' : 'POST', '/admin/promos' + (p ? '/' + p.id : ''), x)); if (!r) return; await d.load(true); say(`Промокод ${r.promo.code} сохранили.`, r.promo.active && r.promo.text_ru ? { link: [st.pages.offers.ru, 'Посмотреть'] } : {}); go('#/promos'); };
  const del = async () => { if (!(await ask({ title: `Удалить промокод ${p.code}?`, text: `Код перестанет работать, счётчик использований пропадёт. Если нужно просто прекратить скидку, лучше выключите его.`, yes: 'Удалить', danger: true }))) return; const r = await tryDo(() => api('DELETE', '/admin/promos/' + p.id)); if (r) { f.reset(); say(`Промокод ${p.code} удалили.`); go('#/promos'); await d.load(true); } };
  // пример на настоящей услуге: видно, что скидка считается как задумано
  const s = st.services.find((x) => x.status === 'publish' && Object.values(x.prices).some((n) => n)), price = s ? Object.values(s.prices).find((n) => n) : 0;
  const goods = v.applies_to === 'products', base = goods ? 2000 : price, ex = base && v.value ? E.quote({ items: [{ kind: goods ? 'product' : 'service', price: base, qty: 1 }], promo: { code: 'X', active: true, type: v.type, value: Number(v.value), applies_to: v.applies_to }, ctx: { at: st.now } }) : null;
  const row = (CFG.site.tpl.promos.match(/<ul class="of">[\s\S]*<\/ul>/) || [''])[0];
  const ctx = { items: [{ value: val(v), text: v.text_ru || 'Напишите, за что скидка.', code: v.code || 'КОД', goods, book: '#' }] };
  const wd = v.weekdays || [];
  return html`<${Page} up=${['#/promos', 'Промокоды']} title=${p ? p.code : 'Новый промокод'}><div class="a-split"><div>
      <${Card}><div class="a-g2"><${Field} f=${f} k="code" label="Код" req maxlength="40" placeholder="ЗНАКОМСТВО" hint="Большие и маленькие буквы для нас одинаковы." onInput=${(x) => f.set('code', x.toUpperCase().replace(/\s/g, ''))} />
          <div class="a-f a-worth"><span class="a-f__l">Скидка<i> *</i></span><div><${Field} f=${f} k="value" num aria-label="Скидка" /><${Choice} f=${f} k="type" options=${[{ id: 'percent', title: '%' }, { id: 'fixed', title: '₽' }]} /></div></div></div>
        <${Choice} f=${f} k="applies_to" label="На что" options=${[{ id: 'services', title: 'Услуги' }, { id: 'products', title: 'Товары' }, { id: 'all', title: 'Всё' }]} />
        <${Field} f=${f} k="text_ru" area rows="2" label="Текст на сайте" maxlength="300" hint="Одной фразой: за что скидка. Пусто: на сайте не покажем, но код будет работать." placeholder="Первый раз у нас? Скидка на любую стрижку." />
        ${ex && html`<p class="a-sub">Например: ${goods ? 'товары на' : s.title + ','} ${rub(base)} → <b>${rub(ex.total)}</b></p>`}<//>
      <${Card} title="Условия" sub="Отметьте только нужные. Без условий код работает всегда и для всех.">
        <${Cond} title="Только на первое посещение" on=${!!v.first_visit_only} set=${(x) => f.set('first_visit_only', x)} />
        <${Cond} title="Ограничить для одного человека" on=${v.max_uses_per_phone !== '' && v.max_uses_per_phone != null} set=${(x) => f.set('max_uses_per_phone', x ? 1 : '')}><${Field} f=${f} k="max_uses_per_phone" num label="Сколько раз" hint="Считаем по номеру телефона." /><//>
        <${Cond} title="В определённые дни недели" on=${wd.length > 0} set=${(x) => f.set('weekdays', x ? [1, 2, 3, 4] : [])}><div class="a-chips">${WD.map((t, i) => html`<label class=${cx('a-chip', wd.includes(i + 1) && 'is-on')}><input type="checkbox" checked=${wd.includes(i + 1)} onChange=${() => f.set('weekdays', wd.includes(i + 1) ? wd.filter((y) => y !== i + 1) : [...wd, i + 1].sort())} />${t}</label>`)}</div><//>
        <${Cond} title="В определённые часы" on=${v.time_to != null && v.time_to !== ''} set=${(x) => put(x ? { time_from: 600, time_to: 960 } : { time_from: null, time_to: null })}><${Wrap} f=${f} k="time_to"><${Times} value=${[v.time_from || 0, v.time_to || 960]} label="Часы скидки" onChange=${([a, b]) => put({ time_from: a, time_to: b })} /><//><//>
        <${Cond} title="От суммы" on=${v.min_amount !== '' && v.min_amount != null} set=${(x) => f.set('min_amount', x ? 3000 : '')}><${Field} f=${f} k="min_amount" num suffix="₽" label="Не меньше" /><//>
        <${Cond} title="Только в эти даты" on=${!!(v.valid_from || v.valid_to)} set=${(x) => put(x ? { valid_from: st.today, valid_to: E.addDays(st.today, 30) } : { valid_from: '', valid_to: '' })}><div class="a-g2"><${Field} f=${f} k="valid_from" type="date" label="С какого числа" /><${Field} f=${f} k="valid_to" type="date" label="По какое включительно" /></div><//>
        <${Cond} title="Всего не больше" on=${v.max_uses_total !== '' && v.max_uses_total != null} set=${(x) => f.set('max_uses_total', x ? 50 : '')}><${Field} f=${f} k="max_uses_total" num label="Сколько раз всего" hint=${p && p.uses ? `Уже использовали: ${p.uses}.` : ''} /><//><//>
      <${Fold} title="На английском" hint=${v.text_en ? '' : 'пусто: на английской странице будет русский текст'}><${Field} f=${f} k="text_en" area rows="2" label="Текст на английской странице" maxlength="300" /><//>
      <${Check} f=${f} k="active">Промокод работает<//>
      <${Save} f=${f} onSave=${save} text="Сохранить промокод" extra=${p && html`<button type="button" class="a-link a-link--bad" onClick=${del}>Удалить</button>`} /></div>
    <aside><${Preview} tpl=${'<div class="sh-wrap">' + row + '</div>'} ctx=${ctx} note="Строка на странице «Акции» и на главной." /></aside></div><//>`;
}

export function Promos({ seg }) {
  const d = useLoad('/admin/promos');
  if (!seg[0]) return html`<${List} d=${d} />`;
  const up = ['#/promos', 'Промокоды'];
  if (!d.data) return html`<${Page} up=${up} title="Промокод"><${Load} err=${d.err} load=${d.load} /><//>`;
  if (seg[0] === 'new') return html`<${Form} key="new" d=${d} />`;
  const p = d.data.promos.find((x) => x.id === Number(seg[0]));
  return p ? html`<${Form} key=${p.id} p=${p} d=${d} />` : html`<${Page} up=${up} title="Промокод не найден"><${Empty} icon="percent" title="Такого промокода нет"><p>Возможно, его уже удалили.</p><//><//>`;
}
