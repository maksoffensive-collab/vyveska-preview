// Общее для услуг, мастеров и товаров: правка прямо в списке, разделы, удаление с «Отменить», ссылка на страницу сайта.
import { html, useState, useEffect, useLayoutEffect, useRef, E, NB, cx, api, say, ask, tryDo, put, store, useStore, go, Btn, Icon, Modal, useSort } from './lib.js';

export const rub = E.fmtRub;
export const nice = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
/** Подставить свежую запись в общий список. */
export const swap = (kind, item) => put({ [kind]: (store[kind] || []).map((x) => (x.id === item.id ? item : x)) });

/** Поменять одно поле прямо в списке. undo — что отправить, чтобы вернуть как было. */
export async function quick(kind, id, body, text, undo) {
  const r = await tryDo(() => api('PATCH', `/admin/${kind}/${id}`, body));
  if (!r) return false;
  swap(kind, r.item);
  if (text) say(text, undo ? { undo: () => quick(kind, id, undo, 'Вернули как было.') } : {});
  return true;
}

/** Число прямо в списке: нажали, вписали, Enter или ушли с поля — сохранено. Esc — передумали. */
export function Money({ value, onSave, label, title, empty = '—', suffix = '₽' }) {
  const [v, setV] = useState(null), [busy, setBusy] = useState(false), [ok, setOk] = useState(false);
  const cur = useRef(null), el = useRef(null);
  const edit = (x) => { cur.current = x; setV(x); };
  // выделяем сразу, до отрисовки: иначе первая клавиша на медленном компьютере сотрёт одну цифру, а не всю цену
  useLayoutEffect(() => { if (v !== null && el.current && document.activeElement === el.current && v === String(value ?? '')) el.current.select(); }, [v === null]);
  const done = async () => {
    const x = cur.current;
    if (x === null) return;
    const n = x === '' ? null : Number(x);
    edit(null);
    if (n === (value ?? null)) return;
    setBusy(true); const r = await onSave(n); setBusy(false);
    if (r) { setOk(true); setTimeout(() => setOk(false), 1800); }
  };
  return html`<label class=${cx('a-money', ok && 'is-ok', value == null && 'is-none')}>${title && html`<span class="a-money__l">${title}</span>`}<span class="a-money__b"><input ref=${el} inputmode="numeric" autocomplete="off" aria-label=${label} placeholder=${empty} readonly=${busy} value=${v === null ? (value == null ? '' : nice(value)) : v}
    onFocus=${() => edit(String(value ?? ''))} onInput=${(e) => { const x = e.target.value.replace(/\D/g, '').slice(0, 7); e.target.value = x; edit(x); }} onBlur=${done}
    onKeyDown=${(e) => { if (e.key === 'Enter') e.target.blur(); if (e.key === 'Escape') { e.stopPropagation(); edit(null); e.target.blur(); } }} /><i aria-hidden="true">${ok ? html`<${Icon} name="check" size=${16} />` : suffix}</i></span></label>`;
}

/** Удалить с «Отменить»: запись уходит в корзину, на сайте её больше нет. */
export async function drop(kind, item, { title, text, done, to, f }) {
  if (!(await ask({ title, text, yes: 'Удалить', danger: true }))) return;
  const r = await tryDo(() => api('DELETE', `/admin/${kind}/${item.id}`));
  if (!r) return;
  if (f) f.reset();                                                          // несохранённые правки удалённого не держат
  go(to);
  put({ [kind]: (store[kind] || []).filter((x) => x.id !== item.id) });
  say(done, { undo: async () => { const x = await tryDo(() => api('POST', `/admin/${kind}/${item.id}/restore`)); if (x) { put({ [kind]: [...(store[kind] || []), x.item].sort((a, b) => a.order - b.order) }); say('Вернули.'); } } });
}

/** Сохранить порядок внутри раздела. Остальные разделы остаются на местах. */
export async function saveOrder(kind, part) {
  const ids = part.map((x) => x.id), queue = [...part];
  const all = (store[kind] || []).map((x) => (ids.includes(x.id) ? queue.shift() : x)).map((x, i) => ({ ...x, order: 10 * (i + 1) }));
  put({ [kind]: all });
  const r = await tryDo(() => api('PUT', '/admin/sort/' + kind, { ids: all.map((x) => x.id) }));
  if (r) say('Порядок сохранили.');
}

/* ---------- разделы прайса и магазина ---------- */
function CatRow({ c, i, sort, save, drop: del }) {
  const [v, setV] = useState({ title: c.title, title_en: c.title_en });
  useEffect(() => setV({ title: c.title, title_en: c.title_en }), [c.title, c.title_en]);
  const leave = () => { if (v.title.trim() !== c.title || v.title_en.trim() !== c.title_en) save(c, v).then((r) => { if (!r) setV({ title: c.title, title_en: c.title_en }); }); };
  const f = (k, label) => html`<input aria-label=${label} placeholder=${label} maxlength="60" value=${v[k]} onInput=${(e) => setV({ ...v, [k]: e.target.value })} onBlur=${leave} onKeyDown=${(e) => { if (e.key === 'Enter') e.target.blur(); }} />`;
  return html`<li data-row ...${sort.row(i)}>${sort.handle(i, c.title)}<div class="a-cats__f">${f('title', 'Название')}${f('title_en', 'По-английски')}</div><${Btn} kind="bare" icon="trash" aria-label=${`Удалить раздел «${c.title}»`} onClick=${() => del(c)} /></li>`;
}
/** Окно разделов. kind — service-cats или product-cats. */
export function Cats({ kind, title, onClose }) {
  const st = useStore(), key = kind === 'service-cats' ? 'services' : 'products', list = st.cats[key];
  const set = (items) => put({ cats: { ...store.cats, [key]: items } });
  const [name, setName] = useState('');
  const sort = useSort(list, async (x) => { set(x); if (await tryDo(() => api('PUT', '/admin/sort/' + kind, { ids: x.map((c) => c.id) }))) say('Порядок разделов сохранили.'); });
  const save = async (c, body) => { const r = await tryDo(() => api('PUT', `/admin/${kind}/${c.id}`, body)); if (r) { set(r.items); say('Название раздела поменяли.'); } return r; };
  const add = async (e) => { e.preventDefault(); const r = await tryDo(() => api('POST', '/admin/' + kind, { title: name })); if (r) { set(r.items); setName(''); say(`Раздел «${name.trim()}» добавили. Он появится на сайте, когда в нём что-нибудь будет.`); } };
  const del = async (c) => { if (!(await ask({ title: `Удалить раздел «${c.title}»?`, text: 'Удалить можно только пустой раздел.', yes: 'Удалить', danger: true }))) return; const r = await tryDo(() => api('DELETE', `/admin/${kind}/${c.id}`)); if (r) { set(r.items); say('Раздел удалили.'); } };
  return html`<${Modal} title=${title} onClose=${onClose} wide foot=${html`<${Btn} kind="main" onClick=${onClose}>Готово<//>`}><p class="a-sub">В таком порядке разделы идут на сайте. Поправьте название и просто выйдите из поля.</p>
    <ul class="a-cats">${list.map((c, i) => html`<${CatRow} key=${c.id} c=${c} i=${i} sort=${sort} save=${save} drop=${del} />`)}</ul>
    <form class="a-cats__new" onSubmit=${add}><input aria-label="Новый раздел" placeholder="Новый раздел" maxlength="60" value=${name} onInput=${(e) => setName(e.target.value)} /><${Btn} type="submit" icon="plus" disabled=${!name.trim()}>Добавить<//></form><//>`;
}
