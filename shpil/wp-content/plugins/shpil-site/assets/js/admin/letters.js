// Письма клиентам: тема, заголовок и вступление. Карточка записи, правила и кнопки собираются сами, поэтому рядом всегда живой пример.
import { html, useState, useEffect, useRef, cx, api, say, tryDo, useLoad, useForm, store, Btn, Icon, Page, Card, Load, Empty, Tag, Note, Wrap, Field, Fold, Save } from './lib.js';

const KINDS = [['booking', 'О записи'], ['order', 'О заказе'], ['cert', 'О сертификате']];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Письмо таким, каким его увидит клиент. Рамка без скриптов, высота по содержимому. */
export function MailFrame({ page }) {
  const el = useRef(null);
  const fit = () => { const d = el.current && el.current.contentDocument; if (d && d.body) el.current.style.height = Math.max(200, d.body.scrollHeight) + 'px'; };
  const fill = () => {
    const d = el.current.contentDocument; if (!d || !d.body) return;
    const n = new DOMParser().parseFromString(page, 'text/html');
    d.head.innerHTML = n.head.innerHTML; d.body.innerHTML = n.body.innerHTML; d.body.style.cssText = n.body.style.cssText + ';margin:0;overflow:hidden';
    fit(); [...d.images].forEach((i) => { i.onload = fit; }); setTimeout(fit, 300);
  };
  useEffect(() => { fill(); }, [page]);
  useEffect(() => { const o = new ResizeObserver(fit); o.observe(el.current.parentElement); return () => o.disconnect(); }, []);
  return html`<iframe class="a-mail__f" ref=${el} title="Так письмо увидит клиент" tabindex="-1" sandbox="allow-same-origin" srcdoc="<!doctype html><title>.</title><body>" onLoad=${fill}></iframe>`;
}

function Letter({ x, vars, onSaved }) {
  const f = useForm({ ru: { ...x.ru }, en: { ...x.en } });
  const [lang, setLang] = useState('ru'), [pv, setPv] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const last = useRef(null), live = useRef(0), d = f.v[lang];
  useEffect(() => {
    const n = ++live.current;
    const t = setTimeout(() => api('POST', `/admin/letters/${x.key}/preview`, { lang, ...d }).then((r) => { if (n === live.current) { setPv(r); setErr(''); } }, (e) => { if (n === live.current) setErr(e.message); }), pv ? 400 : 0);
    return () => clearTimeout(t);
  }, [lang, JSON.stringify(d)]);
  const put1 = async (body, text, undo) => {
    const r = await f.send(() => (body ? api('PUT', '/admin/letters/' + x.key, body) : api('DELETE', '/admin/letters/' + x.key)));
    if (!r) return;
    f.reset({ ru: { ...r.letter.ru }, en: { ...r.letter.en } }); onSaved(r.letter); say(text, undo ? { undo } : {});
  };
  const save = () => put1(f.v, 'Письмо сохранили. Следующее уйдёт уже таким.');
  const sample = () => { const was = { ru: x.ru, en: x.en }; put1(null, 'Вернули образец.', () => put1(was, 'Вернули ваш текст.')); };
  const test = async () => { setBusy(true); const r = await tryDo(() => api('POST', `/admin/letters/${x.key}/test`, { lang, ...d })); setBusy(false); if (r) say(r.message, { bad: !r.ok }); };
  /** Вставить {слово} туда, где стоял курсор. */
  const insert = (w) => {
    const el = last.current && last.current.isConnected ? last.current : document.getElementById('a-ru-text');
    const at = last.current ? [el.selectionStart, el.selectionEnd] : [el.value.length, el.value.length];
    const gap = at[0] && !/\s$/.test(el.value.slice(0, at[0])) ? ' ' : '';
    el.focus(); el.setRangeText(gap + '{' + w + '}', at[0], at[1], 'end'); el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const at = (l) => ({ onFocus: (e) => { last.current = e.target; setLang(l); } });
  const set = (l) => html`<${Field} f=${f} k=${l + '.subj'} label="Тема" req maxlength="160" ...${at(l)} /><${Field} f=${f} k=${l + '.title'} label="Заголовок в письме" req maxlength="100" ...${at(l)} />
    <${Field} f=${f} k=${l + '.text'} area rows="3" label="Текст под заголовком" maxlength="1500" hint=${l === 'ru' ? 'Можно оставить пустым: ниже и так стоит карточка.' : ''} ...${at(l)} />`;
  // такого слова в письме нет: клиент увидел бы скобки
  const odd = [...new Set([d.subj, d.title, d.text].join(' ').match(/\{[^{}\n]*\}/g) || [])].filter((w) => !x.vars.includes(w.slice(1, -1).trim()));
  const ruNew = !same(f.v.ru, x.def.ru), enNew = !same(f.v.en, x.def.en);
  return html`<div class="a-mail"><div><${Card}>${set('ru')}
        <${Wrap} f=${f} k="vars" label="Подставить в текст" group hint="Вместо слова в скобках встанут данные этого клиента."><div class="a-chips">${x.vars.map((w) => html`<button type="button" class="a-chip" key=${w} onMouseDown=${(e) => e.preventDefault()} onClick=${() => insert(w)}>${w}<small>${x.kind === 'order' && w === 'номер' ? '№ 1024' : vars[w]}</small></button>`)}</div><//>
        <${Fold} title="На английском" hint=${ruNew && !enNew ? 'русский вы поменяли, проверьте и этот' : 'для тех, кто записался на английской странице'} open=${Object.keys(f.bad).some((k) => k.startsWith('en.'))}>${set('en')}<//><//>
      <${Save} f=${f} onSave=${save} text="Сохранить письмо" extra=${x.changed && !f.dirty ? html`<${Btn} kind="bare" icon="undo" onClick=${sample}>Вернуть образец<//>` : null} /></div>
    <aside class="a-mail__p"><div class="a-prev__l"><${Icon} name="eye" size=${18} />Так увидит клиент<span class="a-seg">${[['ru', 'Русский'], ['en', 'English']].map(([l, t]) => html`<button type="button" class=${cx(lang === l && 'is-on')} aria-pressed=${lang === l} onClick=${() => setLang(l)}>${t}</button>`)}</span></div>
      ${err && html`<${Note} kind="bad" icon="warn">${err}<//>`}${odd.length > 0 && html`<${Note} kind="bad" icon="warn">Слова ${odd.join(', ')} сайт не знает: клиент увидит скобки. Можно вставить только ${x.vars.map((w) => `{${w}}`).join(', ')}.<//>`}
      <div class="a-mail__w"><p class="a-mail__s"><small>Тема</small><b>${pv ? pv.subject : '…'}</b></p>${pv && html`<${MailFrame} page=${pv.html} />`}</div>
      <div class="a-row"><${Btn} icon="send" busy=${busy} onClick=${test}>${busy ? 'Отправляем…' : 'Отправить себе'}<//></div><p class="a-sub">Придёт на ${store.settings.notify.owner_email}. Запись в примере ненастоящая.</p></aside></div>`;
}

export function Letters({ seg }) {
  const d = useLoad('/admin/letters');
  if (!d.data) return html`<${Page} title="Письма клиентам"><${Load} err=${d.err} load=${d.load} rows=${6} /><//>`;
  const x = seg[0] && d.data.items.find((i) => i.key === seg[0]);
  if (seg[0]) return x ? html`<${Page} title=${x.name} lead=${x.when + '.'} up=${['#/letters', 'Все письма']}><${Letter} key=${x.key} x=${x} vars=${d.data.vars} onSaved=${(l) => d.set((o) => ({ ...o, items: o.items.map((i) => (i.key === l.key ? l : i)) }))} /><//>` : html`<${Page} title="Письма клиентам" up=${['#/letters', 'Все письма']}><${Empty} icon="mail" title="Такого письма нет" /><//>`;
  return html`<${Page} title="Письма клиентам" lead="Уходят сами. Вы можете поменять тему, заголовок и текст, а время, цены и кнопки сайт подставит."><div class="a-narrow a-narrow--l">${KINDS.map(([k, t]) => html`<section class="a-list__s" key=${k}><h2>${t}</h2><ul class="a-items">${d.data.items.filter((i) => i.kind === k).map((i) => html`<li key=${i.key}><a class="a-item" href=${'#/letters/' + i.key}><${Icon} name="mail" size=${20} /><span class="a-item__t"><b>${i.name}</b><small>${i.when}</small></span>${i.changed && html`<${Tag} kind="new">Ваш текст<//>`}<${Icon} name="right" size=${18} /></a></li>`)}</ul></section>`)}</div><//>`;
}
