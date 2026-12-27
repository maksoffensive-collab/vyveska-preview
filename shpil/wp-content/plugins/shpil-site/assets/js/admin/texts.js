// Тексты сайта: слева список и поле, справа настоящая страница. Нажали на текст на странице — открылось его поле; набранное видно сразу, сохраняется одной кнопкой.
// На телефоне и планшете страницы рядом нет: список по страницам с поиском.
import { html, useState, useEffect, useLayoutEffect, useRef, cx, count, api, say, useLoad, useStore, useForm, para, Area, Btn, Icon, Page, Tabs, Load, Empty, Tag, Wrap, Fold, useSort } from './lib.js';

const PAGES = ['home', 'services', 'masters', 'shop', 'gifts', 'works', 'offers', 'booking', 'about', 'contacts'];
const rich = (s) => String(s || '').trim().replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/\*([^*\n]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
const parse = (s) => String(s || '').split('\n').map((l) => { const i = l.indexOf('|'); return i < 0 ? { t: l.trim(), d: '' } : { t: l.slice(0, i).trim(), d: l.slice(i + 1).trim() }; }).filter((x) => x.t || x.d);
const join = (rows) => rows.map((x) => ({ t: x.t.replace(/[|\n]+/g, ' ').trim(), d: x.d.replace(/\s*\n\s*/g, ' ').trim() })).filter((x) => x.t || x.d).map((x) => (x.d ? `${x.t} | ${x.d}` : x.t)).join('\n');
/** Готовый вид для страницы: так же собирает сервер (shpil_rich, shpil_list). */
const ready = (kind, s) => (kind === 'list' ? parse(s).map((x) => ({ t: rich(x.t), d: rich(x.d) })) : kind === 'text' ? para(s) : rich(s));
const plain = (x) => (x.kind === 'list' ? parse(x.ru).map((r) => r.t).join(', ') : x.ru.replace(/\*/g, '')) || 'пусто';
const norm = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/\*/g, '');

/* ---------- поля ---------- */
/** Пункты «заголовок и текст»: факты, вопросы, правила. */
function Items({ f, k, at }) {
  const [rows, setRows] = useState(() => parse(f.get(k))), last = useRef(f.get(k));
  useEffect(() => { if (f.get(k) !== last.current) { last.current = f.get(k); setRows(parse(f.get(k))); } }, [f.get(k)]);
  const put = (r) => { setRows(r); last.current = join(r); f.set(k, last.current); };
  const sort = useSort(rows, put);
  return html`<${Wrap} f=${f} k=${k} group><ol class="a-txi">${rows.map((x, i) => html`<li key=${i} data-row data-i=${i} ...${sort.row(i)}><${Area} rows="1" aria-label=${`Пункт ${i + 1}, заголовок`} placeholder="Заголовок" maxlength="160" value=${x.t} onFocus=${at} onInput=${(e) => put(rows.map((y, j) => (j === i ? { ...y, t: e.target.value } : y)))} onKeyDown=${(e) => { if (e.key === 'Enter') e.preventDefault(); }} />
      <${Area} rows="2" aria-label=${`Пункт ${i + 1}, текст`} placeholder="Текст" maxlength="900" value=${x.d} onFocus=${at} onInput=${(e) => put(rows.map((y, j) => (j === i ? { ...y, d: e.target.value } : y)))} onKeyDown=${(e) => { if (e.key === 'Enter') e.preventDefault(); }} />
      <div>${sort.handle(i, x.t || 'пункт ' + (i + 1))}<${Btn} kind="bare" icon="trash" aria-label=${`Убрать «${x.t || 'пункт'}»`} disabled=${rows.length < 2} onClick=${() => put(rows.filter((_, j) => j !== i))} /></div></li>`)}</ol>
    ${rows.length < 20 && html`<button type="button" class="a-link" onClick=${() => put([...rows, { t: 'Новый пункт', d: '' }])}>Добавить пункт</button>`}<//>`;
}
/** Строка или абзацы. «Курсив» ставит звёздочки вокруг выделенного. */
function Line({ f, k, kind, label, at }) {
  const id = 'a-' + k.replace(/[^\w]/g, '-');   // как у подписи в Wrap: нажали на «Текст» — курсор в поле
  const slant = () => {
    const e = document.getElementById(id); let [a, b] = [e.selectionStart, e.selectionEnd];
    if (a === b) { while (a > 0 && !/\s/.test(e.value[a - 1])) a--; while (b < e.value.length && !/\s/.test(e.value[b])) b++; }   // ничего не выделено: берём слово под курсором
    const s = e.value.slice(a, b), on = /^\*[^*]+\*$/.test(s);
    if (!s.trim()) return;
    e.focus(); e.setRangeText(on ? s.slice(1, -1) : `*${s.replace(/\*/g, '')}*`, a, b, 'select'); e.dispatchEvent(new Event('input', { bubbles: true }));
  };
  return html`<${Wrap} f=${f} k=${k} label=${label}><${Area} id=${id} name=${k} rows=${kind === 'text' ? 6 : 1} maxlength=${kind === 'text' ? 5000 : 300} value=${f.get(k) ?? ''} onFocus=${at} onInput=${(e) => f.set(k, e.target.value)} onKeyDown=${(e) => { if (kind === 'line' && e.key === 'Enter') e.preventDefault(); }} />
    <div class="a-tx__i"><button type="button" class="a-link" onMouseDown=${(e) => e.preventDefault()} onClick=${slant}>Выделить курсивом</button>${kind === 'text' && html`<span>Пустая строка начинает новый абзац.</span>`}</div><//>`;
}

/* ---------- страница рядом ---------- */
/** Рамка с настоящей страницей. Уменьшаем её под место: на экране видно то же, что у посетителя. */
function Frame({ src, wide, onMsg, link }) {
  const el = useRef(null), [ok, setOk] = useState(''), [s, setS] = useState({ k: 1, h: 600, left: 0 }), w = wide ? 1120 : 390, on = useRef(onMsg); on.current = onMsg;
  // Первый экран сайта у стоячих экранов свой: телефон в рамке всегда выше своей ширины (места мало — уменьшаем), компьютер никогда
  const fit = () => { const b = el.current && el.current.parentElement; if (!b) return; const k = Math.min(1, b.clientWidth / w, wide ? 1 : b.clientHeight / 560); setS({ k, h: Math.min(b.clientHeight / k, wide ? w * 1.05 : 1e4), left: Math.max(0, (b.clientWidth - w * k) / 2) }); };
  useLayoutEffect(() => { fit(); const o = new ResizeObserver(fit); o.observe(el.current.parentElement); return () => o.disconnect(); }, [w]);
  useEffect(() => {
    link.current = (m) => { if (el.current) el.current.contentWindow.postMessage({ shpil: 1, ...m }, location.origin); };   // со скобками, см. frame.js
    const f = (e) => { if (el.current && e.source === el.current.contentWindow && e.origin === location.origin && e.data && e.data.shpil) { if (e.data.ready) setOk(el.current.getAttribute('src')); on.current(e.data); } };
    addEventListener('message', f);
    return () => { removeEventListener('message', f); link.current = null; };
  }, []);
  return html`<div class=${cx('a-tx__f', ok === src && 'is-ready')}><iframe ref=${el} src=${src} title="Страница сайта: нажмите на текст, чтобы поменять" style=${{ width: w + 'px', height: Math.round(s.h) + 'px', transform: s.k < 1 ? `scale(${s.k})` : undefined, marginLeft: Math.round(s.left) + 'px' }}></iframe>${ok !== src && html`<p>Открываем страницу…</p>`}</div>`;
}
const useWide = (q) => { const m = matchMedia(q), [on, set] = useState(m.matches); useEffect(() => { const f = (e) => set(e.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []); return on; };

/* ---------- экран ---------- */
function Editor({ items, took, start }) {
  const st = useStore(), side = useWide('(min-width:1081px)');
  const f = useForm(Object.fromEntries(items.map((x) => [x.key, { ru: x.ru, en: x.en }])));
  const first = items.find((x) => x.key === start);
  const [cur, setCur] = useState(first ? first.key : ''), [page, setPage] = useState(first ? first.page : 'home'), [q, setQ] = useState(''), [lang, setLang] = useState('ru'), [pc, setPc] = useState(true);
  const link = useRef(null), keys = useRef([]), panel = useRef(null), from = useRef('');
  const x = items.find((i) => i.key === cur), touched = (i) => f.v[i.key].ru !== i.ru || f.v[i.key].en !== i.en, dirty = items.filter(touched);
  const tell = (m) => link.current && link.current(m);

  /** Открыть текст. part — пункт списка, на который нажали: '2'. */
  const open = (key, part) => {
    const i = items.find((y) => y.key === key); if (!i) return;
    from.current = part === undefined ? 'list' : 'page';
    setCur(key); setQ('');
    if (!keys.current.includes(key) && i.page !== page) setPage(i.page);
    history.replaceState(null, '', '#/texts/' + key);
    if (part) setTimeout(() => { const e = panel.current && panel.current.querySelector(`[data-i="${part}"]`); if (e) { e.scrollIntoView({ block: 'nearest' }); e.querySelector('textarea').focus({ preventScroll: true }); } }, 60);
  };
  const shut = () => { setCur(''); tell({ show: '', go: false }); history.replaceState(null, '', '#/texts'); };
  const toPage = (p) => { setPage(p); shut(); setQ(''); };
  useEffect(() => { if (cur) { tell({ show: cur, go: from.current !== 'page' }); if (panel.current) panel.current.scrollTop = 0; if (!side) scrollTo(0, 0); } }, [cur]);
  useEffect(() => { if (x) tell({ set: cur, v: ready(x.kind, f.v[cur][lang]) }); }, [cur, x && f.v[cur][lang]]);
  useEffect(() => { keys.current = []; }, [page, lang]);
  const onMsg = (m) => {
    if (m.ready) { keys.current = m.ready; items.filter((i) => m.ready.includes(i.key) && f.v[i.key][lang] !== i[lang]).forEach((i) => tell({ set: i.key, v: ready(i.kind, f.v[i.key][lang]) })); if (cur) tell({ show: cur, jump: true }); }
    if (m.pick) { const [key, part] = m.pick.split('.'); open(key, part || ''); }
    if ('other' in m) say(m.other ? `Это меняется в разделе «${m.other[0]}».` : 'Это место меняет студия: напишите нам.', m.other ? { link: [m.other[1], 'Открыть'] } : {});
  };
  const save = async () => {
    const empty = dirty.find((i) => i.kind === 'list' && ['ru', 'en'].some((l) => parse(f.v[i.key][l]).some((r) => !r.t)));
    if (empty) { open(empty.key); f.setBad({ [empty.key + '.ru']: 'У каждого пункта должен быть заголовок.' }); return; }
    const r = await f.send((v) => api('PUT', '/admin/texts', { items: Object.fromEntries(dirty.map((i) => [i.key, v[i.key]])) }).catch((e) => { const b = Object.keys(e.fields || {})[0]; if (b) open(b.split('.')[0]); throw e; }));
    if (!r) return;
    f.reset({ ...f.v, ...Object.fromEntries(r.items.map((i) => [i.key, { ru: i.ru, en: i.en }])) });
    took(r.items); say('Сохранили. На сайте уже новый текст.', { link: [st.pages[page].ru, 'Посмотреть'] });
  };
  const s = norm(q.trim()), found = s ? items.filter((i) => norm(`${i.label} ${f.v[i.key].ru} ${f.v[i.key].en}`).includes(s)) : items.filter((i) => i.page === page);
  const row = (i) => html`<li key=${i.key}><button type="button" onClick=${() => open(i.key)} onMouseEnter=${() => tell({ hover: i.key })} onMouseLeave=${() => tell({ hover: '' })}><small>${s ? `${st.pages[i.page].title}: ${i.label}` : i.label}${touched(i) ? html`<${Tag} kind="wait">не сохранено<//>` : i.changed.ru || i.changed.en ? html`<${Tag} kind="new">ваш текст<//>` : null}</small><span>${plain({ ...i, ru: f.v[i.key].ru })}</span></button></li>`;
  const field = (l) => { const p = { f, k: `${cur}.${l}`, at: () => setLang(l) }; return x.kind === 'list' ? html`<${Items} key=${cur + l} ...${p} />` : html`<${Line} key=${cur + l} kind=${x.kind} label=${l === 'ru' ? 'Текст' : 'Английский текст'} ...${p} />`; };
  const v = x && f.v[cur], sample = x && (v.ru !== x.def.ru || v.en !== x.def.en);

  return html`<${Page} title="Тексты" class="a-page--fit" lead=${side ? 'Нажмите на любой текст прямо на странице и напишите свой.' : 'Выберите текст и напишите свой.'}>
    <div class="a-gap"><${Tabs} label="Страница сайта" value=${s ? '' : page} items=${PAGES.map((p) => ({ id: p, title: st.pages[p].title, n: dirty.filter((i) => i.page === p).length }))} onPick=${toPage} /></div>
    <div class="a-tx"><div class="a-tx__l"><div class="a-tx__s" ref=${panel}>
        ${x ? html`<button type="button" class="a-link a-tx__b" onClick=${shut}><${Icon} name="left" size=${18} />Все тексты страницы</button><h2>${x.label}</h2>${field('ru')}
            <${Fold} key=${cur} title="На английском" hint=${v.ru !== x.def.ru && v.en === x.def.en ? 'пока старый, проверьте' : ''} open=${!!f.bad[cur + '.en']}>${field('en')}<//>
            ${sample && html`<button type="button" class="a-link" onClick=${() => { f.set(cur, { ...x.def }); }}>Вернуть образец</button>`}`
          : html`<label class="a-search"><${Icon} name="search" size=${20} /><input type="search" placeholder="Найти текст" aria-label="Найти текст" value=${q} onInput=${(e) => setQ(e.target.value)} /></label>
            ${found.length ? html`<ul class="a-txl">${found.map(row)}</ul>` : html`<${Empty} icon="search" title="Ничего не нашли"><p>Попробуйте одно слово из текста.</p><//>`}`}</div>
      <div class=${cx('a-tx__v', !dirty.length && 'is-none')}><${Btn} kind="main" busy=${f.busy} disabled=${!dirty.length} onClick=${save}>${f.busy ? 'Сохраняем…' : 'Сохранить и показать на сайте'}<//>${dirty.length > 0 && html`<span>${count(dirty.length, 'текст', 'текста', 'текстов')} ещё не ${dirty.length === 1 ? 'сохранён' : 'сохранены'}</span>`}</div></div>
      ${side && html`<div class="a-tx__p"><div class="a-tx__h"><b>${st.pages[page].title}</b><span class="a-seg">${[[true, 'Компьютер'], [false, 'Телефон']].map(([on, t]) => html`<button type="button" class=${cx(pc === on && 'is-on')} aria-pressed=${pc === on} onClick=${() => setPc(on)}>${t}</button>`)}</span><span class="a-seg">${[['ru', 'Русский'], ['en', 'English']].map(([l, t]) => html`<button type="button" class=${cx(lang === l && 'is-on')} aria-pressed=${lang === l} onClick=${() => setLang(l)}>${t}</button>`)}</span></div>
        <${Frame} src=${st.pages[page][lang] + (st.pages[page][lang].includes('?') ? '&' : '?') + 'shpil_edit=1'} wide=${pc} onMsg=${onMsg} link=${link} /></div>`}</div><//>`;
}

export function Texts({ seg }) {
  const d = useLoad('/admin/texts');
  const took = (list) => d.set((o) => ({ ...o, items: o.items.map((i) => list.find((n) => n.key === i.key) || i) }));
  return d.data ? html`<${Editor} key=${seg[0] || ''} items=${d.data.items} took=${took} start=${seg[0] || ''} />` : html`<${Page} title="Тексты"><${Load} err=${d.err} load=${d.load} rows=${6} /><//>`;
}
