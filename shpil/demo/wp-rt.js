// WordPress и база данных для витрины: таблицы, записи, рубрики, настройки и пользователи лежат в одном объекте db.
// SQL плагина выполняется как есть: ниже маленький исполнитель SELECT, UPDATE и DELETE. Ответы — строками, как у настоящего $wpdb.
import { PArr, Std, S, L, M, G, Z, I, N, B, F, C, X, CB, VALS, toJS, fromJS, clock, EXIT } from './php-rt.js';

export const db = { tables: {}, auto: {}, posts: [], meta: {}, terms: [], termmeta: {}, rel: {}, options: {}, users: [], usermeta: {}, media: {}, pairs: {} };
/** Окружение: адреса, кто вошёл, какая страница открыта, файлы плагина (шаблоны, логотипы). */
export const env = { base: '', admin: null, user: 0, page: null, inAdmin: false, files: {}, vers: {}, schema: {}, headers: {}, kind: 'local' };
const PRE = 'wp_shpil_';

/* ---------- SQL ---------- */
const TOK = /\s+|'((?:\\[\s\S]|''|[^'\\])*)'|"((?:\\[\s\S]|[^"\\])*)"|`([^`]+)`|(\d+(?:\.\d+)?)|([A-Za-z_][\w$]*)|(<>|!=|<=|>=|[-+*\/%(),.=<>])/g;
const unq = (s) => s.replace(/\\([\s\S])/g, (_, c) => ({ n: '\n', r: '\r', t: '\t', 0: '\0' })[c] ?? c).replace(/''/g, "'");
function lex(sql) { const out = []; TOK.lastIndex = 0; let at = 0, m; while ((m = TOK.exec(sql))) { if (m.index !== at) break; at = TOK.lastIndex; if (m[1] !== undefined) out.push({ t: 'str', v: unq(m[1]) }); else if (m[2] !== undefined) out.push({ t: 'str', v: unq(m[2]) }); else if (m[3] !== undefined) out.push({ t: 'id', v: m[3] }); else if (m[4] !== undefined) out.push({ t: 'num', v: Number(m[4]) }); else if (m[5] !== undefined) out.push({ t: 'id', v: m[5], up: m[5].toUpperCase() }); else if (m[6] !== undefined) out.push({ t: 'op', v: m[6] }); } if (at !== sql.length) throw new Error('SQL: не разобрать «' + sql.slice(at, at + 40) + '»'); return out; }
const AGG = new Set(['COUNT', 'SUM', 'MAX', 'MIN']);
class Parser {
  constructor(sql) { this.sql = sql; this.k = lex(sql); this.i = 0; }
  peek(w) { const x = this.k[this.i]; return !!x && (x.up === w || (x.t === 'op' && x.v === w)); }
  take(w) { if (this.peek(w)) { this.i++; return true; } return false; }
  must(w) { if (!this.take(w)) throw new Error(`SQL: ждали ${w} в «${this.sql.slice(0, 200)}»`); }
  id() { const x = this.k[this.i++]; if (x?.t !== 'id') throw new Error('SQL: ждали имя в «' + this.sql.slice(0, 200) + '»'); return x.v; }
  select() {
    this.must('SELECT'); const q = { items: [], from: null, as: '', where: null, group: null, order: [], limit: null, off: 0 };
    do { if (this.take('*')) { q.items.push({ all: '' }); continue; } const a = this.k[this.i], b = this.k[this.i + 1], c = this.k[this.i + 2]; if (a?.t === 'id' && b?.v === '.' && c?.v === '*') { this.i += 3; q.items.push({ all: a.v }); continue; } const from = this.i, e = this.expr(); q.items.push({ e, as: this.take('AS') ? this.id() : e.t === 'col' ? e.n : this.k.slice(from, this.i).map((x) => x.v).join('') }); } while (this.take(','));
    if (this.take('FROM')) { q.from = this.id(); if (this.k[this.i]?.t === 'id' && !['WHERE', 'GROUP', 'ORDER', 'LIMIT'].includes(this.k[this.i].up)) q.as = this.id(); }
    if (this.take('WHERE')) q.where = this.expr();
    if (this.take('GROUP')) { this.must('BY'); q.group = []; do q.group.push(this.expr()); while (this.take(',')); }
    if (this.take('ORDER')) { this.must('BY'); do { const e = this.expr(); q.order.push([e, this.take('DESC') ? -1 : (this.take('ASC'), 1)]); } while (this.take(',')); }
    if (this.take('LIMIT')) { q.limit = this.k[this.i++].v; if (this.take(',')) { q.off = q.limit; q.limit = this.k[this.i++].v; } }
    return q;
  }
  expr() { let l = this.and(); while (this.take('OR')) l = { t: 'or', l, r: this.and() }; return l; }
  and() { let l = this.not(); while (this.take('AND')) l = { t: 'and', l, r: this.not() }; return l; }
  not() { return this.take('NOT') ? { t: 'not', e: this.not() } : this.cmp(); }
  cmp() {
    let l = this.sum();
    for (;;) {
      const x = this.k[this.i]; if (!x) return l;
      if (x.t === 'op' && ['=', '<>', '!=', '<', '>', '<=', '>='].includes(x.v)) { this.i++; l = { t: 'cmp', op: x.v, l, r: this.sum() }; continue; }
      if (this.take('IS')) { const no = this.take('NOT'); this.must('NULL'); l = { t: 'null', e: l, no }; continue; }
      const no = x.up === 'NOT' && ['IN', 'LIKE', 'BETWEEN'].includes(this.k[this.i + 1]?.up); if (no) this.i++;
      if (this.take('IN')) { this.must('('); const list = []; do list.push(this.sum()); while (this.take(',')); this.must(')'); l = { t: 'in', e: l, list, no }; continue; }
      if (this.take('LIKE')) { l = { t: 'like', e: l, p: this.sum(), no }; continue; }
      if (this.take('BETWEEN')) { const a = this.sum(); this.must('AND'); l = { t: 'between', e: l, a, b: this.sum(), no }; continue; }
      return l;
    }
  }
  sum() { let l = this.mul(); for (;;) { if (this.take('+')) l = { t: 'math', op: '+', l, r: this.mul() }; else if (this.take('-')) l = { t: 'math', op: '-', l, r: this.mul() }; else return l; } }
  mul() { let l = this.one(); for (;;) { if (this.take('*')) l = { t: 'math', op: '*', l, r: this.one() }; else if (this.take('/')) l = { t: 'math', op: '/', l, r: this.one() }; else return l; } }
  one() {
    if (this.take('(')) { if (this.peek('SELECT')) { const q = this.select(); this.must(')'); return { t: 'sub', q }; } const e = this.expr(); this.must(')'); return e; }
    if (this.take('-')) return { t: 'math', op: '-', l: { t: 'lit', v: 0 }, r: this.one() };
    if (this.take('EXISTS')) { this.must('('); const q = this.select(); this.must(')'); return { t: 'exists', q }; }
    const x = this.k[this.i++]; if (!x) throw new Error('SQL: оборвался «' + this.sql.slice(0, 200) + '»');
    if (x.t === 'str' || x.t === 'num') return { t: 'lit', v: x.v }; if (x.up === 'NULL') return { t: 'lit', v: null };
    if (x.t !== 'id') throw new Error('SQL: лишнее «' + x.v + '» в «' + this.sql.slice(0, 200) + '»');
    if (x.up === 'CAST') { this.must('('); const e = this.expr(); this.must('AS'); this.id(); this.must(')'); return { t: 'fn', n: 'INT', a: [e] }; }
    if (this.take('(')) { const a = []; if (this.take('*')) a.push({ t: 'lit', v: 1 }); else if (!this.peek(')')) do a.push(this.expr()); while (this.take(',')); this.must(')'); return { t: 'fn', n: x.up, a }; }
    if (this.take('.')) return { t: 'col', tb: x.v, n: this.id() };
    return { t: 'col', n: x.v };
  }
}
const parsed = new Map();
const parse = (sql, f) => { let q = parsed.get(sql); if (!q) { q = f(new Parser(sql)); if (parsed.size > 800) parsed.clear(); parsed.set(sql, q); } return q; };
const lower = (v) => String(v).toLowerCase();
const cmpSql = (a, b) => (typeof a === 'number' || typeof b === 'number' || typeof a === 'boolean' || typeof b === 'boolean' ? Number(a) - Number(b) || 0 : lower(a) < lower(b) ? -1 : lower(a) > lower(b) ? 1 : 0);
const hasAgg = (e) => !!e && typeof e === 'object' && ((e.t === 'fn' && AGG.has(e.n)) || (e.t !== 'sub' && e.t !== 'exists' && Object.values(e).some((x) => (Array.isArray(x) ? x.some(hasAgg) : hasAgg(x)))));
const num = (v) => (v == null ? null : typeof v === 'boolean' ? (v ? 1 : 0) : Number(v) || 0);
const yes = (v) => v != null && v !== false && Number(v) !== 0;
const likeCache = new Map();
const like = (p) => { let r = likeCache.get(p); if (!r) { r = new RegExp('^' + p.replace(/\\([%_\\])|([%_])|([.*+?^${}()|[\]\\\/])/g, (_, e, w, s) => (e ? (e === '\\' ? '\\\\' : e) : w ? (w === '%' ? '[\\s\\S]*' : '[\\s\\S]') : '\\' + s)) + '$', 'iu'); likeCache.set(p, r); } return r; };
function ev(e, s) {
  switch (e.t) {
    case 'lit': return e.v;
    case 'col': { for (let x = s; x; x = x.up) { if (e.tb ? x.as === e.tb || x.name === e.tb : e.n in x.row) return x.row[e.n]; if (!e.tb && x.out && e.n in x.out) return x.out[e.n]; } throw new Error('SQL: нет колонки ' + e.n); }
    case 'and': { const a = ev(e.l, s); return a != null && !yes(a) ? 0 : yes(a) && yes(ev(e.r, s)) ? 1 : 0; }
    case 'or': return yes(ev(e.l, s)) || yes(ev(e.r, s)) ? 1 : 0;
    case 'not': { const a = ev(e.e, s); return a == null ? null : yes(a) ? 0 : 1; }
    case 'cmp': { const a = ev(e.l, s), b = ev(e.r, s); if (a == null || b == null) return null; const c = cmpSql(a, b); return (e.op === '=' ? c === 0 : e.op === '<>' || e.op === '!=' ? c !== 0 : e.op === '<' ? c < 0 : e.op === '>' ? c > 0 : e.op === '<=' ? c <= 0 : c >= 0) ? 1 : 0; }
    case 'null': return (ev(e.e, s) == null) !== e.no ? 1 : 0;
    case 'in': { const a = ev(e.e, s); if (a == null) return null; return e.list.some((x) => { const b = ev(x, s); return b != null && cmpSql(a, b) === 0; }) !== e.no ? 1 : 0; }
    case 'like': { const a = ev(e.e, s); return a == null ? null : like(String(ev(e.p, s))).test(String(a)) !== e.no ? 1 : 0; }
    case 'between': { const a = ev(e.e, s); return a == null ? null : (cmpSql(a, ev(e.a, s)) >= 0 && cmpSql(a, ev(e.b, s)) <= 0) !== e.no ? 1 : 0; }
    case 'math': { const a = num(ev(e.l, s)), b = num(ev(e.r, s)); return a == null || b == null ? null : e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : b ? a / b : null; }
    case 'sub': { const r = runSelect(e.q, s); return r.length ? Object.values(r[0])[0] : null; }
    case 'exists': return runSelect(e.q, s).length ? 1 : 0;
    case 'fn': {
      if (AGG.has(e.n)) { let g = null; for (let x = s; x && !g; x = x.up) g = x.group; const v = g.map((row) => ev(e.a[0], { ...s, row, group: null })).filter((x) => x != null); if (e.n === 'COUNT') return v.length; if (!v.length) return null; if (e.n === 'SUM') return v.reduce((a, b) => a + num(b), 0); return v.reduce((a, b) => ((cmpSql(b, a) > 0) === (e.n === 'MAX') ? b : a)); }
      const a = (i) => ev(e.a[i], s);
      switch (e.n) {
        case 'INT': return Math.trunc(num(a(0)) ?? 0); case 'IF': return yes(a(0)) ? a(1) : a(2); case 'COALESCE': case 'IFNULL': for (let i = 0; i < e.a.length; i++) { const v = a(i); if (v != null) return v; } return null;
        case 'GREATEST': case 'LEAST': { const v = e.a.map((_, i) => num(a(i))); return v.includes(null) ? null : Math[e.n === 'LEAST' ? 'min' : 'max'](...v); }
        case 'CONCAT': { const v = e.a.map((_, i) => a(i)); return v.includes(null) ? null : v.join(''); } case 'CONCAT_WS': return e.a.slice(1).map((_, i) => a(i + 1)).filter((v) => v != null).join(a(0));
        case 'GET_LOCK': case 'RELEASE_LOCK': return 1; case 'DATE': return String(a(0) ?? '').slice(0, 10); default: throw new Error('SQL: функция ' + e.n);
      }
    }
  }
  throw new Error('SQL: узел ' + e.t);
}
// таблицы плагина и wp_postmeta (склад считается прямо в ней)
function table(name) {
  if (name === 'wp_postmeta') { const rows = []; for (const id in db.meta) for (const k in db.meta[id]) rows.push({ post_id: Number(id), meta_key: k, meta_value: db.meta[id][k] }); return { rows, save: (r) => { db.meta[r.post_id][r.meta_key] = String(r.meta_value); } }; }
  const n = name.replace(PRE, ''); if (!db.tables[n]) throw new Error('SQL: нет таблицы ' + name); return { rows: db.tables[n], n };
}
function runSelect(q, up = null) {
  if (!q.from) { const o = {}; for (const i of q.items) o[i.as] = ev(i.e, up || { row: {} }); return [o]; }
  const t = table(q.from), sc = (row) => ({ row, name: q.from, as: q.as, up });
  let rows = t.rows; if (q.where) rows = rows.filter((r) => yes(ev(q.where, sc(r))));
  const pick = (scope) => { const o = {}; for (const i of q.items) if (i.all !== undefined) Object.assign(o, scope.row); else o[i.as] = ev(i.e, scope); return o; };
  let out;
  if (q.group || q.items.some((i) => i.e && hasAgg(i.e))) {
    const gs = new Map(); if (!q.group) gs.set('', rows); else for (const r of rows) { const k = q.group.map((e) => lower(ev(e, sc(r)))).join('\u0001'); if (!gs.has(k)) gs.set(k, []); gs.get(k).push(r); }
    out = (q.group ? [...gs].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map((x) => x[1]) : [...gs.values()]).map((g) => { const s = { ...sc(g[0] || {}), group: g }; return [pick(s), s]; });
  } else out = rows.map((r) => { const s = sc(r); return [q.order.length ? null : pick(s), s]; });
  if (q.order.length) {
    const keyed = out.map(([o, s]) => { const row = o || pick(s); s.out = row; return [row, q.order.map(([e]) => ev(e, s))]; });
    keyed.sort((a, b) => { for (let i = 0; i < q.order.length; i++) { const x = a[1][i], y = b[1][i], c = x == null ? (y == null ? 0 : -1) : y == null ? 1 : cmpSql(x, y); if (c) return c * q.order[i][1]; } return 0; });
    out = keyed;
  }
  out = out.map((x) => x[0]); return q.limit == null ? out : out.slice(q.off, q.off + q.limit);
}
// откат изменений: START TRANSACTION … ROLLBACK
let undo = null;
const note = (f) => { if (undo) undo.push(f); };
const changed = (row, set) => { let n = 0; const old = {}; for (const k in set) if (row[k] !== set[k]) { old[k] = row[k]; row[k] = set[k]; n = 1; } if (n) note(() => Object.assign(row, old)); return n; };
const colType = (n, k, v) => { const c = env.schema[n]?.cols[k]; if (!c) throw new Error(`SQL: в таблице ${n} нет колонки ${k}`); if (v == null) return c.null ? null : c.def ?? (c.int ? 0 : ''); return c.int ? Math.trunc(typeof v === 'boolean' ? (v ? 1 : 0) : Number(v) || 0) : typeof v === 'string' ? v : Z(v); };
const outRow = (o) => { const a = new PArr(); for (const k in o) { const v = o[k]; a.set(k, v == null ? null : typeof v === 'boolean' ? (v ? '1' : '0') : String(v)); } return a; };
const matches = (w) => { const e = [...w.m]; return (r) => e.every(([k, v]) => (v == null ? r[k] == null : r[k] != null && cmpSql(typeof v === 'number' ? v : Z(v), r[k]) === 0)); };
export const $wpdb = {
  prefix: 'wp_', postmeta: 'wp_postmeta', posts: 'wp_posts', insert_id: 0, last_error: '',
  prepare(sql, ...a) { if (a[0] instanceof PArr) a = VALS(a[0]); let i = 0; return Z(sql).replace(/'%s'|%(?:s|d|f|F|i|%)/g, (t) => { if (t === '%%') return '%'; const v = a[i++]; if (t === '%d') return String(I(v)); if (t === '%f' || t === '%F') return String(N(v)); if (t === '%i') return Z(v); return "'" + Z(v).replace(/[\\'"]/g, '\\$&').replace(/\n/g, '\\n').replace(/\r/g, '\\r') + "'"; }); },
  esc_like: (s) => Z(s).replace(/[_%\\]/g, '\\$&'), get_charset_collate: () => '',
  sel(sql) { return runSelect(parse(sql, (p) => p.select())); },
  get_results(sql) { return L(...this.sel(sql).map(outRow)); },
  get_row(sql) { const r = this.sel(sql); return r.length ? outRow(r[0]) : null; },
  get_var(sql) { const r = this.sel(sql); if (!r.length) return null; const v = Object.values(r[0])[0]; return v == null ? null : typeof v === 'boolean' ? (v ? '1' : '0') : String(v); },
  get_col(sql) { return L(...this.sel(sql).map((r) => { const v = Object.values(r)[0]; return v == null ? null : String(v); })); },
  insert(t, d) {
    const n = Z(t).replace(PRE, ''), sch = env.schema[n], row = {}; const w = {}; for (const [k, v] of d.m) w[k] = v;
    for (const k in sch.cols) row[k] = k in w ? colType(n, k, w[k]) : sch.cols[k].auto ? 0 : sch.cols[k].null ? null : sch.cols[k].def ?? (sch.cols[k].int ? 0 : '');
    for (const k in w) if (!sch.cols[k]) throw new Error(`SQL: в таблице ${n} нет колонки ${k}`);
    for (const u of sch.unique) if (db.tables[n].some((r) => u.every((c) => cmpSql(r[c], row[c]) === 0))) return false;
    const a = Object.keys(sch.cols).find((k) => sch.cols[k].auto); if (a && !row[a]) { db.auto[n] = Math.max(db.auto[n] ?? sch.start, sch.start); row[a] = db.auto[n]++; }
    if (a) this.insert_id = row[a]; db.tables[n].push(row); note(() => { const i = db.tables[n].indexOf(row); if (i >= 0) db.tables[n].splice(i, 1); }); return 1;
  },
  update(t, d, w) { const n = Z(t).replace(PRE, ''), set = {}, f = matches(w); for (const [k, v] of d.m) set[k] = colType(n, k, v); return db.tables[n].filter(f).reduce((s, r) => s + changed(r, set), 0); },
  delete(t, w) { const n = Z(t).replace(PRE, ''), f = matches(w), gone = db.tables[n].filter(f); if (gone.length) { const was = db.tables[n]; db.tables[n] = was.filter((r) => !f(r)); note(() => { db.tables[n] = was; }); } return gone.length; },
  replace(t, d) { const n = Z(t).replace(PRE, ''), pk = env.schema[n].pk, w = new PArr(); for (const k of pk) w.set(k, d.get(k)); const had = this.delete(t, w); this.insert(t, d); return had + 1; },
  query(sql) {
    const s = Z(sql).trim();
    if (/^START TRANSACTION/i.test(s)) { undo = []; return 1; } if (/^COMMIT/i.test(s)) { undo = null; return 1; } if (/^ROLLBACK/i.test(s)) { const u = undo || []; undo = null; u.reverse().forEach((f) => f()); return 1; }
    if (/^SELECT/i.test(s)) return this.sel(s).length;
    const q = parse(s, (p) => { const o = { set: [], where: null }; if (p.take('UPDATE')) { o.up = p.id(); p.must('SET'); do { const k = p.id(); p.must('='); o.set.push([k, p.sum()]); } while (p.take(',')); } else { p.must('DELETE'); p.must('FROM'); o.del = p.id(); } if (p.take('WHERE')) o.where = p.expr(); return o; });
    const t = table(q.up || q.del), hit = t.rows.filter((r) => !q.where || yes(ev(q.where, { row: r })));
    if (q.del) { if (hit.length) { const was = db.tables[t.n]; db.tables[t.n] = was.filter((r) => !hit.includes(r)); note(() => { db.tables[t.n] = was; }); } return hit.length; }
    let n = 0;
    for (const r of hit) { const work = { ...r }; for (const [k, e] of q.set) work[k] = t.save ? String(ev(e, { row: work })) : colType(t.n, k, ev(e, { row: work })); if (t.save) { if (work.meta_value !== r.meta_value) { const old = { ...r }; t.save(work); note(() => t.save(old)); n++; } } else n += changed(r, work); }
    return n;
  },
};
/** Таблицы из «CREATE TABLE …» плагина: колонки, значения по умолчанию, ключи. */
export function readSchema(list) {
  for (const sql of list) {
    const m = /CREATE TABLE (\w+) \(([\s\S]*)\)[^)]*$/.exec(sql), n = m[1].replace(PRE, ''), t = { cols: {}, pk: ['id'], unique: [], start: Number(/AUTO_INCREMENT=(\d+)/.exec(sql)?.[1] || 1) };
    for (const raw of m[2].split('\n')) {
      const l = raw.trim().replace(/,$/, ''); let x; if (!l) continue;
      if ((x = /^PRIMARY KEY\s+\((.+)\)/.exec(l))) t.pk = x[1].split(','); else if ((x = /^UNIQUE KEY \w+ \((.+)\)/.exec(l))) t.unique.push(x[1].split(',')); else if (/^KEY /.test(l)) continue;
      else { x = /^(\w+) (\w+)/.exec(l); const d = /DEFAULT ('([^']*)'|NULL|\d+)/.exec(l), int = /int$/.test(x[2]); t.cols[x[1]] = { int, null: !/NOT NULL/.test(l), def: d && d[1] !== 'NULL' ? (d[2] ?? d[1]) : undefined, auto: /AUTO_INCREMENT/.test(l) }; if (int && t.cols[x[1]].def !== undefined) t.cols[x[1]].def = Number(t.cols[x[1]].def); }
    }
    env.schema[n] = t; db.tables[n] ??= []; db.auto[n] ??= t.start;
  }
}

/* ---------- классы WordPress ---------- */
X.WP_Error = class { constructor(code = '', message = '', data = null) { this.code = code; this.message = message; this.data = data; } get_error_code() { return this.code; } get_error_message() { return this.message; } get_error_data() { return this.data; } get_error_codes() { return L(this.code); } };
X.WP_Post = class { constructor(p) { Object.assign(this, p); } };
X.WP_Term = class { constructor(t) { Object.assign(this, t); } };
const CAPS = { administrator: null, shpil_owner: ['shpil_manage', 'shpil_me', 'read', 'list_users', 'upload_files', 'edit_posts', 'edit_pages'], shpil_barber: ['read', 'shpil_me'] };
X.WP_User = class {
  constructor(u) { this.ID = 0; this.user_login = ''; this.user_email = ''; this.display_name = ''; this.role = ''; Object.assign(this, u); }
  has_cap(c) { return !!this.ID && (this.role === 'administrator' ? true : (CAPS[this.role] || []).includes(c)); }
  set_role(r) { this.role = r; const u = db.users.find((x) => x.ID === this.ID); if (u) u.role = r; }
};
X.WP_Session_Tokens = { get_instance: () => ({ destroy_all() {}, destroy_others() {} }) };
X.WP_REST_Request = class {
  constructor(method, route, p = {}) { this.method = method; this.route = route; this.url = p.url || {}; this.q = p.query || {}; this.json = p.json === undefined ? null : p.json; this.files = p.files || {}; this.order = [this.json && typeof this.json === 'object' ? this.json : {}, this.q, this.url]; }
  get_param(k) { for (const o of this.order) if (Object.prototype.hasOwnProperty.call(o, k)) return fromJS(o[k]); return null; }
  offsetGet(k) { return this.get_param(k); }
  get_json_params() { return this.json && typeof this.json === 'object' ? fromJS(this.json) : null; }
  get_params() { return fromJS(Object.assign({}, ...[...this.order].reverse())); }
  get_file_params() { return fromJS(this.files); }
  get_method() { return this.method; } get_route() { return this.route; }
};
X.WP_REST_Response = class { constructor(data = null, status = 200) { this.data = data; this.status = status; this.headers = {}; } get_data() { return this.data; } get_status() { return this.status; } header(k, v) { this.headers[k] = v; } };
F.is_wp_error = (v) => v instanceof X.WP_Error;

/* ---------- события ---------- */
const hooks = new Map();
const hookOn = (n, f, prio = 10, args = 1) => { if (!hooks.has(n)) hooks.set(n, []); const l = hooks.get(n); l.push({ f, prio, args }); l.sort((a, b) => a.prio - b.prio); return true; };
Object.assign(F, {
  add_action: hookOn, add_filter: hookOn, remove_action: (n, f) => F.remove_filter(n, f), remove_filter: (n, f) => { const l = hooks.get(n); if (l) hooks.set(n, l.filter((h) => h.f !== f)); return true; }, remove_all_actions: (n) => { hooks.delete(n); return true; },
  do_action: (n, ...a) => { for (const h of [...(hooks.get(n) || [])]) CB(h.f)(...a.slice(0, h.args).map(S)); return null; },
  apply_filters: (n, v, ...a) => { for (const h of [...(hooks.get(n) || [])]) v = CB(h.f)(S(v), ...a.slice(0, h.args - 1).map(S)); return v; },
  __return_true: () => true, __return_false: () => false, __return_empty_string: () => '',
});

/* ---------- настройки и временные значения ---------- */
const trans = new Map();
Object.assign(F, {
  get_option: (n, d = false) => { let v = n === 'home' || n === 'siteurl' ? env.base : Object.prototype.hasOwnProperty.call(db.options, n) ? fromJS(db.options[n]) : d; return hooks.has('option_' + n) ? F.apply_filters('option_' + n, v) : v; },
  update_option: (n, v) => { db.options[n] = toJS(v); return true; }, delete_option: (n) => { delete db.options[n]; return true; },
  get_transient: (k) => { const t = trans.get(k); return t && t[1] > clock.now() ? t[0] : false; }, set_transient: (k, v, s) => { trans.set(k, [v, clock.now() + s * 1000]); return true; },
});

/* ---------- записи: услуги, мастера, товары, страницы ---------- */
const post = (id) => db.posts.find((p) => p.ID === I(id)) || null;
const wrap = (p) => (p ? new X.WP_Post(p) : null);
const cur = () => env.page?.post || 0;
const idOf = (p) => (p == null ? cur() : typeof p === 'object' ? p.ID : I(p));
const uniq = (slug, type, id) => { let s = slug, n = 2; while (db.posts.some((p) => p.ID !== id && p.post_type === type && p.post_status !== 'draft' && p.post_name === s)) s = slug + '-' + n++; return s; };
const metaOf = (o, id) => (o[id] ||= {});
/** Следующий номер: как AUTO_INCREMENT, удалённые номера заново не раздаются. */
export const nextId = (k) => { const have = k === '_posts' ? [...db.posts.map((p) => p.ID), ...Object.keys(db.media).map(Number)] : k === '_terms' ? db.terms.map((t) => t.term_id) : db.users.map((u) => u.ID), id = Math.max(db.auto[k] || 0, 1 + Math.max(0, ...have)); db.auto[k] = id + 1; return id; };
const metaStr = (v) => (v instanceof PArr ? JSON.stringify(toJS(v)) : Z(v));
Object.assign(F, {
  get_post: (p = null) => { const id = p && typeof p === 'object' ? p.ID : p == null ? cur() : I(p); return wrap(post(id)); }, get_post_type: (p = null) => post(idOf(p))?.post_type ?? false, get_post_status: (p = null) => post(idOf(p))?.post_status ?? false,
  get_post_field: (f, p = null) => post(idOf(p))?.[f] ?? '', get_the_title: (p = null) => post(idOf(p))?.post_title ?? '',
  get_posts(q) {
    const st = q.get('post_status'), has = st instanceof PArr ? VALS(st) : [st ?? 'publish'], type = q.get('post_type'), tax = q.get('tax_query');
    let r = db.posts.filter((p) => p.post_type === type && (has.includes('any') || has.includes(p.post_status)));
    if (tax) for (const t of VALS(tax)) { const need = (t.get('terms') instanceof PArr ? VALS(t.get('terms')) : [t.get('terms')]).map(I); r = r.filter((p) => (db.rel[p.ID] || []).some((x) => need.includes(x))); }
    r = [...r].sort((a, b) => a.menu_order - b.menu_order || a.ID - b.ID); const n = q.get('posts_per_page') ?? -1;
    return L(...(n > 0 ? r.slice(0, n) : r).map(wrap));
  },
  wp_insert_post(d) { const id = nextId('_posts'), p = { ID: id, post_type: 'post', post_status: 'draft', post_title: '', post_name: '', post_content: '', menu_order: 0, ...Object.fromEntries(d.m) }; if (p.post_status !== 'draft') p.post_name = uniq(p.post_name || F.sanitize_title(p.post_title), p.post_type, id); db.posts.push(p); return id; },
  wp_update_post(d) { const p = post(d.get('ID')); if (!p) return 0; for (const [k, v] of d.m) if (k !== 'ID') p[k] = v; if (!['draft', 'trash'].includes(p.post_status)) p.post_name = uniq(p.post_name || F.sanitize_title(p.post_title), p.post_type, p.ID); return p.ID; },
  wp_trash_post(id) { const p = post(id); if (!p || p.post_status === 'trash') return false; const m = metaOf(db.meta, p.ID); m._wp_trash_meta_status = p.post_status; m._wp_desired_post_slug = p.post_name; p.post_status = 'trash'; p.post_name += '__trashed'; return wrap(p); },
  wp_untrash_post(id) { const p = post(id); if (!p || p.post_status !== 'trash') return false; const m = metaOf(db.meta, p.ID), was = m._wp_trash_meta_status; p.post_status = F.apply_filters('wp_untrash_post_status', 'draft', p.ID, was); p.post_name = uniq(m._wp_desired_post_slug || p.post_name.replace(/__trashed$/, ''), p.post_type, p.ID); delete m._wp_trash_meta_status; delete m._wp_desired_post_slug; return wrap(p); },
  get_post_meta: (id, k = '', one = false) => { const v = db.meta[I(id)]?.[k]; return one ? v ?? '' : v === undefined ? L() : L(v); }, update_post_meta: (id, k, v) => { metaOf(db.meta, I(id))[k] = metaStr(v); return true; }, delete_post_meta: (id, k) => { delete metaOf(db.meta, I(id))[k]; return true; },
  get_post_thumbnail_id: (p = null) => I(db.meta[idOf(p)]?._thumbnail_id ?? 0), set_post_thumbnail: (p, a) => { if (!db.media[I(a)]) return false; metaOf(db.meta, idOf(p))._thumbnail_id = String(I(a)); return true; }, delete_post_thumbnail: (p) => { delete metaOf(db.meta, idOf(p))._thumbnail_id; return true; },
  get_page_by_path: (s) => wrap(db.posts.find((p) => p.post_type === 'page' && p.post_name === Z(s).split('/').pop() && p.post_status !== 'trash')), get_edit_post_link: (id) => env.base + '/wp-admin/post.php?post=' + I(id) + '&action=edit',
  wp_cache_delete: () => true, wp_slash: (v) => v, wp_unslash: (v) => v,
});

/* ---------- рубрики ---------- */
const term = (id, tax) => db.terms.find((t) => t.term_id === I(id) && (!tax || t.taxonomy === tax));
const tw = (t) => new X.WP_Term(t);
Object.assign(F, {
  get_the_terms: (p, tax) => { const l = (db.rel[idOf(p)] || []).map((id) => term(id, tax)).filter(Boolean); return l.length ? L(...l.map(tw)) : false; },
  get_terms: (q) => { const tax = q.get('taxonomy'), used = new Set(db.posts.filter((p) => p.post_status === 'publish').flatMap((p) => db.rel[p.ID] || [])); return L(...db.terms.filter((t) => t.taxonomy === tax && (!B(q.get('hide_empty') ?? true) || used.has(t.term_id))).sort((a, b) => a.name.localeCompare(b.name, 'ru')).map(tw)); },
  term_exists: (id, tax) => (term(id, tax) ? M('term_id', I(id)) : null), get_term_meta: (id, k, one = false) => { const v = db.termmeta[I(id)]?.[k]; return one ? v ?? '' : v === undefined ? L() : L(v); }, update_term_meta: (id, k, v) => { metaOf(db.termmeta, I(id))[k] = metaStr(v); return true; },
  wp_insert_term(name, tax, a = null) { const slug = a?.get('slug') || F.sanitize_title(name), same = db.terms.filter((t) => t.taxonomy === tax); if (same.some((t) => t.name.toLowerCase() === name.toLowerCase() && t.slug === slug)) return new X.WP_Error('term_exists', 'A term with the name provided already exists in this taxonomy.'); let s = slug, n = 2; while (db.terms.some((t) => t.slug === s)) s = slug + '-' + n++; const id = nextId('_terms'); db.terms.push({ term_id: id, name, slug: s, taxonomy: tax }); return M('term_id', id, 'term_taxonomy_id', id); },
  wp_update_term(id, tax, a) { const t = term(id, tax); if (!t) return new X.WP_Error('invalid_term', 'Empty Term.'); if (a.has('name')) t.name = a.get('name'); return M('term_id', t.term_id, 'term_taxonomy_id', t.term_id); },
  wp_delete_term: (id) => { db.terms = db.terms.filter((t) => t.term_id !== I(id)); for (const k in db.rel) db.rel[k] = db.rel[k].filter((x) => x !== I(id)); return true; },
  wp_set_object_terms: (id, ids, tax) => { const other = (db.rel[I(id)] || []).filter((x) => term(x)?.taxonomy !== tax); db.rel[I(id)] = [...other, ...VALS(ids).map(I)]; return L(); },
});

/* ---------- фото ---------- */
const img = (id, size) => { const m = db.media[I(id)]; if (!m) return null; return m.sizes[size] || m.sizes.full; };
Object.assign(F, {
  wp_get_attachment_image_src: (id, size = 'thumbnail') => { const s = img(id, size); return s ? L(s[0], s[1], s[2], s !== db.media[I(id)].sizes.full) : false; }, wp_get_attachment_image_url: (id, size = 'thumbnail') => img(id, size)?.[0] ?? false,
  wp_get_attachment_image_srcset: (id, size = 'medium') => db.media[I(id)]?.srcset?.[size] || false, wp_get_attachment_metadata: (id) => { const m = db.media[I(id)]; return m ? M('width', m.w, 'height', m.h) : false; }, wp_attachment_is_image: (id) => !!db.media[I(id)],
  get_the_post_thumbnail_url: (p, size = 'post-thumbnail') => { const id = F.get_post_thumbnail_id(p); return id ? F.wp_get_attachment_image_url(id, size) : false; },
});

/* ---------- люди ---------- */
const uwrap = (u) => (u ? new X.WP_User(u) : null), byId = (id) => db.users.find((u) => u.ID === I(id));
Object.assign(F, {
  get_current_user_id: () => env.user, wp_get_current_user: () => uwrap(byId(env.user)) || new X.WP_User({}), get_userdata: (id) => uwrap(byId(id)) || false, current_user_can: (c) => !!uwrap(byId(env.user))?.has_cap(c), user_can: (u, c) => (typeof u === 'object' && u ? u : uwrap(byId(u)))?.has_cap(c) || false,
  get_user_by: (f, v) => uwrap(db.users.find((u) => (f === 'email' ? u.user_email.toLowerCase() === Z(v).toLowerCase() : f === 'login' ? u.user_login === v : u.ID === I(v)))) || false, get_users: (q) => L(...db.users.filter((u) => Z(db.usermeta[u.ID]?.[q.get('meta_key')]) === Z(q.get('meta_value'))).slice(0, q.get('number') ?? 1e6).map(uwrap)),
  get_user_meta: (id, k, one = false) => { const v = db.usermeta[I(id)]?.[k]; return one ? v ?? '' : v === undefined ? L() : L(v); }, update_user_meta: (id, k, v) => { metaOf(db.usermeta, I(id))[k] = metaStr(v); return true; }, delete_user_meta: (id, k) => { delete metaOf(db.usermeta, I(id))[k]; return true; },
  username_exists: (l) => db.users.find((u) => u.user_login === l)?.ID ?? false, email_exists: (e) => db.users.find((u) => u.user_email.toLowerCase() === Z(e).toLowerCase())?.ID ?? false,
  wp_insert_user: (d) => { const id = nextId('_users'); db.users.push({ ID: id, user_login: d.get('user_login'), user_email: d.get('user_email'), display_name: d.get('display_name') ?? d.get('user_login'), role: d.get('role') ?? '' }); return id; },
  wp_update_user: (d) => { const u = byId(d.get('ID')); if (!u) return new X.WP_Error('invalid_user_id', ''); for (const k of ['user_email', 'display_name']) if (d.has(k)) u[k] = d.get(k); return u.ID; },
  get_password_reset_key: () => F.wp_generate_password(20), wp_generate_password: (n = 12) => { const a = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < n; i++) s += a[F.random_int(0, a.length - 1)]; return s; }, wp_rand: (a, b) => F.random_int(a, b), wp_get_all_sessions: () => L(M()), wp_destroy_other_sessions: () => null, wp_set_password: () => null, wp_salt: () => 'shpil-demo',
});

/* ---------- адреса ---------- */
Object.assign(F, {
  home_url: (p = '') => env.base + (p ? '/' + Z(p).replace(/^\//, '') : ''), site_url: (p = '') => F.home_url(p), network_site_url: (p = '') => F.home_url(p), rest_url: (p = '') => env.base + '/wp-json/' + Z(p).replace(/^\//, ''), admin_url: (p = '') => (env.admin ? env.admin(Z(p)) : env.base + '/wp-admin/' + Z(p)),
  wp_login_url: (to = '') => env.base + '/wp-login.php' + (to ? '?redirect_to=' + encodeURIComponent(to) : ''), wp_logout_url: () => env.base + '/wp-login.php?action=logout', untrailingslashit: (s) => Z(s).replace(/[/\\]+$/, ''), get_permalink: (id) => { const p = post(idOf(id)); return p ? env.base + '/' + p.post_name + '/' : false; },
  add_query_arg: (a, url) => { const [u, frag] = Z(url).split('#'), [path, q] = u.split('?'), o = new Map((q || '').split('&').filter(Boolean).map((x) => x.split('='))); for (const [k, v] of a.m) v === false || v == null ? o.delete(String(k)) : o.set(String(k), Z(v)); const s = [...o].map(([k, v]) => (v === undefined ? k : k + '=' + v)).join('&'); return path + (s ? '?' + s : '') + (frag ? '#' + frag : ''); },
  wp_parse_url: (u, part) => { try { const x = new URL(u); return part === C.PHP_URL_HOST ? env.host || x.hostname : M('scheme', x.protocol.slice(0, -1), 'host', x.hostname, 'path', x.pathname); } catch { return null; } },
  esc_url: (u, protos = null) => { u = Z(u).trim(); if (!u) return ''; u = u.replace(/[^a-z0-9\-~+_.?#=!&;,/:%@$|*'()[\]\\\x80-\uffff]/gi, ''); const s = /^([a-z][a-z0-9+.-]*):/i.exec(u); if (s && !(protos ? VALS(protos) : ['http', 'https', 'mailto', 'tel', 'data', 'blob']).includes(s[1].toLowerCase())) return ''; if (!s && !/^[/#?]/.test(u) && !/^[a-z0-9-]+?\.php/i.test(u)) u = 'http://' + u; return u.replace(/&(?!#?\w+;)/g, '&#038;').replace(/&amp;/g, '&#038;').replace(/'/g, '&#039;'); },
});

/* ---------- чистка текста ---------- */
const tags = (s) => s.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?[a-zA-Z!?][^>]*(>|$)/g, '');
const preLess = (s) => s.replace(/<[^>]*?((?=<)|>|$)/g, (m) => (m.includes('>') ? m : m.replace(/</g, '&lt;')));
const cleanField = (s, nl) => { s = Z(s); if (s.includes('<')) s = tags(preLess(s).replace(/<(script|style)[^>]*?>[\s\S]*?<\/\1>/gi, '')).replace(/<\n/g, '&lt;\n'); if (!nl) s = s.replace(/[\r\n\t ]+/g, ' '); s = s.replace(/^[ \t\n\r\0\x0B]+|[ \t\n\r\0\x0B]+$/g, ''); let f = false; for (let m; (m = /%[a-f0-9]{2}/i.exec(s)); ) { s = s.replace(m[0], ''); f = true; } return f ? s.replace(/ +/g, ' ').trim() : s; };
Object.assign(F, {
  wp_strip_all_tags: (s, br = false) => { s = tags(Z(s).replace(/<(script|style)[^>]*?>[\s\S]*?<\/\1>/gi, '')); if (br) s = s.replace(/[\r\n\t ]+/g, ' '); return F.trim(s); },
  sanitize_text_field: (s) => cleanField(s, false), sanitize_textarea_field: (s) => cleanField(s, true), sanitize_key: (s) => Z(s).toLowerCase().replace(/[^a-z0-9_-]/g, ''),
  sanitize_title: (s) => Z(s).toLowerCase().replace(/&.+?;/g, '').replace(/[.\u00a0\u2013\u2014/]/g, '-').replace(/[^%a-z0-9 _-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, ''),
  sanitize_user: (s, strict = false) => { s = tags(Z(s)).replace(/%([a-f0-9]{2})/gi, '').replace(/&.+?;/g, ''); if (strict) s = s.replace(/[^a-z0-9 _.\-@]/gi, ''); return s.replace(/\s+/g, ' ').trim(); }, sanitize_file_name: (s) => Z(s).replace(/[^\w.-]+/g, '-'),
  is_email: (e) => { e = Z(e); if (e.length < 6 || e.indexOf('@', 1) < 0) return false; const [l, ...r] = e.split('@'), d = r.join('@'); if (!/^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~.-]+$/.test(l) || /\.{2,}/.test(d) || /^[\s.]|[\s.]$/.test(d)) return false; const p = d.split('.'); return p.length >= 2 && p.every((x) => !/^[\s-]|[\s-]$/.test(x) && /^[a-z0-9-]+$/i.test(x)) ? e : false; },
  sanitize_email: (e) => { e = Z(e); if (e.length < 6 || e.indexOf('@', 1) < 0) return ''; const i = e.indexOf('@'), l = e.slice(0, i).replace(/[^a-zA-Z0-9!#$%&'*+/=?^_`{|}~.-]/g, ''), d = e.slice(i + 1).replace(/\.{2,}/g, '').replace(/^[ \t\n\r\0\x0B.]+|[ \t\n\r\0\x0B.]+$/g, ''); if (!l || !d) return ''; const p = d.split('.'); if (p.length < 2) return ''; const out = p.map((x) => x.replace(/^[ \t\n\r\0\x0B-]+|[ \t\n\r\0\x0B-]+$/g, '').replace(/[^a-z0-9-]+/gi, '')).filter((x) => x !== ''); return out.length < 2 ? '' : l + '@' + out.join('.'); },
  wp_trim_words: (s, n = 55) => { const w = F.wp_strip_all_tags(s).split(/[\n\r\t ]+/).filter(Boolean); return w.length > n ? w.slice(0, n).join(' ') + '…' : w.join(' '); }, wp_kses: (s) => Z(s),
});

/* ---------- страница, которую сейчас рисуют ---------- */
const codes = new Map();
Object.assign(F, {
  pll_current_language: () => env.page?.lang || false, pll_default_language: () => 'ru', pll_is_translated_post_type: (t) => t === 'page' || t === 'post', pll_get_post: (id, l) => db.pairs[I(id)]?.[l] ?? false,
  is_404: () => env.page?.key === '404', is_front_page: () => env.page?.key === 'home', is_singular: (t = null) => { const p = post(cur()); return !!p && (t == null || (t instanceof PArr ? VALS(t) : [t]).includes(p.post_type)); }, is_page: () => post(cur())?.post_type === 'page', is_embed: () => false, is_admin: () => env.inAdmin, wp_is_serving_rest_request: () => !env.page && !env.inAdmin,
  get_queried_object_id: () => cur(), get_queried_object: () => wrap(post(cur())), have_posts: () => !!env.page && !!env.page.post && !env.page.done, the_post: () => { env.page.done = true; return null; }, get_the_content: () => post(cur())?.post_content ?? '', get_the_excerpt: () => '',
  add_shortcode: (n, f) => { codes.set(n, f); return null; },
  do_shortcode: (s) => Z(s).replace(/\[(\w+)((?:\s+[\w-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s\]"']+))*)\s*\/?\]/g, (all, n, a) => { const f = codes.get(n); if (!f) return all; const p = new PArr(); a.replace(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+))/g, (_, k, x, y, z) => { p.set(k.toLowerCase(), x ?? y ?? z); return ''; }); return Z(CB(f)(p.size ? p : '')); }),
});
// страница из блоков WordPress: убрать служебные комментарии и лишние переводы строк, выполнить шорткоды
hookOn('the_content', (s) => F.do_shortcode(Z(s).replace(/(<!-- wp:paragraph [\s\S]*?-->\s*)<p>/g, '$1<p class="wp-block-paragraph">').replace(/<!-- \/?wp:[\s\S]*?-->\n?/g, '')).replace(/^\s+/, ''));
// последние штрихи WordPress и Rank Math: картинки не тормозят показ, «ленивые» сами подбирают размер, чужие сайты открываются в новой вкладке
hookOn('the_content', (s) => s.replace(/<img [^>]*>/g, (t) => { if (!/ decoding=/.test(t)) t = t.replace('<img ', '<img decoding="async" '); return / loading="lazy"/.test(t) && / srcset=/.test(t) ? t.replace(/ sizes="(?!auto)/, ' sizes="auto, ') : t; }).replace(/<a [^>]*href="(https?:\/\/[^"]*)"[^>]*>/g, (t, u) => (u.startsWith(env.base) || / target=/.test(t) ? t : t.replace(/>$/, ' target="_blank" rel="noopener">'))), 99);

/* ---------- REST ---------- */
export const routes = [];
Object.assign(F, { register_rest_route: (ns, path, a) => { routes.push({ re: new RegExp('^/' + ns + path.replace(/\(\?P</g, '(?<') + '$'), methods: a.get('methods').split(',').map((x) => x.trim()), cb: a.get('callback'), perm: a.get('permission_callback') }); return true; } });
const errorOut = (e) => ({ status: e.data instanceof PArr && e.data.get('status') ? e.data.get('status') : 500, body: { code: e.code, message: e.message, data: toJS(e.data) } });
/** Ответить как wp-json: метод, путь без /wp-json, параметры. Возвращает { status, body, location }. */
export function dispatch(method, path, p = {}, hooksAfter = null) {
  env.page = null; env.inAdmin = false; env.headers = {};
  const hit = routes.filter((r) => r.re.test(path)); if (!hit.length) return { status: 404, body: { code: 'rest_no_route', message: 'Маршрута, соответствующего URL и методу запроса, не найдено.', data: { status: 404 } } };
  const r = hit.find((x) => x.methods.includes(method)); if (!r) return { status: 404, body: { code: 'rest_no_route', message: 'Маршрута, соответствующего URL и методу запроса, не найдено.', data: { status: 404 } } };
  const req = new X.WP_REST_Request(method, path, { ...p, url: { ...r.re.exec(path).groups } });
  if (r.perm && !B(CB(r.perm)(req))) return { status: env.user ? 403 : 401, body: { code: 'rest_forbidden', message: 'Извините, вам не разрешено выполнять данное действие.', data: { status: env.user ? 403 : 401 } } };
  let v;
  try { v = CB(r.cb)(req); } catch (e) { if (!('v' in Object(e)) || e instanceof Error) throw e; v = null; }
  if (hooksAfter) hooksAfter();
  if (v instanceof X.WP_Error) return errorOut(v);
  if (v instanceof X.WP_REST_Response) return { status: v.status, body: toJS(v.data) };
  return { status: 200, body: toJS(v), headers: env.headers };
}

/* ---------- файлы плагина: шаблоны, логотипы ---------- */
const rel = (p) => Z(p).replace(C.SHPIL_DIR, '');
/** Чужие службы (Telegram): отвечает env.net(адрес) → { code, body }; не задан — «связи нет». */
const net = (u) => { const r = env.net?.(Z(u)); return r ? M('code', r.code, 'body', r.body) : new X.WP_Error('demo', 'demo'); };
Object.assign(F, {
  is_readable: (p) => env.files[rel(p)] !== undefined, file_get_contents: (p) => env.files[rel(p)] ?? false, filemtime: (p) => env.vers[rel(p).replace(/^assets\//, '')] ?? false,
  glob: (p) => { const r = rel(p), re = new RegExp('^' + r.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*') + '$'); return L(...Object.keys(env.files).filter((k) => re.test(k)).sort().map((k) => C.SHPIL_DIR + k)); },
  header: (s) => { const i = s.indexOf(':'); env.headers[s.slice(0, i).toLowerCase()] = s.slice(i + 1).trim(); return null; }, wp_redirect: (u) => { env.headers.location = u; return true; }, wp_safe_redirect: (u) => { env.headers.location = u; return true; }, wp_get_environment_type: () => env.kind,
  wp_remote_get: (u) => net(u), wp_remote_post: (u) => net(u), wp_remote_retrieve_body: (r) => Z(r?.get?.('body') ?? ''), wp_remote_retrieve_response_code: (r) => r?.get?.('code') ?? 0, wp_mail: () => true, wp_create_nonce: () => 'demo', wp_nonce_url: (u) => u,
});
// рамка админки, стили, роли, расписание: в витрине этим занимается сохранённая страница, а не код
for (const n of ['register_post_type', 'register_taxonomy', 'add_rewrite_rule', 'add_menu_page', 'add_role', 'remove_role', 'get_role', 'check_admin_referer', 'nocache_headers', 'status_header', 'wp_add_inline_style', 'wp_enqueue_script', 'wp_enqueue_style', 'wp_dequeue_script', 'wp_dequeue_style', 'wp_print_inline_script_tag', 'wp_print_script_tag', 'wp_get_inline_script_tag', 'wp_scripts', 'wp_styles', 'wp_next_scheduled', 'wp_schedule_event', 'wp_clear_scheduled_hook', 'dbDelta', 'unlink', 'file_put_contents', 'wp_mkdir_p', 'get_temp_dir', 'getimagesize', 'media_handle_sideload', 'fastcgi_finish_request', 'shpil_payment_create', 'shpil_pay_url']) F[n] ??= () => null;
F.wp_upload_dir = () => M('basedir', 'uploads', 'baseurl', env.base + '/wp-content/uploads');
delete F.fastcgi_finish_request;
Object.assign(C, { SHPIL_DIR: 'plugin/', SHPIL_URL: '', SHPIL_DB: 6, ABSPATH: '/' });
void EXIT; void G; void Std;
