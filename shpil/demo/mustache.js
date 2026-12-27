// Мини-Mustache «Шпиля»: подмножество {{x}} {{{x}}} {{&x}} {{#x}}…{{/x}} {{^x}}…{{/x}} {{! }} {{> partial}} {{.}} a.b.c
// Точная копия inc/engine/mustache.php. Правила одинаковые на обеих сторонах:
// «пусто» = undefined / null / false / '' / [] / {} ; 0 — не пусто; true выводится как 'true'; массивы и объекты в {{x}} — ''.
// Строки-«одиночки» не обрезаются (в отличие от спецификации Mustache): для HTML и писем это неважно, а совпадение PHP/JS важно.
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const empty = (v) => v === undefined || v === null || v === false || v === '' || (Array.isArray(v) && v.length === 0) || (isObj(v) && Object.keys(v).length === 0);
const str = (v) => (v === undefined || v === null || v === false || typeof v === 'object' ? '' : v === true ? 'true' : String(v));

const cache = new Map();
export function parse(tpl) {
  if (cache.has(tpl)) return cache.get(tpl);
  const root = { children: [] }; const stack = [root]; let i = 0;
  const top = () => stack[stack.length - 1];
  while (i < tpl.length) {
    const o = tpl.indexOf('{{', i);
    if (o < 0) { top().children.push({ t: 'text', v: tpl.slice(i) }); break; }
    if (o > i) top().children.push({ t: 'text', v: tpl.slice(i, o) });
    const triple = tpl[o + 2] === '{';
    const close = tpl.indexOf(triple ? '}}}' : '}}', o + 2);
    if (close < 0) throw new Error('mustache: незакрытый тег');
    const body = tpl.slice(o + (triple ? 3 : 2), close).trim();
    i = close + (triple ? 3 : 2);
    if (triple) { top().children.push({ t: 'raw', k: body }); continue; }
    const s = body[0];
    if (s === '!') continue;
    if (s === '&') { top().children.push({ t: 'raw', k: body.slice(1).trim() }); continue; }
    if (s === '>') { top().children.push({ t: 'partial', k: body.slice(1).trim() }); continue; }
    if (s === '#' || s === '^') { const n = { t: s === '#' ? 'sec' : 'inv', k: body.slice(1).trim(), children: [] }; top().children.push(n); stack.push(n); continue; }
    if (s === '/') { const k = body.slice(1).trim(); if (stack.length < 2 || top().k !== k) throw new Error('mustache: лишний {{/' + k + '}}'); stack.pop(); continue; }
    top().children.push({ t: 'var', k: body });
  }
  if (stack.length !== 1) throw new Error('mustache: незакрытая секция {{#' + top().k + '}}');
  cache.set(tpl, root.children);
  return root.children;
}
function lookup(stack, key) {
  if (key === '.') return stack[stack.length - 1];
  const parts = key.split('.');
  for (let i = stack.length - 1; i >= 0; i--) {
    const ctx = stack[i];
    if (isObj(ctx) && Object.prototype.hasOwnProperty.call(ctx, parts[0])) {
      let v = ctx[parts[0]];
      for (let j = 1; j < parts.length; j++) { if (isObj(v) && Object.prototype.hasOwnProperty.call(v, parts[j])) v = v[parts[j]]; else return undefined; }
      return v;
    }
  }
  return undefined;
}
function run(nodes, stack, partials, depth) {
  let out = '';
  for (const n of nodes) {
    if (n.t === 'text') out += n.v;
    else if (n.t === 'var') out += esc(str(lookup(stack, n.k)));
    else if (n.t === 'raw') out += str(lookup(stack, n.k));
    else if (n.t === 'partial') { if (depth > 8) throw new Error('mustache: слишком глубокие partials'); const p = (partials || {})[n.k]; if (p != null) out += run(parse(p), stack, partials, depth + 1); }
    else {
      const v = lookup(stack, n.k);
      if (n.t === 'inv') { if (empty(v)) out += run(n.children, stack, partials, depth); continue; }
      if (empty(v)) continue;
      if (Array.isArray(v)) for (const item of v) { stack.push(item); out += run(n.children, stack, partials, depth); stack.pop(); }
      else { stack.push(v); out += run(n.children, stack, partials, depth); stack.pop(); }
    }
  }
  return out;
}
export const render = (tpl, data, partials) => run(parse(tpl), [data], partials, 0);
