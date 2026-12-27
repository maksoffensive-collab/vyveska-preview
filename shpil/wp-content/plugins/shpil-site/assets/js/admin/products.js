// Товары: цена и остаток прямо в списке, внутри товара — фото, описание и карточка, как в магазине.
import { html, useState, useEffect, useRef, E, cx, count, api, say, tryDo, useLoad, useStore, store, put, refresh, useForm, go, Btn, Icon, Page, Card, Load, Empty, Switch, Tag, Field, Select, Check, Wrap, Fold, Save, Photo, Preview, Stepper, Tabs, useSort } from './lib.js';
import { rub, quick, swap, Money, drop, saveOrder, Cats } from './catalog.js';

const LOW = 2;                                                               // «заканчивается»

/** Остаток: + и − отправляют разницу, поэтому заказ, пришедший в ту же минуту, не потеряется. */
function Stock({ p }) {
  const [n, setN] = useState(p.stock), sent = useRef(p.stock), timer = useRef(0), latest = useRef(p.stock);
  useEffect(() => { if (!timer.current) { setN(p.stock); sent.current = p.stock; latest.current = p.stock; } }, [p.stock]);
  const change = (x) => {
    setN(x); latest.current = x;
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      timer.current = 0;
      const d = latest.current - sent.current; if (!d) return;
      sent.current = latest.current;
      const r = await tryDo(() => api('PATCH', '/admin/products/' + p.id, { stock_add: d }));
      if (r) { swap('products', r.item); say(r.item.stock ? `«${p.title}»: в наличии ${r.item.stock}.` : `«${p.title}» закончился. На сайте вместо кнопки «Нет в наличии».`, { undo: () => quick('products', p.id, { stock_add: -d }, 'Вернули как было.') }); } else { sent.current = p.stock; setN(p.stock); }
    }, 700);
  };
  return html`<${Stepper} value=${n} onChange=${change} max=${9999} label=${`${p.title}: в наличии`} />`;
}
function Row({ p, i, sort }) {
  const on = p.status === 'publish';
  return html`<li class=${cx('a-tb__r', !on && 'is-hidden')} data-row ...${sort ? sort.row(i) : {}}>
    <a class="a-tb__t a-tb__t--pic" href=${'#/products/' + p.id}><span class="a-pic">${p.thumb ? html`<img src=${p.thumb} alt="" loading="lazy" />` : html`<${Icon} name="jar" size=${24} />`}</span><span><b>${p.title}</b><small>${p.volume}${!p.stock ? html` <${Tag} kind="bad">нет в наличии<//>` : p.stock <= LOW ? html` <${Tag} kind="wait">заканчивается<//>` : null}</small></span></a>
    <${Money} title="Цена" label=${`${p.title}: цена`} value=${p.price} onSave=${(n) => (n ? quick('products', p.id, { price: n }, `«${p.title}»: ${rub(n)}. На сайте уже так.`, { price: p.price }) : (say('Цена не может быть пустой.', { bad: true }), false))} />
    <div class="a-tb__q"><span class="a-money__l">В наличии</span><${Stock} p=${p} /></div>
    <${Switch} on=${on} onChange=${(x) => quick('products', p.id, { status: x ? 'publish' : 'draft' }, x ? `«${p.title}» снова в магазине.` : `«${p.title}» убрали из магазина.`, { status: p.status })} label=${`«${p.title}» на сайте`} />${sort ? sort.handle(i, p.title) : null}</li>`;
}
const Head = ({ order }) => html`<div class="a-tb__h" aria-hidden="true"><span>Товар</span><span>Цена</span><span>В наличии</span><span>На сайте</span>${order && html`<span>Порядок</span>`}</div>`;
function Group({ c, list, head }) {
  const sort = useSort(list, (x) => saveOrder('products', x));
  return html`<section class="a-tb a-tb--goods"><h2>${c.title}</h2><div class="a-tb__box">${head && html`<${Head} order />`}<ul>${list.map((p, i) => html`<${Row} key=${p.id} p=${p} i=${i} sort=${sort} />`)}</ul>${c.id ? html`<a class="a-tb__add" href=${'#/products/new?cat=' + c.id}><${Icon} name="plus" size=${18} />Добавить сюда товар</a>` : null}</div></section>`;
}
function List({ f, load, err }) {
  const st = useStore(), [cats, setCats] = useState(false), all = st.products;
  const views = all ? [['', 'Все', all], ['low', 'Заканчиваются', all.filter((p) => p.status === 'publish' && p.stock <= LOW)], ['off', 'Скрытые', all.filter((p) => p.status !== 'publish')]].map(([id, title, list]) => ({ id, title, list, n: id ? list.length : 0 })) : [];
  const cur = views.find((x) => x.id === (f || '')) || views[0];
  const groups = all ? [...st.cats.products, { id: 0, title: 'Без раздела: в магазине не видно' }].map((c) => [c, all.filter((p) => (p.cat ? p.cat.id : 0) === c.id)]) : [];
  return html`<${Page} title="Товары" lead="Цену и остаток можно менять прямо здесь. Когда клиент заказывает товар, остаток уменьшается сам." actions=${html`<${Btn} onClick=${() => setCats(true)}>Разделы<//><${Btn} kind="main" icon="plus" href="#/products/new">Добавить товар<//>`}>
    ${!all ? html`<${Load} err=${err} load=${load} rows=${6} />` : !all.length ? html`<${Empty} icon="jar" title="Товаров пока нет"><p>Добавьте первый: фото, название, цена и сколько есть в наличии.</p><${Btn} kind="main" icon="plus" href="#/products/new">Добавить товар<//><//>` : html`
      <div class="a-gap"><${Tabs} label="Какие товары" items=${views} value=${cur.id} onPick=${(x) => go('#/products' + (x ? '?f=' + x : ''))} /></div>
      ${cur.id ? (cur.list.length ? html`<section class="a-tb a-tb--goods a-tb--flat"><div class="a-tb__box"><${Head} /><ul>${cur.list.map((p, i) => html`<${Row} key=${p.id} p=${p} i=${i} />`)}</ul></div></section>` : html`<${Empty} icon="jar" title=${cur.id === 'low' ? 'Всего хватает' : 'Скрытых товаров нет'}><p>${cur.id === 'low' ? `Сюда попадают товары, которых осталось ${LOW} и меньше.` : 'Все товары видны в магазине.'}</p><//>`)
        : groups.filter(([c, l]) => l.length || c.id).map(([c, l], i) => html`<${Group} key=${c.id} c=${c} list=${l} head=${!i} />`)}`}
    ${cats && html`<${Cats} kind="product-cats" title="Разделы магазина" onClose=${() => setCats(false)} />`}<//>`;
}

/* ---------- один товар ---------- */
const TXT = ['short', 'how', 'ingredients'], SPEC = ['volume', 'maker', 'country', 'shelf_life'];
function Form({ p, cat }) {
  const st = useStore();
  const f = useForm(p ? { title: p.title, title_en: p.title_en, cat: p.cat ? p.cat.id : '', price: p.price || '', stock: p.stock, photo: p.thumbnail ? { id: p.thumbnail, thumb: p.thumb } : null, related: p.related, popular: p.popular, status: p.status, ...Object.fromEntries([...TXT.flatMap((k) => [k + '_ru', k + '_en']), ...SPEC.flatMap((k) => [k, k + '_en'])].map((k) => [k, p[k] || ''])) }
    : { title: '', title_en: '', cat: Number(cat) || '', price: '', stock: 0, photo: null, related: [], popular: 0, status: 'publish', ...Object.fromEntries([...TXT.flatMap((k) => [k + '_ru', k + '_en']), ...SPEC.flatMap((k) => [k, k + '_en'])].map((k) => [k, ''])) });
  const v = f.v;
  const save = async () => {
    const r = await f.send(({ photo, stock, ...x }) => api(p ? 'PUT' : 'POST', '/admin/products' + (p ? '/' + p.id : ''), { ...x, thumbnail: photo ? photo.id : 0, ...(p ? { stock_add: stock - p.stock } : { stock }) }));
    if (!r) return;
    p ? swap('products', r.item) : put({ products: [...(store.products || []), r.item] });
    say(v.status === 'publish' ? 'Сохранили. В магазине уже так.' : 'Сохранили. В магазине товар скрыт.', v.status === 'publish' ? { link: [r.item.url, 'Посмотреть'] } : {});
    go('#/products');
  };
  const near = (st.products || []).filter((x) => (!p || x.id !== p.id) && (x.status === 'publish' || v.related.includes(x.id)));
  const ctx = { id: 0, title: v.title || 'Название товара', plain: '', volume: v.volume, price: v.price ? rub(v.price) : '', stock: v.stock, in: v.stock > 0, url: '#', cat: '', img: v.photo ? { src: v.photo.url || v.photo.thumb, w: 800, h: 800, alt: '' } : null };
  return html`<${Page} up=${['#/products', 'Товары']} title=${p ? p.title : 'Новый товар'}><div class="a-split"><div>
    <${Card}><div class="a-pair"><${Photo} value=${v.photo} onChange=${(m) => f.set('photo', m)} label="Фото" hint="Квадратное, на тёмном или ровном фоне." square /><div><${Field} f=${f} k="title" label="Название" req maxlength="120" placeholder="Матовая глина" />
        <${Select} f=${f} k="cat" label="Раздел магазина" req options=${[...(v.cat ? [] : [{ id: '', title: 'Выберите раздел' }]), ...st.cats.products]} />
        <div class="a-g2"><${Field} f=${f} k="price" num suffix="₽" label="Цена" req /><${Field} f=${f} k="volume" label="Объём" placeholder="100 мл" maxlength="60" /></div>
        <${Wrap} f=${f} k="stock" label="Сколько в наличии" group hint=${v.stock ? '' : 'При нуле на сайте будет «Нет в наличии».'}><${Stepper} value=${v.stock} onChange=${(n) => f.set('stock', n)} label="Сколько в наличии" /><//></div></div><//>
    <${Card} title="Описание"><${Field} f=${f} k="short_ru" area rows="2" label="Коротко: что это и для чего" maxlength="600" /><${Field} f=${f} k="how_ru" area label="Как пользоваться" maxlength="1500" /><${Field} f=${f} k="ingredients_ru" area rows="2" label="Состав" maxlength="1500" />
      <div class="a-g3"><${Field} f=${f} k="maker" label="Производитель" maxlength="120" /><${Field} f=${f} k="country" label="Страна" maxlength="80" /><${Field} f=${f} k="shelf_life" label="Срок годности" maxlength="80" /></div><p class="a-sub">Состав, производителя, страну и срок закон просит показывать до покупки.</p><//>
    ${near.length > 0 && html`<${Card} title="С этим берут" sub="Покажем внизу страницы товара. Обычно хватает трёх-четырёх."><div class="a-chips">${near.map((x) => html`<label class=${cx('a-chip', v.related.includes(x.id) && 'is-on')}><input type="checkbox" checked=${v.related.includes(x.id)} onChange=${() => f.set('related', (l) => (l.includes(x.id) ? l.filter((y) => y !== x.id) : [...l, x.id]))} />${x.title}</label>`)}</div><//>`}
    <${Card} title="На сайте"><${Check} f=${{ ...f, get: () => v.status === 'publish', set: (_, x) => f.set('status', x ? 'publish' : 'draft') }} k="status">Показывать в магазине<//><${Check} f=${{ ...f, get: () => v.popular > 0, set: (_, x) => f.set('popular', x ? (p && p.popular) || 1 : 0) }} k="popular" hint="На главной помещаются четыре товара.">Показывать на главной странице<//>
      <${Fold} title="На английском" hint=${v.title_en ? '' : 'пусто: на английской странице будет русское название'}><${Field} f=${f} k="title_en" label="Название" maxlength="200" /><${Field} f=${f} k="short_en" area rows="2" label="Коротко" maxlength="600" /><${Field} f=${f} k="how_en" area rows="2" label="Как пользоваться" maxlength="1500" /><${Field} f=${f} k="ingredients_en" area rows="2" label="Состав" maxlength="1500" />
        <div class="a-g2"><${Field} f=${f} k="volume_en" label="Объём" hint="«мл» и «г» переведём сами." maxlength="60" /><${Field} f=${f} k="maker_en" label="Производитель" maxlength="120" /><${Field} f=${f} k="country_en" label="Страна" maxlength="80" /><${Field} f=${f} k="shelf_life_en" label="Срок годности" maxlength="80" /></div><//><//>
    <${Save} f=${f} onSave=${save} text=${v.status === 'publish' ? 'Сохранить и показать в магазине' : 'Сохранить скрытым'} extra=${p && html`<button type="button" class="a-link a-link--bad" onClick=${() => drop('products', p, { f, title: `Удалить «${p.title}»?`, text: 'Товар исчезнет из магазина. В старых заказах он останется.', done: `«${p.title}» удалили.`, to: '#/products' })}>Удалить товар</button>`} /></div>
    <aside><${Preview} tpl=${'<div class="sh-wrap">{{> product}}</div>'} ctx=${ctx} width=${340} note="Карточка в магазине. Меняется, пока вы пишете." /></aside></div><//>`;
}

export function Products({ seg, q }) {
  const st = useStore(), [err, setErr] = useState('');
  const load = () => { setErr(''); return api('GET', '/admin/products').then((r) => put({ products: r.items }), (e) => setErr(e.message)); };
  useEffect(() => { load(); refresh('product-cats'); }, []);
  if (!seg[0]) return html`<${List} f=${q.f} load=${load} err=${err} />`;
  if (!st.products) return html`<${Page} up=${['#/products', 'Товары']} title="Товар"><${Load} err=${err} load=${load} /><//>`;
  if (seg[0] === 'new') return html`<${Form} key="new" cat=${q.cat} />`;
  const p = st.products.find((x) => x.id === Number(seg[0]));
  return p ? html`<${Form} key=${p.id} p=${p} />` : html`<${Page} up=${['#/products', 'Товары']} title="Товар не найден"><${Empty} icon="jar" title="Такого товара нет"><p>Возможно, его уже удалили.</p><//><//>`;
}
