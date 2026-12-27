// Документы сайта: политика, согласие, оферта, реквизиты. Правятся как обычный текст: абзацы, заголовки, списки, жирный, ссылки.
// Данные из настроек стоят в тексте метками <span data-k>: их меняют в своём разделе, и в документах они обновляются сами.
import { html, useState, useEffect, useLayoutEffect, useRef, cx, api, say, useLoad, useForm, go, Btn, Icon, Page, Load, Empty, Fold, Save } from './lib.js';

/** Что сайт подставляет сам: название и раздел, где это меняют. */
const C = ['#/contacts', 'Контакты'], R = ['#/settings', 'Правила записи'];
const VARS = {
  legal: ['Реквизиты', ['#/contacts/legal', 'Реквизиты']], phone: ['Телефон', C], email: ['Почта', C], address: ['Адрес', C], hours: ['Часы работы', ['#/contacts/hours', 'Часы и праздники']], site: ['Адрес сайта'],
  late: ['Сколько ждём опоздавшего', R], cancel: ['За сколько можно отменить', R], prepay: ['Предоплата', R], ready: ['За сколько собираем заказ', R], keep: ['Сколько храним заказ', R],
  months: ['Срок сертификата', R], cert_min: ['Сертификат от', R], cert_max: ['Сертификат до', R], years: ['Сколько храним данные', R],
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const chip = (k, vals) => `<span data-k="${k}" contenteditable="false">${esc(vals[k])}</span>`;
/** Как этот же текст запишет браузер: иначе форма считала бы документ изменённым сразу после открытия. */
const norm = (s) => { const d = document.createElement('div'); d.innerHTML = s; return d.innerHTML; };
const BLOCK = /^(H[1-6]|P|DIV|UL|OL|LI|TABLE|TBODY|THEAD|TR|TD|TH|SECTION|ARTICLE|MAIN|HEADER|FOOTER|BLOCKQUOTE|PRE)$/;

/** Вставили из Word или с другого сайта: остаются абзацы, заголовки, списки, жирный, курсив и ссылки, чужое оформление уходит. */
export function tidy(src, vals) {
  const out = []; let buf = '', ul = [];
  const bold = (n) => { const w = n.style.fontWeight; return w ? w === 'bold' || Number(w) >= 600 : /^(B|STRONG)$/.test(n.nodeName); };
  const trim = (s) => s.replace(/^(?:\s|<br>)+|(?:\s|<br>)+$/g, '');
  const line = (n) => {
    if (n.nodeType === 3) return esc(n.data.replace(/\s+/g, ' '));
    if (n.nodeType !== 1 || /^(STYLE|SCRIPT|TITLE|IMG|SVG|OBJECT)$/i.test(n.nodeName)) return '';
    if (n.nodeName === 'BR') return '<br>';
    if (n.dataset && vals[n.dataset.k]) return chip(n.dataset.k, vals);
    let s = [...n.childNodes].map(line).join('');
    if (!s.trim()) return s;
    if (n.nodeName === 'A' && /^(https?:|mailto:|tel:)/i.test(n.getAttribute('href') || '')) return `<a href="${esc(n.getAttribute('href'))}">${s}</a>`;
    if (bold(n)) s = `<strong>${s}</strong>`;
    return /^(I|EM)$/.test(n.nodeName) ? `<em>${s}</em>` : s;
  };
  const list = () => { if (ul.length) out.push('<ul>' + ul.map((x) => `<li>${x}</li>`).join('') + '</ul>'); ul = []; };
  const para = (s) => { s = trim(s); buf = ''; if (s) { list(); out.push(`<p>${s}</p>`); } };
  const walk = (box) => [...box.childNodes].forEach((n) => {
    if (!BLOCK.test(n.nodeName) && !(n.nodeType === 1 && n.querySelector('p,h1,h2,h3,h4,ul,ol,div'))) { buf += line(n); return; }
    para(buf);
    if (/^H\d$/.test(n.nodeName)) { const s = trim(n.textContent.replace(/\s+/g, ' ')), t = Number(n.nodeName[1]) > 2 ? 'h3' : 'h2'; if (s) { list(); out.push(`<${t}>${esc(s)}</${t}>`); } return; }
    if (/^(UL|OL)$/.test(n.nodeName)) { const s = [...n.querySelectorAll('li')].map((li) => trim([...li.childNodes].filter((x) => !/^(UL|OL)$/.test(x.nodeName)).map(line).join(''))).filter(Boolean); if (s.length) { list(); const t = n.nodeName.toLowerCase(); out.push(`<${t}>${s.map((x) => `<li>${x}</li>`).join('')}</${t}>`); } return; }
    // списки Word приходят абзацами со значком: точки становятся списком, а номера пунктов (3.2.) остаются словами
    const mark = [...n.querySelectorAll('[style]')].find((x) => /mso-list:\s*ignore/i.test(x.getAttribute('style')));
    if (mark) { const m = mark.textContent.trim(); mark.remove(); const s = trim(line(n)); if (/[\dA-Za-zА-Яа-я]/.test(m) && m !== 'o') para(m + ' ' + s); else if (s) ul.push(s); return; }
    walk(n); para(buf);
  });
  walk(new DOMParser().parseFromString(src, 'text/html').body); para(buf); list();
  return out;
}
const plain = (s) => { const out = []; let ul = []; const list = () => { if (ul.length) out.push('<ul>' + ul.map((x) => `<li>${x}</li>`).join('') + '</ul>'); ul = []; }; s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean).forEach((x) => { const m = x.match(/^[•·●*–—-]\s+(.+)$/); if (m) ul.push(esc(m[1])); else { list(); out.push(`<p>${esc(x)}</p>`); } }); list(); return out; };
/** «mail@site.ru», «+7 …», «site.ru/page» → настоящий адрес ссылки; пусто — если это не адрес. */
const href = (u) => { u = u.trim(); return /^(https?:\/\/|mailto:|tel:)\S+$/i.test(u) ? u : /^[^\s@/]+@[^\s@]+\.[^\s@.]+$/.test(u) ? 'mailto:' + u : /^[+\d][\d\s()-]{6,}$/.test(u) ? 'tel:' + u.replace(/[^\d+]/g, '') : /^[^\s/]+\.[^\s.]{2,}/.test(u) && !/\s/.test(u) ? 'https://' + u : ''; };

function Editor({ f, lang, vals, rev, bad }) {
  const el = useRef(null), last = useRef(null), field = useRef(null);
  const [at, setAt] = useState({}), [pick, setPick] = useState(''), [link, setLink] = useState(null);
  useLayoutEffect(() => { el.current.innerHTML = f.v[lang]; last.current = null; setPick(''); setLink(null); setAt({}); document.execCommand('defaultParagraphSeparator', false, 'p'); }, [lang, rev]);
  const look = () => {
    const s = getSelection(); let n = s.rangeCount ? s.anchorNode : null;
    if (!n || !el.current || !el.current.contains(n)) return;
    last.current = s.getRangeAt(0).cloneRange();
    if (n.nodeType === 3) n = n.parentElement;
    const head = !!n.closest('h1,h2,h3');
    const x = { head, li: !!n.closest('li'), bold: !head && document.queryCommandState('bold'), link: !!n.closest('a[href]') };
    setAt((o) => (JSON.stringify(o) === JSON.stringify(x) ? o : x));
  };
  useEffect(() => { document.addEventListener('selectionchange', look); return () => document.removeEventListener('selectionchange', look); }, []);
  const changed = () => { f.set(lang, el.current.innerHTML); look(); };
  /** Вернуть курсор туда, где он стоял до нажатия на кнопку. */
  const back = () => {
    const s = getSelection();
    if (document.activeElement === el.current && el.current.contains(s.anchorNode)) return;
    el.current.focus({ preventScroll: true });
    if (last.current && el.current.contains(last.current.startContainer)) { s.removeAllRanges(); s.addRange(last.current); } else { s.selectAllChildren(el.current); s.collapseToEnd(); }
  };
  const cmd = (c, v) => {
    back(); const s = getSelection();
    // «Список» в Chrome пересобирает строку и уводит курсор в её начало: запоминаем, сколько букв стояло до него, и возвращаем
    let left = 0;
    if (/List$|^formatBlock$/.test(c) && s.isCollapsed && s.anchorNode.nodeType === 3 && s.anchorOffset) { const r = document.createRange(); r.setStart(el.current, 0); r.setEnd(s.anchorNode, s.anchorOffset); left = r.toString().length; }
    document.execCommand(c, false, v);
    if (left) { const w = document.createTreeWalker(el.current, 4); while (w.nextNode()) { const n = w.currentNode; if (n.data.length >= left) { s.collapse(n, left); break; } left -= n.data.length; } }
    changed();
  };
  const insert = (list) => { const one = list.length === 1 && list[0].match(/^<p>([\s\S]*)<\/p>$/); if (list.length) cmd('insertHTML', one ? one[1] : list.join('')); };
  const paste = (e) => { e.preventDefault(); const d = e.clipboardData, src = d.getData('text/html'), t = d.getData('text/plain'); setPick(''); insert(src ? tidy(src, vals) : plain(t)); };
  const click = (e) => {
    const k = e.target.closest('[data-k]'), a = e.target.closest('a[href]');
    setPick(k ? k.dataset.k : ''); setLink(a ? { a, url: a.getAttribute('href'), err: '' } : null);
  };
  const openLink = () => {
    back(); const s = getSelection(), r = s.getRangeAt(0); let n = r.startContainer; if (n.nodeType === 3) n = n.parentElement;
    const a = n.closest('a[href]');
    if (!a && r.collapsed) { say('Сначала выделите слова, которые станут ссылкой.', { bad: true }); return; }
    setPick(''); setLink({ a, range: r.cloneRange(), url: a ? a.getAttribute('href') : '', err: '' });
    setTimeout(() => field.current && field.current.focus(), 0);
  };
  const setHref = () => {
    const u = href(link.url);
    if (!u) { setLink({ ...link, err: 'Это не похоже на адрес. Нужно, например: shpil.ru/oferta' }); return; }
    if (link.a) { link.a.setAttribute('href', u); changed(); } else { last.current = link.range; cmd('createLink', u); }
    setLink(null);
  };
  const unlink = () => { link.a.replaceWith(...link.a.childNodes); setLink(null); changed(); };
  const B = (o) => html`<button type="button" class=${cx(o.on && 'is-on', o.c)} aria-pressed=${o.on === undefined ? undefined : !!o.on} aria-label=${o.label} title=${o.label} disabled=${o.off} onMouseDown=${(e) => e.preventDefault()} onClick=${o.go}>${o.children}</button>`;
  const v = VARS[pick];
  return html`<section class=${cx('a-card a-doc', bad && 'is-bad')}>
    <div class="a-doc__b"><div class="a-doc__k" role="toolbar" aria-label="Оформление текста">
        <${B} on=${at.head} off=${at.li} go=${() => cmd('formatBlock', at.head ? 'p' : 'h2')}>Заголовок<//><${B} on=${at.li} off=${at.head} go=${() => cmd('insertUnorderedList')}>Список<//>
        <${B} on=${at.bold} off=${at.head} c="is-b" go=${() => cmd('bold')}>Жирный<//><${B} on=${at.link} go=${openLink}>Ссылка<//><${B} c="a-doc__u" label="Отменить последнее действие" go=${() => cmd('undo')}><${Icon} name="undo" size=${20} /><//></div>
      ${link ? html`<form class="a-doc__r" onSubmit=${(e) => { e.preventDefault(); setHref(); }}><input ref=${field} type="text" inputmode="url" autocomplete="off" aria-label="Адрес ссылки" placeholder="Вставьте адрес страницы" value=${link.url} onInput=${(e) => setLink({ ...link, url: e.target.value, err: '' })} onKeyDown=${(e) => { if (e.key === 'Escape') { setLink(null); back(); } }} />
          <${Btn} kind="main" small type="submit">Готово<//>${link.a && html`<${Btn} small onClick=${unlink}>Убрать ссылку<//>`}<${Btn} kind="bare" small icon="x" aria-label="Закрыть" onClick=${() => { setLink(null); back(); }} />${link.err && html`<em class="a-f__e">${link.err}</em>`}</form>`
    : v ? html`<div class="a-doc__r"><p><b>${v[0]}</b> сайт подставляет сам.${v[1] ? html` Поменять можно в разделе <a href=${v[1][0]}>«${v[1][1]}»</a>, и во всех документах станет новое.` : ''}</p><${Btn} kind="bare" small icon="x" aria-label="Закрыть" onClick=${() => setPick('')} /></div>` : null}</div>
    <div class="a-doc__t" ref=${el} contenteditable="true" role="textbox" aria-multiline="true" aria-label=${lang === 'ru' ? 'Текст документа' : 'Текст документа на английском'} lang=${lang} spellcheck="true" onInput=${changed} onPaste=${paste} onDrop=${(e) => { if (![...e.dataTransfer.types].includes('text/html') || e.dataTransfer.files.length) e.preventDefault(); }} onClick=${click}></div>
    ${bad && html`<em class="a-f__e a-doc__e">${bad}</em>`}
    <${Fold} title="Подставить из настроек" hint="телефон, сроки, реквизиты"><p class="a-sub">Нажмите, и значение встанет туда, где был курсор. Поменяется в настройках, поменяется и в документе.</p><div class="a-chips a-gap">${Object.keys(VARS).filter((k) => vals[k]).map((k) => html`<button type="button" class="a-chip" key=${k} onMouseDown=${(e) => e.preventDefault()} onClick=${() => cmd('insertHTML', chip(k, vals) + ' ')}>${VARS[k][0]}<small>${vals[k].length > 34 ? vals[k].slice(0, 32) + '…' : vals[k]}</small></button>`)}</div><//></section>`;
}

function Doc({ first, up }) {
  const lay = (x) => ({ ru: norm(x.ru), ...(x.en === undefined ? {} : { en: norm(x.en) }) });
  const [doc, setDoc] = useState(first), [lang, setLang] = useState('ru'), [rev, setRev] = useState(0), was = useRef(null);
  const f = useForm(was.current || (was.current = lay(first)));
  const take = (x, text, o) => { was.current = lay(x); f.reset(was.current); setDoc(x); setRev((n) => n + 1); say(text, o); };
  // ошибка в тексте, который сейчас не открыт: открываем его
  useEffect(() => { const l = Object.keys(f.bad)[0]; if (l && l !== lang && f.v[l] !== undefined) setLang(l); }, [f.bad]);
  const save = async () => {
    const body = Object.fromEntries(Object.entries(f.v).filter(([l, x]) => x !== was.current[l]));
    const r = await f.send(() => api('PUT', '/admin/docs/' + doc.key, body));
    if (r) take(r.doc, body.ru && !body.en && doc.en !== undefined ? 'Документ сохранили. Английский текст прежний: проверьте и его.' : 'Документ сохранили. На сайте уже новый.', { link: [r.doc.url[lang], 'Посмотреть'] });
  };
  const sample = async () => {
    const old = { ru: doc.ru, ...(doc.en === undefined ? {} : { en: doc.en }) }, r = await f.send(() => api('DELETE', '/admin/docs/' + doc.key));
    if (r) take(r.doc, 'Вернули образец студии.', { undo: async () => { const b = await f.send(() => api('PUT', '/admin/docs/' + doc.key, old)); if (b) take(b.doc, 'Вернули ваш текст.'); } });
  };
  return html`<${Page} title=${doc.title} up=${up} lead="Правится как обычный текст, можно вставить готовый из Word. На этот документ ссылаются формы сайта, поэтому покажите изменения юристу или студии." actions=${html`<${Btn} href=${doc.url[lang]} target="_blank" rel="noopener" icon="eye">Открыть на сайте<//>`}>
    <div class="a-narrow a-narrow--l">${doc.en !== undefined && html`<div class="a-doc__l"><span class="a-seg" role="group" aria-label="Язык документа">${[['ru', 'Русский'], ['en', 'English']].map(([l, t]) => html`<button type="button" class=${cx(lang === l && 'is-on')} aria-pressed=${lang === l} onClick=${() => setLang(l)}>${t}</button>`)}</span></div>`}
      <${Editor} f=${f} lang=${lang} vals=${doc.vars[lang]} rev=${rev} bad=${f.bad[lang]} />
      <${Save} f=${f} onSave=${save} extra=${doc.changed && !f.dirty ? html`<${Btn} kind="bare" icon="undo" onClick=${sample}>Вернуть образец<//>` : null} /></div><//>`;
}

export function Docs({ seg }) {
  const d = useLoad(seg[0] ? '/admin/docs/' + encodeURIComponent(seg[0]) : null), up = ['#/contacts/legal', 'Реквизиты и документы'];
  useEffect(() => { if (!seg[0]) go('#/contacts/legal'); }, [seg[0]]);
  if (d.err === 'Такого документа нет.') return html`<${Page} title="Документы" up=${up}><${Empty} icon="info" title="Такого документа нет" /><//>`;
  if (!d.data || d.busy) return html`<${Page} title="Документ" up=${up}><${Load} err=${d.err} load=${d.load} rows=${6} /><//>`;
  return html`<${Doc} key=${seg[0]} first=${d.data.doc} up=${up} />`;
}
