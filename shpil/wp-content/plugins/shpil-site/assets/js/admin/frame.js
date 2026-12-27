// Страница сайта в рамке раздела «Тексты»: обводит то, что можно поменять, говорит админке, на что нажали, и сразу показывает набранное.
// Метки <!--x:ключ--> … <!--/x--> ставит inc/edit.php. С админкой говорим сообщениями, адрес отправителя проверяем.
// Скобки { } у этой функции нужны: без них Safari забывает, кто её позвал, и отправителем считает саму админку
const up = (x) => { parent.postMessage({ shpil: 1, ...x }, location.origin); };
const marks = new Map();                                                   // 'beard_title' или 'faq.2.t' → [[начало, конец], …]: текст может стоять на странице дважды

function scan(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_COMMENT), open = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const m = /^x:(.+)$/.exec(n.data);
    if (m) open.push([m[1], n]);
    else if (n.data === '/x' && open.length) { const [k, a] = open.pop(); if (!marks.has(k)) marks.set(k, []); marks.get(k).push([a, n]); }
  }
}

/* ---------- страница стоит неподвижно ---------- */
const stage = document.querySelector('.hero__stage');
if (stage) {                                                               // второй и третий кадр первого экрана видны только при прокрутке: ставим их рядом
  const box = document.createElement('div');
  box.className = 'xe-acts';
  stage.querySelectorAll('.act--2, .act--3').forEach((a) => box.append(a));
  stage.after(box);
}
document.querySelectorAll('details').forEach((d) => { d.removeAttribute('name'); d.open = true; });
document.querySelectorAll('img[loading]').forEach((i) => { i.loading = 'eager'; });
scan(document.body);

/* ---------- рамки ---------- */
const span = ([a, b]) => { const r = document.createRange(); r.setStartAfter(a); r.setEndBefore(b); return r; };
const seen = (p) => { let r = span(p).getBoundingClientRect(); if (r.width < 4 || r.height < 4) r = p[0].parentElement.getBoundingClientRect(); return r.width < 4 ? null : r; };
const box = (c) => { const e = document.createElement('i'); e.className = 'xe-box ' + c; e.hidden = true; document.body.append(e); return e; };
const hotBox = box('xe-hot'), onBox = box('xe-on');
let hot = null, on = '';
const put = (el, list) => {
  const r = list.map(seen).filter(Boolean);
  el.hidden = !r.length;
  if (!r.length) return null;
  const x = Math.min(...r.map((q) => q.left)), y = Math.min(...r.map((q) => q.top)), x2 = Math.max(...r.map((q) => q.right)), y2 = Math.max(...r.map((q) => q.bottom));
  Object.assign(el.style, { left: Math.max(2, x + scrollX - 9) + 'px', top: Math.max(2, y + scrollY - 7) + 'px', width: Math.min(innerWidth - 4, x2 - x + 18) + 'px', height: y2 - y + 14 + 'px' });
  return { top: y + scrollY, h: y2 - y };
};
/** Все места ключа: у текста — первое, у списка — от первого пункта до последнего. */
const places = (key) => (marks.has(key) ? [marks.get(key).find(seen) || marks.get(key)[0]] : [...marks].filter(([k]) => k.startsWith(key + '.')).map(([, v]) => v[0]));
const redraw = () => { put(onBox, on ? places(on) : []); put(hotBox, hot ? [hot[1]] : []); };
new ResizeObserver(redraw).observe(document.body);

function at(x, y) {
  const under = document.elementFromPoint(x, y);
  let best = null, size = Infinity;
  for (const [k, list] of marks) for (const p of list) {
    const r = seen(p), home = p[0].parentElement;
    if (!r || x < r.left - 8 || x > r.right + 8 || y < r.top - 6 || y > r.bottom + 6 || !under || !(home.contains(under) || under.contains(home))) continue;
    if (r.width * r.height < size) { size = r.width * r.height; best = [k, p]; }
  }
  return best;
}

/* ---------- мышь и нажатия ---------- */
// то, что меняется не здесь: подсказываем, где
const ELSE = [
  ['.sv__row, .pl__cat, .bd__price, .xe-acts .sh-more', 'Услуги и цены', '#/services'], ['.ms', 'Мастера и график', '#/masters'], ['.pc', 'Товары', '#/products'], ['.of li', 'Промокоды', '#/promos'],
  ['.wk', 'Фото', '#/gallery'], ['.bd__pic, .st figure', 'Фото', '#/gallery/pages'], ['.gf__card', 'Правила записи', '#/settings'], ['.sh-top__info, .ko__l, .sh-map, .sh-foot__cols, .act__live, .ca__live', 'Контакты и часы', '#/contacts'],
];
let raf = 0;
addEventListener('mousemove', (e) => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const h = at(e.clientX, e.clientY); if ((h && h[1]) !== (hot && hot[1])) { hot = h; document.documentElement.classList.toggle('xe-can', !!h); redraw(); up({ hover: h ? h[0] : '' }); } }); });
document.addEventListener('mouseleave', () => { hot = null; redraw(); up({ hover: '' }); });
addEventListener('click', (e) => {
  e.preventDefault(); e.stopPropagation();
  const h = at(e.clientX, e.clientY);
  if (h) { up({ pick: h[0] }); return; }
  const o = ELSE.find(([s]) => e.target.closest(s));
  if (o || e.target.closest('a, button, img, summary, h1, h2, h3, p, table')) up({ other: o ? o.slice(1) : null });
}, true);
['submit', 'dragstart'].forEach((t) => addEventListener(t, (e) => e.preventDefault(), true));

/* ---------- набранное сразу на странице ---------- */
function fill(p, html) { span(p).deleteContents(); const t = document.createElement('template'); t.innerHTML = html; p[1].before(t.content); }
function setList(key, items) {
  const size = () => { let n = 0; while (marks.has(`${key}.${n}.t`)) n++; return n; };
  const row = (i) => { const a = marks.get(`${key}.${i}.t`)[0][0], b = marks.get(`${key}.${i}.d`)[0][0]; let e = a.parentElement; while (!e.contains(b)) e = e.parentElement; return e; };
  while (size() && size() < items.length) {                                // новый пункт — копия последнего с новыми метками
    const n = size(), c = row(n - 1).cloneNode(true), w = document.createTreeWalker(c, NodeFilter.SHOW_COMMENT);
    for (let q = w.nextNode(); q; q = w.nextNode()) q.data = q.data.replace(`x:${key}.${n - 1}.`, `x:${key}.${n}.`);
    row(n - 1).after(c); scan(c);
  }
  while (size() > Math.max(1, items.length)) { const n = size() - 1; row(n).remove(); marks.delete(`${key}.${n}.t`); marks.delete(`${key}.${n}.d`); }
  items.forEach((it, i) => { if (marks.has(`${key}.${i}.t`)) { fill(marks.get(`${key}.${i}.t`)[0], it.t); fill(marks.get(`${key}.${i}.d`)[0], it.d); } });
}
addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.source !== parent || !e.data || !e.data.shpil) return;
  const m = e.data;
  if (m.set) Array.isArray(m.v) ? setList(m.set, m.v) : (marks.get(m.set) || []).forEach((p) => fill(p, m.v));
  if ('show' in m) { on = m.show || ''; const r = put(onBox, on ? places(on) : []); if (r && m.go !== false) scrollTo({ top: r.top + Math.min(r.h, innerHeight * 0.5) / 2 - innerHeight / 2, behavior: m.jump ? 'instant' : 'smooth' }); }
  if ('hover' in m) { const p = m.hover && places(m.hover); put(hotBox, p || []); }
  redraw();
  if (m.hover) put(hotBox, places(m.hover));
});
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => up({ ready: [...new Set([...marks.keys()].map((k) => k.split('.')[0]))] }));
