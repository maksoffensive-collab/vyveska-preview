// Услуги и цены: цены правятся прямо в списке, внутри услуги — остальное и живой кусок прайса.
import { html, useState, useEffect, E, cx, count, api, say, tryDo, useStore, store, put, refresh, useForm, go, Btn, Icon, Page, Card, Load, Empty, Switch, Tag, Field, Select, Choice, Check, Wrap, Fold, Save, Preview, useSort } from './lib.js';
import { rub, quick, swap, Money, drop, saveOrder, Cats } from './catalog.js';

const DUR = Array.from({ length: 32 }, (_, i) => 15 * (i + 1));

/* ---------- список ---------- */
function Row({ s, lv, i, sort }) {
  const price = (k, n) => quick('services', s.id, { prices: { ...s.prices, [k]: n } }, n === null ? `${lv[k].ru} больше не делает «${s.title}».` : `«${s.title}», ${lv[k].ru.toLowerCase()}: ${rub(n)}. На сайте уже так.`, { prices: s.prices });
  const show = (on) => quick('services', s.id, { status: on ? 'publish' : 'draft' }, on ? `«${s.title}» снова на сайте.` : `«${s.title}» убрали с сайта. Записаться на неё нельзя.`, { status: s.status });
  const on = s.status === 'publish';
  return html`<li class=${cx('a-tb__r', !on && 'is-hidden')} data-row ...${sort.row(i)}>
    <a class="a-tb__t" href=${'#/services/' + s.id}><b>${s.title}</b><small>${E.fmtDur(s.duration)}${!s.online && on ? ', только по звонку' : ''}</small></a>
    <div class="a-tb__p">${Object.keys(lv).map((k) => html`<${Money} key=${k} title=${lv[k].ru} label=${`${s.title}, ${lv[k].ru}: цена`} value=${s.prices[k] ?? null} onSave=${(n) => price(k, n)} />`)}</div>
    <${Switch} on=${on} onChange=${show} label=${`«${s.title}» на сайте`} />${sort.handle(i, s.title)}</li>`;
}
function Group({ c, list, lv }) {
  const sort = useSort(list, (x) => saveOrder('services', x));
  return html`<section class="a-tb a-tb--svc" style=${{ '--lv': Object.keys(lv).length }}><h2>${c.title}</h2><div class="a-tb__box"><div class="a-tb__h" aria-hidden="true"><span>Услуга</span><div class="a-tb__p">${Object.values(lv).map((l) => html`<span>${l.ru}</span>`)}</div><span>На сайте</span><span>Порядок</span></div>
    <ul>${list.map((s, i) => html`<${Row} key=${s.id} s=${s} lv=${lv} i=${i} sort=${sort} />`)}</ul>${c.id ? html`<a class="a-tb__add" href=${'#/services/new?cat=' + c.id}><${Icon} name="plus" size=${18} />Добавить сюда услугу</a>` : null}</div></section>`;
}
function List() {
  const st = useStore(), [cats, setCats] = useState(false);
  const groups = [...st.cats.services, { id: 0, title: 'Без раздела: на сайте не видно' }].map((c) => [c, st.services.filter((s) => (s.cat ? s.cat.id : 0) === c.id)]);
  return html`<${Page} title="Услуги и цены" lead="Нажмите на цену и впишите новую: на сайте она сменится сразу. Пустая цена значит, что мастера этого уровня услугу не делают." actions=${html`<${Btn} onClick=${() => setCats(true)}>Разделы<//><${Btn} kind="main" icon="plus" href="#/services/new">Добавить услугу<//>`}>
    ${st.services.length ? groups.filter(([c, l]) => l.length || c.id).map(([c, l]) => html`<${Group} key=${c.id} c=${c} list=${l} lv=${st.levels} />`) : html`<${Empty} icon="scissors" title="Услуг пока нет"><p>Добавьте первую: название, сколько длится и сколько стоит.</p><${Btn} kind="main" icon="plus" href="#/services/new">Добавить услугу<//><//>`}
    ${cats && html`<${Cats} kind="service-cats" title="Разделы прайса" onClose=${() => setCats(false)} />`}<//>`;
}

/* ---------- одна услуга ---------- */
function Form({ s, cat }) {
  const st = useStore(), lv = st.levels, ms = st.masters;
  const did = s ? ms.filter((m) => m.services.includes(s.id)).map((m) => m.id) : null;
  const f = useForm(s ? { title: s.title, title_en: s.title_en, cat: s.cat ? s.cat.id : '', duration: s.duration, prices: s.prices, desc_ru: s.desc_ru, desc_en: s.desc_en, popular: s.popular, online: s.online, status: s.status, who: did }
    : { title: '', title_en: '', cat: Number(cat) || '', duration: 60, prices: Object.fromEntries(Object.keys(lv).map((k) => [k, null])), desc_ru: '', desc_en: '', popular: false, online: true, status: 'publish', who: ms.filter((m) => m.status === 'publish').map((m) => m.id) });
  const v = f.v, can = (m) => typeof v.prices[m.level] === 'number' && v.prices[m.level] > 0;
  const save = async () => {
    const r = await f.send(async ({ who, ...x }) => {
      const res = await api(s ? 'PUT' : 'POST', '/admin/services' + (s ? '/' + s.id : ''), x), id = res.item.id;
      for (const m of ms) {                                                  // «кто делает» хранится у мастера
        const was = m.services.includes(id), now = who.includes(m.id) && typeof x.prices[m.level] === 'number';
        if (was !== now) swap('masters', (await api('PATCH', '/admin/masters/' + m.id, { services: now ? [...m.services, id] : m.services.filter((y) => y !== id) })).item);
      }
      return res;
    });
    if (!r) return;
    s ? swap('services', r.item) : put({ services: [...store.services, r.item] });
    say(v.status === 'publish' ? 'Сохранили. На сайте уже так.' : 'Сохранили. На сайте услуга скрыта.', v.status === 'publish' ? { link: [st.pages.services.ru, 'Посмотреть'] } : {});
    go('#/services');
  };
  const group = st.cats.services.find((c) => c.id === v.cat);
  const ctx = { cats: [{ slug: 'x', title: group ? group.title : 'Раздел', items: [{ id: 0, title: v.title || 'Название услуги', desc: v.desc_ru, dur: E.fmtDur(v.duration), online: v.online, book: '#', levels: Object.keys(lv).map((k) => ({ level: lv[k].ru, price: v.prices[k] ? rub(v.prices[k]) : '' })) }] }], levels: Object.values(lv).map((l) => l.ru) };
  const none = v.who.filter((id) => { const m = ms.find((x) => x.id === id); return m && m.status === 'publish' && can(m); }).length === 0;
  return html`<${Page} up=${['#/services', 'Услуги и цены']} title=${s ? s.title : 'Новая услуга'}><div class="a-split"><div>
    <${Card}><${Field} f=${f} k="title" label="Название" req maxlength="120" placeholder="Мужская стрижка" />
      <div class="a-g2"><${Select} f=${f} k="cat" label="Раздел прайса" req options=${[...(v.cat ? [] : [{ id: '', title: 'Выберите раздел' }]), ...st.cats.services]} /><${Select} f=${f} k="duration" label="Сколько длится" hint="Столько времени займёт в журнале." options=${DUR.map((d) => ({ id: d, title: E.fmtDur(d) }))} /></div>
      <${Wrap} f=${f} k="prices" label="Цена у мастера" group hint="Оставьте пустым, если мастера этого уровня услугу не делают."><div class="a-g3">${Object.keys(lv).map((k) => html`<${Field} f=${f} k=${'prices.' + k} num suffix="₽" label=${lv[k].ru} />`)}</div><//>
      <${Field} f=${f} k="desc_ru" area rows="2" label="Коротко: что входит" hint="Одна строка под названием. Можно оставить пустым." maxlength="300" /><//>
    <${Card} title="Кто делает" sub=${none && v.status === 'publish' ? null : 'Клиент увидит эту услугу только у отмеченных мастеров.'}>${ms.length ? html`<div class="a-chips">${ms.map((m) => { const ok = can(m), on = ok && v.who.includes(m.id); return html`<label class=${cx('a-chip', on && 'is-on', !ok && 'is-off')}><input type="checkbox" checked=${on} disabled=${!ok} onChange=${() => f.set('who', (x) => (x.includes(m.id) ? x.filter((y) => y !== m.id) : [...x, m.id]))} />${m.name}<small>${ok ? m.level_title : 'нет цены'}</small></label>`; })}</div>` : html`<p class="a-sub">Мастеров пока нет. <a href="#/masters/new">Добавить мастера</a></p>`}
      ${none && ms.length ? html`<p class="a-f__e">Сейчас эту услугу не делает никто: записаться на неё не получится.</p>` : null}<//>
    <${Card} title="На сайте"><${Check} f=${{ ...f, get: () => v.status === 'publish', set: (_, x) => f.set('status', x ? 'publish' : 'draft') }} k="status">Показывать на сайте<//><${Check} f=${f} k="online" hint="Без галочки услуга останется в прайсе, но без кнопки «Записаться».">Можно записаться через сайт<//><${Check} f=${f} k="popular" hint="Там помещаются первые шесть отмеченных.">Показывать на главной странице<//>
      <${Fold} title="На английском" hint=${v.title_en ? '' : 'пусто: на английской странице будет русское название'}><${Field} f=${f} k="title_en" label="Название по-английски" maxlength="200" /><${Field} f=${f} k="desc_en" area rows="2" label="Что входит, по-английски" maxlength="300" /><//><//>
    <${Save} f=${f} onSave=${save} text=${v.status === 'publish' ? 'Сохранить и показать на сайте' : 'Сохранить скрытой'} extra=${s && html`<button type="button" class="a-link a-link--bad" onClick=${() => drop('services', s, { f, title: `Удалить «${s.title}»?`, text: 'Услуга исчезнет с сайта и из выбора при записи. Уже сделанные записи останутся.', done: `«${s.title}» удалили.`, to: '#/services' })}>Удалить услугу</button>`} /></div>
    <aside><${Preview} tpl="price" ctx=${ctx} note="Кусочек страницы «Цены». Меняется, пока вы пишете." /></aside></div><//>`;
}

export function Services({ seg, q }) {
  const st = useStore();
  useEffect(() => { refresh('services', 'masters', 'service-cats'); }, []);
  if (!seg[0]) return html`<${List} />`;
  if (seg[0] === 'new') return html`<${Form} key="new" cat=${q.cat} />`;
  const s = st.services.find((x) => x.id === Number(seg[0]));
  return s ? html`<${Form} key=${s.id} s=${s} />` : html`<${Page} up=${['#/services', 'Услуги и цены']} title="Услуга не найдена"><${Empty} icon="scissors" title="Такой услуги нет"><p>Возможно, её уже удалили.</p><//><//>`;
}
