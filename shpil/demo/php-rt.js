// Мини-среда PHP для витрины: массивы-значения, приведение типов, сравнения и та часть стандартных функций, которой пользуется плагин.
// Код самого плагина приходит сюда переведённым (php2js.mjs). WordPress и база — в wp-rt.js.

/* ---------- массив PHP: порядок ключей, числа и строки вперемешку, копия при записи ---------- */
export const nk = (k) => {
  if (typeof k === 'string') { const c = k.charCodeAt(0); return (c > 57 || (c < 48 && c !== 45) || k === '' || !/^(0|-?[1-9]\d{0,14})$/.test(k)) ? k : Number(k); }
  if (typeof k === 'number') return Math.trunc(k);
  return k === true ? 1 : k === false ? 0 : '';
};
export class PArr {
  constructor() { this.m = new Map(); this.n = 0; this.s = false; }
  get size() { return this.m.size; }
  has(k) { return this.m.has(nk(k)); }
  get(k) { const v = this.m.get(nk(k)); return v === undefined ? null : v; }
  set(k, v) { k = nk(k); this.m.set(k, v === undefined ? null : v); if (typeof k === 'number' && k >= this.n) this.n = k + 1; return v; }
  push(v) { this.m.set(this.n++, v === undefined ? null : v); return v; }
  pushAll(...a) { for (const v of a) this.push(v); return this.m.size; }
  sub(k) { k = nk(k); const v = this.m.get(k); if (v instanceof PArr) { if (!v.s) return v; const c = v.clone(); this.m.set(k, c); return c; } if (v == null || v === '') { const c = new PArr(); this.set(k, c); return c; } return v; }
  subpush() { const c = new PArr(); this.push(c); return c; }
  upd(k, f) { const v = f(this.get(k)); this.set(k, v); return v; }
  unset(...path) {
    if (path.length === 1) { this.m.delete(nk(path[0])); return; }
    const v = this.m.get(nk(path[0])); if (v instanceof PArr) this.sub(path[0]).unset(...path.slice(1));
  }
  keys() { return [...this.m.keys()]; }
  values() { return [...this.m.values()]; }
  clone() { const c = new PArr(); c.m = new Map(this.m); c.n = this.n; for (const v of this.m.values()) if (v instanceof PArr) v.s = true; return c; }
  isList() { let i = 0; for (const k of this.m.keys()) if (k !== i++) return false; return true; }
  pop() { if (!this.m.size) return null; const k = [...this.m.keys()].pop(), v = this.m.get(k); this.m.delete(k); this.n = 0; for (const x of this.m.keys()) if (typeof x === 'number' && x >= this.n) this.n = x + 1; return v; }
  shift() { if (!this.m.size) return null; const e = [...this.m]; const v = e[0][1]; this.m = new Map(); this.n = 0; for (const [k, x] of e.slice(1)) typeof k === 'number' ? this.push(x) : this.m.set(k, x); return v; }
}
/** Объект без класса: ( object ) [ … ]. В JSON всегда {}, даже пустой. */
export class Std { constructor(a) { if (a instanceof PArr) for (const [k, v] of a.m) this[k] = v; } }

export const NX = Symbol('next');
export const S = (v) => { if (v instanceof PArr) v.s = true; return v === undefined ? null : v; };
export const W = (v) => (v instanceof PArr ? (v.s ? v.clone() : v) : v == null || v === '' || v === false ? new PArr() : v);
export const L = (...v) => { const a = new PArr(); for (const x of v) a.push(x); return a; };
export const LIST = (v) => L(...v.map(S));
export const M = (...p) => { const a = new PArr(); for (let i = 0; i < p.length; i += 2) p[i] === NX ? a.push(p[i + 1]) : a.set(p[i], p[i + 1]); return a; };
export const SPREAD = (...p) => { const a = new PArr(); for (const x of p) for (const [k, v] of x.m) typeof k === 'number' ? a.push(S(v)) : a.set(k, S(v)); return a; };
export function G(a, k) {
  if (a instanceof PArr) { const v = a.m.get(nk(k)); return v === undefined ? null : v; }
  if (typeof a === 'string') { const i = nk(k); if (typeof i !== 'number') return null; const c = a[i < 0 ? a.length + i : i]; return c === undefined ? null : c; }
  if (a && typeof a === 'object' && a.offsetGet) { const v = a.offsetGet(k); return v === undefined ? null : v; }
  return null;
}
export const P = (o, k) => (o == null ? null : o[k] ?? null);
export const PW = (o, k) => (o[k] = W(o[k]));
export const PS = (o, k, v) => { o[k] = v; return v; };
export const SP = (o) => ({ upd: (k, f) => (o[k] = f(o[k] ?? null)) });
export const IT = (x) => (x instanceof PArr ? [...x.m] : x == null ? [] : x instanceof Std ? Object.entries(x) : [...x].map((v, i) => [i, v]));
export const VALS = (x) => (x instanceof PArr ? [...x.m.values()] : x == null ? [] : x instanceof Std ? Object.values(x) : [...x]);

/* ---------- приведение типов ---------- */
export const Z = (v) => (typeof v === 'string' ? v : v == null || v === false ? '' : v === true ? '1' : typeof v === 'number' ? (Object.is(v, -0) ? '-0' : String(v)) : v instanceof PArr ? 'Array' : typeof v.toString === 'function' ? v.toString() : '');
const NUM = /^\s*[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?/;
const numeric = (s) => { const m = NUM.exec(s); return !!m && s.slice(m[0].length).trim() === ''; };
export const N = (v) => { if (typeof v === 'number') return v; if (typeof v === 'string') { const m = NUM.exec(v); return m ? Number(m[0]) : 0; } return v === true ? 1 : v instanceof PArr ? (v.size ? 1 : 0) : 0; };
export const I = (v) => { const n = Math.trunc(N(v)); return n === 0 || !Number.isFinite(n) ? 0 : n; };
export const FL = N;
export const B = (v) => !(v == null || v === false || v === 0 || v === '' || v === '0' || (v instanceof PArr && v.m.size === 0));
export const AR = (v) => (v == null ? new PArr() : v instanceof PArr ? v : v instanceof Std ? M(...Object.entries(v).flat()) : L(v));
export const OBJ = (v) => (v instanceof PArr ? new Std(v) : v == null ? new Std() : v);
export const NU = (f, v) => (v == null ? null : f(v));
export const MOD = (a, b) => (Math.trunc(a) % Math.trunc(b)) + 0;
export const ADD = (a, b) => {
  if (a instanceof PArr && b instanceof PArr) { const c = a.s ? a.clone() : a; for (const [k, v] of b.m) if (!c.m.has(k)) c.set(k, S(v)); return c; }
  return N(a) + N(b);
};
export function ID(a, b) {
  if (a === b) return true;
  if (a instanceof PArr && b instanceof PArr) { if (a.size !== b.size) return false; const x = [...a.m], y = [...b.m]; return x.every(([k, v], i) => k === y[i][0] && ID(v, y[i][1])); }
  return (a == null && b == null);
}
const sgn = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export function CMP(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return sgn(a, b);
  if (typeof a === 'string' && typeof b === 'string') return numeric(a) && numeric(b) ? sgn(Number(a), Number(b)) : sgn(a, b);
  if (a == null && typeof b === 'string') return sgn('', b); if (b == null && typeof a === 'string') return sgn(a, '');
  if (a == null || b == null || typeof a === 'boolean' || typeof b === 'boolean') return sgn(B(a) ? 1 : 0, B(b) ? 1 : 0);
  if (a instanceof PArr && b instanceof PArr) { if (a.size !== b.size) return sgn(a.size, b.size); for (const [k, v] of a.m) { if (!b.m.has(k)) return 1; const c = CMP(v, b.m.get(k)); if (c) return c; } return 0; }
  if (a instanceof PArr) return 1; if (b instanceof PArr) return -1;
  if (typeof a === 'number' && typeof b === 'string') return numeric(b) ? sgn(a, Number(b)) : sgn(String(a), b);
  if (typeof b === 'number' && typeof a === 'string') return numeric(a) ? sgn(Number(a), b) : sgn(a, String(b));
  return a === b ? 0 : 1;
}
export const EQ = (a, b) => (a instanceof PArr && b instanceof PArr ? a.size === b.size && [...a.m].every(([k, v]) => b.m.has(k) && EQ(v, b.m.get(k))) : CMP(a, b) === 0);

/* ---------- вызовы, вывод, выход ---------- */
export const F = {};                    // функции по имени: стандартные, WordPress и переведённые
export const C = {};                    // константы
export const X = {};                    // классы
export const GLOBALS_ = { v: new PArr() };
export const CB = (f) => {
  if (typeof f === 'function') return f;
  if (typeof f === 'string') { const g = F[f]; if (g) return g; }
  if (f instanceof PArr) { const o = f.get(0), m = f.get(1); const g = (typeof o === 'string' ? X[o] : o)?.[m]; if (g) return g.bind(o); }
  throw new Error('нет такой функции: ' + (typeof f === 'string' ? f : typeof f));
};
class Exit { constructor(v) { this.v = v; } }
export const isExit = (e) => e instanceof Exit;
export const EXIT = (v) => { throw new Exit(v ?? null); };
export const THROW = (e) => { throw e; };
export const NOMATCH = () => { throw new Error('match: нет подходящей ветки'); };
export const buffer = { s: '' };
export const OUT = (s) => { buffer.s += s; };

/* ---------- PHP ⇄ JS ---------- */
export function toJS(v) {
  if (v instanceof PArr) { if (v.isList()) return v.values().map(toJS); const o = {}; for (const [k, x] of v.m) o[k] = toJS(x); return o; }
  if (v instanceof Std) { const o = {}; for (const k of Object.keys(v)) o[k] = toJS(v[k]); return o; }
  return v === undefined ? null : v;
}
export function fromJS(v) {
  if (Array.isArray(v)) { const a = new PArr(); for (const x of v) a.push(fromJS(x)); return a; }
  if (v && typeof v === 'object' && (v.constructor === Object || !v.constructor)) { const a = new PArr(); for (const k of Object.keys(v)) a.set(k, fromJS(v[k])); return a; }
  return v === undefined ? null : v;
}

/* ---------- массивы ---------- */
const cbs = (f) => { const g = CB(f); return (a, b) => N(g(S(a), S(b))); };
const arr = (e) => { const a = new PArr(); for (const [k, v] of e) a.set(k, S(v)); return a; };
Object.assign(F, {
  count: (a) => (a instanceof PArr ? a.size : a == null ? 0 : 1),
  array_map(f, a, ...more) {
    if (f == null) return LIST(VALS(a).map((v, i) => LIST([v, ...more.map((m) => VALS(m)[i] ?? null)])));
    const g = CB(f);
    if (more.length) { const x = VALS(a), y = more.map(VALS), n = Math.max(x.length, ...y.map((z) => z.length)); return L(...Array.from({ length: n }, (_, i) => g(S(x[i] ?? null), ...y.map((z) => S(z[i] ?? null))))); }
    const r = new PArr(); for (const [k, v] of a.m) r.set(k, S(g(S(v)))); return r;
  },
  array_filter(a, f = null, mode = 0) { const r = new PArr(), g = f == null ? B : CB(f); for (const [k, v] of a.m) if (B(mode === 2 ? g(k) : mode === 1 ? g(S(v), k) : g(S(v)))) r.set(k, S(v)); return r; },
  array_column(a, col, idx = null) { const r = new PArr(); for (const row of VALS(a)) { const v = col == null ? S(row) : row instanceof PArr ? (row.has(col) ? S(row.get(col)) : undefined) : row[col]; if (v === undefined) continue; idx == null ? r.push(v) : r.set(row instanceof PArr ? row.get(idx) : row[idx], v); } return r; },
  array_merge: (...as) => SPREAD(...as), array_values: (a) => LIST(a.values()), array_keys: (a) => L(...a.keys()),
  array_unique(a) { const r = new PArr(), seen = []; for (const [k, v] of a.m) if (!seen.some((x) => EQ(x, v))) { seen.push(v); r.set(k, S(v)); } return r; },
  array_slice(a, from, len = null, keep = false) { let e = [...a.m]; from = from < 0 ? Math.max(0, e.length + from) : from; e = e.slice(from, len == null ? undefined : len < 0 ? len : from + len); const r = new PArr(); for (const [k, v] of e) typeof k === 'number' && !keep ? r.push(S(v)) : r.set(k, S(v)); return r; },
  array_sum: (a) => VALS(a).reduce((s, v) => s + N(v), 0),
  array_flip: (a) => { const r = new PArr(); for (const [k, v] of a.m) r.set(v, k); return r; },
  array_fill_keys: (keys, v) => { const r = new PArr(); for (const k of VALS(keys)) r.set(k, S(v)); return r; },
  array_key_exists: (k, a) => (a instanceof PArr ? a.has(k) : a != null && k in a),
  array_intersect: (a, ...bs) => arr([...a.m].filter(([, v]) => bs.every((b) => VALS(b).some((x) => Z(x) === Z(v))))),
  array_intersect_key: (a, ...bs) => arr([...a.m].filter(([k]) => bs.every((b) => b.m.has(k)))),
  array_diff: (a, ...bs) => arr([...a.m].filter(([, v]) => !bs.some((b) => VALS(b).some((x) => Z(x) === Z(v))))),
  array_diff_key: (a, ...bs) => arr([...a.m].filter(([k]) => !bs.some((b) => b.m.has(k)))),
  array_is_list: (a) => a.isList(), in_array: (v, a, strict = false) => VALS(a).some((x) => (strict ? ID(x, v) : EQ(x, v))),
  array_reverse: (a, keep = false) => { const r = new PArr(); for (const [k, v] of [...a.m].reverse()) typeof k === 'number' && !keep ? r.push(S(v)) : r.set(k, S(v)); return r; },
  range: (a, b, step = 1) => { const r = new PArr(); if (a <= b) for (let i = a; i <= b; i += step) r.push(i); else for (let i = a; i >= b; i -= step) r.push(i); return r; },
  end: (a) => { const v = a.values(); return v.length ? v[v.length - 1] : false; }, reset: (a) => { const v = a.values(); return v.length ? v[0] : false; },
  // сортировки возвращают новый массив: переводчик сам кладёт его обратно в переменную
  sort: (a) => LIST(a.values().sort(CMP)), rsort: (a) => LIST(a.values().sort((x, y) => CMP(y, x))), usort: (a, f) => LIST(a.values().sort(cbs(f))),
  uasort: (a, f) => { const c = cbs(f); return arr([...a.m].sort((x, y) => c(x[1], y[1]))); }, uksort: (a, f) => { const c = cbs(f); return arr([...a.m].sort((x, y) => c(x[0], y[0]))); },
  ksort: (a) => arr([...a.m].sort((x, y) => CMP(x[0], y[0]))), krsort: (a) => arr([...a.m].sort((x, y) => CMP(y[0], x[0]))), asort: (a) => arr([...a.m].sort((x, y) => CMP(x[1], y[1]))), arsort: (a) => arr([...a.m].sort((x, y) => CMP(y[1], x[1]))),
  min: (...a) => (a.length === 1 ? VALS(a[0]) : a).reduce((x, y) => (CMP(y, x) < 0 ? y : x)), max: (...a) => (a.length === 1 ? VALS(a[0]) : a).reduce((x, y) => (CMP(y, x) > 0 ? y : x)),
});

/* ---------- числа, проверки ---------- */
const enc = new TextEncoder();
Object.assign(F, {
  abs: (v) => Math.abs(N(v)), intdiv: (a, b) => Math.trunc(I(a) / I(b)) + 0, floor: (v) => Math.floor(N(v)), ceil: (v) => Math.ceil(N(v)), round: (v, p = 0) => { const k = 10 ** p, x = N(v) * k; return (Math.sign(x) * Math.round(Math.abs(x))) / k; },
  intval: I, strval: Z, floatval: FL, boolval: B,
  is_array: (v) => v instanceof PArr, is_string: (v) => typeof v === 'string', is_int: (v) => typeof v === 'number' && Number.isInteger(v), is_numeric: (v) => typeof v === 'number' || (typeof v === 'string' && numeric(v)), is_bool: (v) => typeof v === 'boolean',
  is_callable: (v) => typeof v === 'function' || (typeof v === 'string' && !!F[v]), function_exists: (n) => typeof F[n] === 'function', defined: (n) => C[n] !== undefined, ctype_digit: (s) => typeof s === 'string' && /^[0-9]+$/.test(s),
  checkdate: (m, d, y) => m >= 1 && m <= 12 && d >= 1 && y >= 1 && d <= new Date(Date.UTC(y, m, 0)).getUTCDate(),
  random_int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)), random_bytes: (n) => String.fromCharCode(...crypto.getRandomValues(new Uint8Array(n))), bin2hex: (s) => [...s].map((c) => c.charCodeAt(0).toString(16).padStart(2, '0')).join(''),
  time: () => Math.floor(clock.now() / 1000),
});

/* ---------- строки ---------- */
const trimSet = (chars) => { if (chars == null) return '[ \\t\\n\\r\\0\\x0B]'; return '[' + chars.replace(/[\\\]^]/g, '\\$&').replace(/-/g, '\\-') + ']'; };
const cps = (s) => (/[\ud800-\udfff]/.test(s) ? [...s] : null);
const HTML = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
const escHtml = (s) => Z(s).replace(/&(?!(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);)/gi, '&amp;').replace(/[<>"']/g, (c) => HTML[c]);   // как esc_html: готовые &nbsp; не портит
function sprintf(f, ...a) {
  let i = 0;
  return f.replace(/%(?:(\d+)\$)?([-+0]|'.)*(\d+)?(?:\.(\d+))?([bcdeEfFgGosuxX%])/g, (all, pos, flag, width, prec, t) => {
    if (t === '%') return '%';
    const v = pos ? a[pos - 1] : a[i++]; let s;
    if (t === 'd' || t === 'u') s = String(I(v)); else if (t === 'f' || t === 'F') s = N(v).toFixed(prec == null ? 6 : +prec); else if (t === 'x') s = I(v).toString(16); else if (t === 'X') s = I(v).toString(16).toUpperCase(); else { s = Z(v); if (prec != null) s = s.slice(0, +prec); }
    if (!width) return s;
    const m = all.slice(1).replace(/^\d+\$/, ''), left = /^[^\d]*-/.test(m), pad = /^-?0/.test(m) ? '0' : (/'(.)/.exec(m) || [, ' '])[1];
    if (left) return s.padEnd(+width, pad === '0' ? ' ' : pad);
    return pad === '0' && s[0] === '-' ? '-' + s.slice(1).padStart(+width - 1, '0') : s.padStart(+width, pad);
  });
}
Object.assign(F, {
  strlen: (s) => enc.encode(Z(s)).length, mb_strlen: (s) => (cps(Z(s)) || Z(s)).length, mb_str_split: (s) => L(...[...Z(s)]), strcmp: (a, b) => sgn(Z(a), Z(b)),
  // substr считает байты; плагин режет им только даты и цифры, поэтому знаки и байты здесь одно и то же
  substr: (s, from, len = null) => { s = Z(s); const a = from < 0 ? Math.max(0, s.length + from) : from; return s.slice(a, len == null ? undefined : len < 0 ? s.length + len : a + len); },
  mb_substr: (s, from, len = null) => { s = Z(s); const x = cps(s) || s, a = from < 0 ? Math.max(0, x.length + from) : from, r = x.slice(a, len == null ? undefined : len < 0 ? x.length + len : a + len); return Array.isArray(r) ? r.join('') : r; },
  strpos: (s, x, from = 0) => { const i = Z(s).indexOf(Z(x), from); return i < 0 ? false : i; }, str_contains: (s, x) => Z(s).includes(Z(x)), str_starts_with: (s, x) => Z(s).startsWith(Z(x)), str_ends_with: (s, x) => Z(s).endsWith(Z(x)),
  ucfirst: (s) => { s = Z(s); return s.charAt(0).replace(/[a-z]/, (c) => c.toUpperCase()) + s.slice(1); },
  mb_strtolower: (s) => Z(s).toLowerCase(), mb_strtoupper: (s) => Z(s).toUpperCase(), strtolower: (s) => Z(s).replace(/[A-Z]/g, (c) => c.toLowerCase()), strtoupper: (s) => Z(s).replace(/[a-z]/g, (c) => c.toUpperCase()),
  trim: (s, c = null) => Z(s).replace(new RegExp(`^${trimSet(c)}+|${trimSet(c)}+$`, 'g'), ''), rtrim: (s, c = null) => Z(s).replace(new RegExp(`${trimSet(c)}+$`), ''), ltrim: (s, c = null) => Z(s).replace(new RegExp(`^${trimSet(c)}+`), ''),
  str_pad: (s, n, p = ' ', side = 1) => (side === 0 ? Z(s).padStart(n, p) : Z(s).padEnd(n, p)), implode: (g, a) => (a === undefined ? VALS(g).map(Z).join('') : VALS(a).map(Z).join(Z(g))),
  explode: (d, s, lim = null) => { const p = Z(s).split(d); return lim != null && lim > 0 && p.length > lim ? L(...p.slice(0, lim - 1), p.slice(lim - 1).join(d)) : L(...p); },
  str_replace(from, to, s) { if (s instanceof PArr) return F.array_map((x) => F.str_replace(from, to, x), s); s = Z(s); if (!(from instanceof PArr)) return s.split(Z(from)).join(Z(to)); const f = VALS(from), t = to instanceof PArr ? VALS(to) : null; f.forEach((x, i) => { if (x !== '') s = s.split(Z(x)).join(t ? Z(t[i] ?? '') : Z(to)); }); return s; },
  strtr(s, a, b) { s = Z(s); if (!(a instanceof PArr)) return s.replace(/[\s\S]/g, (c) => { const i = a.indexOf(c); return i < 0 || i >= b.length ? c : b[i]; }); const keys = a.keys().map(String).filter((k) => k !== '').sort((x, y) => y.length - x.length); if (!keys.length) return s; const re = new RegExp(keys.map((k) => k.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')).join('|'), 'g'); return s.replace(re, (c) => Z(a.get(c))); },
  strtok: (s, d) => { const p = Z(s).split(new RegExp('[' + d.replace(/[\\\]^-]/g, '\\$&') + ']')).filter(Boolean); return p.length ? p[0] : false; },
  nl2br: (s, xhtml = true) => Z(s).replace(/\r\n|\n|\r/g, (m) => (xhtml ? '<br />' : '<br>') + m), sprintf, rawurlencode: (s) => encodeURIComponent(Z(s)).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase()),
  html_entity_decode: (s) => Z(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, '\u00a0'),
  esc_html: escHtml, esc_attr: escHtml, base64_encode: (s) => btoa(s), basename: (p, ext = '') => { const b = Z(p).replace(/\/+$/, '').split('/').pop(); return ext && b.endsWith(ext) ? b.slice(0, -ext.length) : b; },
  pathinfo: (p, what = null) => { const b = F.basename(p), i = b.lastIndexOf('.'), name = i > 0 ? b.slice(0, i) : b; return what === 8 ? name : M('basename', b, 'filename', name, 'extension', i > 0 ? b.slice(i + 1) : ''); },
  json_decode: (s) => { try { return fromJS(JSON.parse(s)); } catch { return null; } }, json_encode: (v) => JSON.stringify(toJS(v)), wp_json_encode: (v) => JSON.stringify(toJS(v)),
});
Object.assign(C, { ARRAY_A: 'ARRAY_A', JSON_UNESCAPED_UNICODE: 256, JSON_UNESCAPED_SLASHES: 64, JSON_HEX_TAG: 1, SORT_NUMERIC: 1, STR_PAD_LEFT: 0, PHP_INT_MAX: Number.MAX_SAFE_INTEGER, PHP_URL_HOST: 1, PATHINFO_FILENAME: 8, PREG_SET_ORDER: 2, UPLOAD_ERR_OK: 0, UPLOAD_ERR_INI_SIZE: 1, UPLOAD_ERR_FORM_SIZE: 2 });

/* ---------- регулярные выражения PCRE → JS ---------- */
const rxCache = new Map();
export function rx(p) {
  let r = rxCache.get(p); if (r) return r;
  const open = p[0], close = { '(': ')', '{': '}', '[': ']', '<': '>' }[open] || open, end = p.lastIndexOf(close);
  let src = p.slice(1, end); const mods = p.slice(end + 1), u = mods.includes('u');
  let out = '', cls = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '\\') {
      const n = src[++i];
      if (n === 'x' && src[i + 1] === '{') { const e = src.indexOf('}', i); out += (u ? '\\u{' + src.slice(i + 2, e) + '}' : '\\u' + src.slice(i + 2, e).padStart(4, '0')); i = e; continue; }
      if (n === 'h') { out += cls ? ' \\t\\u00a0' : '[ \\t\\u00a0]'; continue; }
      if (u && (n === 'p' || n === 'P') && src[i + 1] === '{') { const e = src.indexOf('}', i), not = src[i + 2] === '^', k = src.slice(i + 2 + not, e); out += c + (not ? (n === 'p' ? 'P' : 'p') : n) + '{' + (/^[A-Z][a-z]?$/.test(k) ? '' : 'Script=') + k + '}'; i = e; continue; }   // \p{L} одинаково, а \p{Cyrillic} в JS пишется \p{Script=Cyrillic}
      if (n === 'R') { out += '(?:\\r\\n|\\n|\\r)'; continue; }
      if (n === 'A') { out += '^'; continue; } if (n === 'z' || n === 'Z') { out += '$'; continue; }
      if (u && n === 'w') { out += cls ? '\\p{L}\\p{N}_' : '[\\p{L}\\p{N}_]'; continue; } if (u && n === 'W' && !cls) { out += '[^\\p{L}\\p{N}_]'; continue; }
      if (u && n === 'b' && !cls && /[\p{L}\p{N}_)}]$/u.test(out)) { out += '(?![\\p{L}\\p{N}_])'; continue; }   // граница после слова: без просмотра назад, его нет в старых Safari
      if (u && n === 'b' && !cls) { out += '(?:(?<=[\\p{L}\\p{N}_])(?![\\p{L}\\p{N}_])|(?<![\\p{L}\\p{N}_])(?=[\\p{L}\\p{N}_]))'; continue; }
      if (!u && n === 's') { out += cls ? ' \\t\\n\\r\\f\\v' : '[ \\t\\n\\r\\f\\v]'; continue; }
      if (u && !/[dDsSpPtnrfvxu0-9^$\\.*+?()[\]{}|/]/.test(n) && !(cls && n === '-')) { out += n; continue; }   // JS с флагом u не терпит лишних обратных косых
      out += c + n; continue;
    }
    if (c === '[' && !cls) { cls = true; out += c; if (src[i + 1] === '^') out += src[++i]; if (src[i + 1] === ']') { out += '\\]'; i++; } continue; }
    if (c === ']' && cls) cls = false;
    if (!cls && c === '(' && src.startsWith('(?P<', i)) { out += '(?<'; i += 3; continue; }
    if (u && !cls && (c === '{' || c === '}') && !/^\{\d+(,\d*)?\}/.test(src.slice(c === '{' ? i : src.lastIndexOf('{', i)))) { out += '\\' + c; continue; }
    out += c;
  }
  r = { src: out, flags: [...mods].filter((m) => 'ims'.includes(m)).join('') + (u ? 'u' : '') };
  r.g = new RegExp(r.src, r.flags + 'g'); r.one = new RegExp(r.src, r.flags);
  rxCache.set(p, r); return r;
}
const groups = (m, all) => { const a = new PArr(), names = m.groups ? Object.entries(m.groups) : []; let n = m.length; if (!all) while (n > 1 && m[n - 1] === undefined) n--; const nameOf = new Map(); let from = 1; for (const [k, v] of names) { for (let i = from; i < m.length; i++) if (m[i] === v && ![...nameOf.keys()].includes(i)) { nameOf.set(i, k); from = i + 1; break; } } for (let i = 0; i < n; i++) { if (nameOf.has(i)) a.set(nameOf.get(i), m[i] ?? ''); a.set(i, m[i] ?? ''); } return a; };
const repl = (r) => { const parts = []; Z(r).replace(/\$\{(\d{1,2})\}|\$(\d{1,2})|\\(\d{1,2})|([^$\\]+|[\s\S])/g, (_, a, b, c, t) => { parts.push(t !== undefined ? t : Number(a ?? b ?? c)); return ''; }); return (m) => parts.map((x) => (typeof x === 'number' ? m[x] ?? '' : x)).join(''); };
const each = (p, s, f, lim = -1) => { const r = rx(p).g; r.lastIndex = 0; return s.replace(r, (...a) => { if (lim === 0) return a[0]; lim--; const named = typeof a[a.length - 1] === 'object' ? a.pop() : null; const at = a[a.length - 2]; const m = a.slice(0, -2); m.groups = named; m.index = at; return f(m); }); };
Object.assign(F, {
  preg_match(p, s, set = null) { const m = rx(p).one.exec(Z(s)); if (set) set(m ? groups(m) : new PArr()); return m ? 1 : 0; },
  preg_match_all(p, s, set = null, flags = 1) { const r = rx(p).g; r.lastIndex = 0; const all = [...Z(s).matchAll(r)]; if (set) { if (flags & 2) set(L(...all.map((m) => groups(m, true)))); else { const n = all[0]?.length ?? new RegExp(rx(p).src + '|', rx(p).flags).exec('').length; set(L(...Array.from({ length: n }, (_, i) => L(...all.map((m) => m[i] ?? ''))))); } } return all.length; },
  preg_replace(p, r, s, lim = -1) { if (s instanceof PArr) return F.array_map((x) => F.preg_replace(p, r, x, lim), s); s = Z(s); if (!(p instanceof PArr)) return each(p, s, repl(r), lim); const ps = VALS(p), rs = r instanceof PArr ? VALS(r) : null; ps.forEach((x, i) => { s = each(x, s, repl(rs ? rs[i] ?? '' : r), lim); }); return s; },
  preg_replace_callback: (p, f, s) => { const g = CB(f); return each(p, Z(s), (m) => Z(g(groups(m)))); },
  preg_split(p, s, lim = -1, flags = 0) { const out = []; let at = 0; const r = rx(p).g; r.lastIndex = 0; for (const m of Z(s).matchAll(r)) { if (lim > 0 && out.length >= lim - 1) break; if (m[0] === '' && (m.index === 0 || m.index === s.length)) continue; out.push(s.slice(at, m.index)); if (flags & 2) out.push(...m.slice(1).filter((x) => x !== undefined)); at = m.index + m[0].length; } out.push(Z(s).slice(at)); return L(...(flags & 1 ? out.filter((x) => x !== '') : out)); },
  preg_quote: (s, d = null) => Z(s).replace(/[.\\+*?[^\]$(){}=!<>|:\-#/]/g, (c) => (c === '/' && d !== '/' ? c : '\\' + c)),
});

/* ---------- время: у барбершопа Москва, сдвиг +3 без летнего времени ---------- */
export const clock = { now: () => Date.now() };
const OFFSET = { 'Europe/Moscow': 180, UTC: 0 };
const EN_D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], EN_M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const p2 = (n) => String(n).padStart(2, '0');
export function phpDate(f, ms, offset = 0) {
  const d = new Date(ms + offset * 60000), w = d.getUTCDay(); let out = '';
  for (let i = 0; i < f.length; i++) {
    const c = f[i];
    switch (c) {
      case '\\': out += f[++i] ?? ''; break; case 'Y': out += d.getUTCFullYear(); break; case 'y': out += String(d.getUTCFullYear()).slice(-2); break; case 'm': out += p2(d.getUTCMonth() + 1); break; case 'n': out += d.getUTCMonth() + 1; break;
      case 'd': out += p2(d.getUTCDate()); break; case 'j': out += d.getUTCDate(); break; case 'H': out += p2(d.getUTCHours()); break; case 'G': out += d.getUTCHours(); break; case 'i': out += p2(d.getUTCMinutes()); break; case 's': out += p2(d.getUTCSeconds()); break;
      case 'N': out += w || 7; break; case 'w': out += w; break; case 'D': out += EN_D[w].slice(0, 3); break; case 'l': out += EN_D[w]; break; case 'M': out += EN_M[d.getUTCMonth()].slice(0, 3); break; case 'F': out += EN_M[d.getUTCMonth()]; break; case 't': out += new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); break; case 'U': out += Math.floor(ms / 1000); break;
      default: out += c;
    }
  }
  return out;
}
X.DateTimeZone = class { constructor(name) { this.name = name; if (OFFSET[name] === undefined) throw new Error('часовой пояс ' + name); } getName() { return this.name; } };
X.DateTimeImmutable = class DT {
  constructor(s = 'now', tz = null, ms = null) {
    this.tz = tz || new X.DateTimeZone('UTC'); this.off = OFFSET[this.tz.name];
    if (ms !== null) { this.ms = ms; return; }
    if (s === 'now' || !s) { this.ms = Math.floor(clock.now() / 1000) * 1000; return; }
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(s); if (!m) throw new Error('дата ' + s);
    this.ms = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) - this.off * 60000;
  }
  with(ms) { return new DT('', this.tz, ms); }
  format(f) { return phpDate(f, this.ms, this.off); }
  getTimestamp() { return Math.floor(this.ms / 1000); }
  setTimezone(tz) { return new DT('', tz, this.ms); }
  modify(s) {
    let d = new Date(this.ms + this.off * 60000); const left = String(s).replace(/([+-]?\s*\d+)\s*(second|sec|minute|min|hour|day|week|month|year)s?/g, (_, n, u) => {
      n = Number(n.replace(/\s+/g, '')); const step = { second: 1e3, sec: 1e3, minute: 6e4, min: 6e4, hour: 36e5, day: 864e5, week: 6048e5 }[u];
      if (step) d = new Date(d.getTime() + n * step); else if (u === 'month') d.setUTCMonth(d.getUTCMonth() + n); else d.setUTCFullYear(d.getUTCFullYear() + n); return '';
    }).trim();
    if (left === 'midnight' || left === 'today') d.setUTCHours(0, 0, 0, 0); else if (left) throw new Error('modify: ' + s);
    return this.with(d.getTime() - this.off * 60000);
  }
};
Object.assign(F, {
  gmdate: (f, t = null) => phpDate(f, t == null ? clock.now() : I(t) * 1000), strtotime: (s) => { const t = Date.parse(/^\d{4}-\d\d-\d\d$/.test(s) ? s + 'T00:00:00Z' : Z(s).replace(' ', 'T') + 'Z'); return Number.isNaN(t) ? false : t / 1000; }, gmmktime: (h, i, s, m, d, y) => Math.floor(Date.UTC(I(y), I(m) - 1, I(d), I(h), I(i), I(s)) / 1000),
});
Object.assign(C, { MINUTE_IN_SECONDS: 60, HOUR_IN_SECONDS: 3600, DAY_IN_SECONDS: 86400 });

/* ---------- SHA-256: из него делаются ссылки «Моя запись» ---------- */
const K = new Uint32Array(64), H0 = new Uint32Array(8);
{ const f = (x) => ((x - Math.floor(x)) * 4294967296) >>> 0; let n = 2, i = 0; while (i < 64) { let prime = true; for (let j = 2; j * j <= n; j++) if (n % j === 0) { prime = false; break; } if (prime) { if (i < 8) H0[i] = f(Math.sqrt(n)); K[i++] = f(Math.cbrt(n)); } n++; } }
function sha256(bytes) {
  const n = bytes.length, len = ((n + 9 + 63) >> 6) << 6, m = new Uint8Array(len), dv = new DataView(m.buffer), h = Uint32Array.from(H0), w = new Uint32Array(64);
  m.set(bytes); m[n] = 128; dv.setUint32(len - 8, Math.floor(n / 536870912)); dv.setUint32(len - 4, (n * 8) >>> 0);
  const rr = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < len; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) { const a = w[i - 15], b = w[i - 2]; w[i] = (w[i - 16] + (rr(a, 7) ^ rr(a, 18) ^ (a >>> 3)) + w[i - 7] + (rr(b, 17) ^ rr(b, 19) ^ (b >>> 10))) | 0; }
    let [a, b, c, d, e, f, g, q] = h;
    for (let i = 0; i < 64; i++) { const t1 = (q + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0; q = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0; }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += q;
  }
  const out = new Uint8Array(32), od = new DataView(out.buffer); h.forEach((x, i) => od.setUint32(i * 4, x)); return out;
}
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join(''), raw = (b) => String.fromCharCode(...b);
Object.assign(F, {
  hash: (algo, s, bin = false) => { const h = sha256(enc.encode(Z(s))); return bin ? raw(h) : hex(h); }, md5: (s) => F.hash('sha256', s).slice(0, 32),   // md5 нужен только как короткая метка, сам алгоритм не важен
  hash_hmac(algo, s, key, bin = false) { let k = enc.encode(Z(key)); if (k.length > 64) k = sha256(k); const pad = (x) => { const b = new Uint8Array(64).fill(x); k.forEach((v, i) => { b[i] ^= v; }); return b; }; const cat = (a, b) => { const c = new Uint8Array(a.length + b.length); c.set(a); c.set(b, a.length); return c; }; const h = sha256(cat(pad(0x5c), sha256(cat(pad(0x36), enc.encode(Z(s)))))); return bin ? raw(h) : hex(h); },
});
