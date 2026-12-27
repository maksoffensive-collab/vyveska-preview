// Фото: «Наши работы» (добавить пачкой, отметить раздел, поменять порядок) и фото, которые стоят на страницах по одному. Всё сохраняется само.
import { html, useState, useEffect, useRef, count, cx, api, say, tryDo, useLoad, useStore, go, upload, Area, Btn, Icon, Page, Card, Tabs, Load, Empty, Note, FilePick, Photo, useSort } from './lib.js';

const MAX = 60;

/** Подпись: сохраняется, когда вышли из поля. */
function Line({ value, onSave, label }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  return html`<${Area} rows="1" aria-label=${label} placeholder=${label} maxlength="120" value=${v} onInput=${(e) => setV(e.target.value)} onBlur=${() => v.trim() !== value && onSave(v.trim())} onKeyDown=${(e) => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } }} />`;
}

function Works({ d, save }) {
  const { works, cats } = d.data, st = useStore();
  const [up, setUp] = useState(null), [en, setEn] = useState(false);
  const cur = useRef(works); cur.current = works;
  const sort = useSort(works, (x) => save({ works: x }, 'Порядок сохранили.'));
  const patch = (id, body, text) => save({ works: cur.current.map((w) => (w.id === id ? { ...w, ...body } : w)) }, text);
  const add = async (files) => {
    const free = MAX - works.length, list = files.slice(0, free);
    if (files.length > free) say(`В галерее помещается ${MAX} фото. Лишние не взяли.`, { bad: true });
    const done = []; let small = 0;
    for (let i = 0; i < list.length; i++) {
      setUp([i + 1, list.length]);
      const m = await tryDo(() => upload(list[i]));
      if (m) { done.push({ ...m, cats: [], ru: '', en: '' }); small += m.small ? 1 : 0; }
    }
    setUp(null);
    if (done.length && (await save({ works: [...done, ...cur.current] }, `Добавили ${count(done.length, 'фото', 'фото', 'фото')} в начало. Отметьте, что на них.`)) && small) say(`Маленьких фото: ${small}. На большом экране они будут мутными, лучше взять от 1200 точек.`, { bad: true });
  };
  const del = (w) => { const was = cur.current; save({ works: was.filter((x) => x.id !== w.id) }, 'Фото убрали из галереи.', () => save({ works: was }, 'Вернули.')); };
  return html`<${FilePick} many onFiles=${add} busy=${!!up} class="a-gal__add"><span><${Icon} name=${up ? 'refresh' : 'plus'} size=${26} /><b>${up ? `Загружаем ${up[0]} из ${up[1]}…` : 'Добавить фото'}</b><small>Нажмите и выберите сразу несколько или перетащите сюда. Место съёмки из файла уберём.</small></span><//>
    ${works.length ? html`<div class="a-gal__i"><p class="a-sub">Первые шесть стоят на главной, все вместе на странице «Работы».</p><label class="a-gal__en"><input type="checkbox" checked=${en} onChange=${(e) => setEn(e.target.checked)} />Подписи на английском</label></div>
      <ul class="a-gal">${works.map((w, i) => html`<li key=${w.id} data-row ...${sort.row(i)}><img src=${w.thumb} alt="" loading="lazy" />
        <div class="a-gal__b"><div class="a-chips">${Object.entries(cats).map(([k, t]) => html`<label class=${cx('a-chip', w.cats.includes(k) && 'is-on')} key=${k}><input type="checkbox" checked=${w.cats.includes(k)} onChange=${() => patch(w.id, { cats: w.cats.includes(k) ? w.cats.filter((x) => x !== k) : [...w.cats, k] })} />${t}</label>`)}</div>
          <${Line} value=${w.ru} label="Что на фото" onSave=${(x) => patch(w.id, { ru: x }, 'Подпись сохранили.')} />${en && html`<${Line} value=${w.en} label="По-английски" onSave=${(x) => patch(w.id, { en: x }, 'Подпись сохранили.')} />`}
          <div class="a-gal__a">${sort.handle(i, w.ru || 'фото ' + (i + 1))}<${Btn} kind="bare" icon="trash" aria-label="Убрать фото" onClick=${() => del(w)} /></div></div></li>`)}</ul>
      <div class="a-row"><${Btn} href=${st.pages.works.ru} target="_blank" rel="noopener" icon="eye">Посмотреть на сайте<//></div>` : html`<${Empty} icon="image" title="Фото пока нет"><p>Добавьте хотя бы шесть работ: они встанут на главную.</p><//>`}`;
}

function Places({ d, save }) {
  const st = useStore();
  return html`<div class="a-places">${d.data.photos.map((p) => html`<${Card} key=${p.key} title=${p.title} sub=${p.hint}><${Photo} fixed label="" value=${p.media} onChange=${(m) => { const was = p.media; save({ photos: { [p.key]: m.id } }, 'Фото поменяли. На сайте уже новое.', was && (() => save({ photos: { [p.key]: was.id } }, 'Вернули прежнее фото.'))); }} />
    ${st.pages[p.page] && html`<a href=${st.pages[p.page].ru} target="_blank" rel="noopener">Посмотреть на странице</a>`}<//>`)}</div>`;
}

export function Gallery({ seg }) {
  const d = useLoad('/admin/gallery'), tab = seg[0] === 'pages' ? 'pages' : '';
  const n = useRef(0);
  /** Показать сразу, потом сохранить; если сервер отказал — вернуть как было. */
  const save = async (body, text, undo) => {
    const was = d.data, k = ++n.current;
    if (body.works) d.set((o) => ({ ...o, works: body.works }));
    const r = await tryDo(() => api('PUT', '/admin/gallery', body.works ? { works: body.works.map(({ id, cats, ru, en }) => ({ id, cats, ru, en })) } : body));
    if (k === n.current) d.set(r || was);
    if (r && text) say(text, undo ? { undo } : {});
    return !!r;
  };
  return html`<${Page} title="Фото" lead="Всё сохраняется само, кнопку нажимать не нужно."><div class="a-gap"><${Tabs} label="Какие фото" value=${tab} items=${[{ id: '', title: 'Наши работы' }, { id: 'pages', title: 'Фото на страницах' }]} onPick=${(x) => go('#/gallery' + (x ? '/' + x : ''))} /></div>
    ${!d.data ? html`<${Load} err=${d.err} load=${d.load} />` : tab ? html`<${Places} d=${d} save=${save} />` : html`<${Works} d=${d} save=${save} />`}
    ${tab && html`<${Note} icon="info">Фото мастеров и товаров меняются в их карточках: <a href="#/masters">Мастера и график</a>, <a href="#/products">Товары</a>.<//>`}<//>`;
}
