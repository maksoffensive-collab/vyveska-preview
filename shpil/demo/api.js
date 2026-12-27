// Сервер витрины целиком: данные + переведённый PHP. start(seed) → request(метод, путь, тело) отвечает как /wp-json/shpil/v1, page(ключ, язык) рисует страницу.
import { F, C, M, B, S, toJS, isExit, buffer, clock, phpDate, EXIT } from './php-rt.js';
import { db, env, readSchema, dispatch } from './wp-rt.js';
import { boot, newRequest } from './backend.js';

let up = false;
/** seed — из export-seed.php, files — шаблоны и логотипы, user — кто вошёл (номер), base — адрес сайта. */
export function start(seed, { files = {}, vers = {}, base = seed.base, plugin = base + '/wp-content/plugins/shpil-site/', user = 0, kind = 'local' } = {}) {
  C.SHPIL_URL = plugin;
  Object.assign(env, { files, vers, base, user, kind, palette: seed.palette || '' });
  if (!up) { up = true; for (const sql of F.shpil_schema_sql().m.values()) (env.sql ||= []).push(sql); }
  for (const k of Object.keys(db)) delete db[k];
  Object.assign(db, { tables: {}, auto: {}, posts: [], meta: {}, terms: [], termmeta: {}, rel: {}, options: {}, users: [], usermeta: {}, media: {}, pairs: {} }, structuredClone(Object.fromEntries(Object.entries(seed).filter(([k]) => !['base', 'palette'].includes(k)))));
  readSchema(env.sql);
  if (!env.booted) { env.booted = true; newRequest(); boot(); F.do_action('rest_api_init'); }
  newRequest();
}
const body = (v) => (v && typeof v === 'object' ? v : null);
/** Ответ сервера: { status, body } или { status, location } для переходов. */
export function request(method, path, json = null, { user = env.user, files = null } = {}) {
  const [p, q = ''] = path.split('?'), query = {}; for (const [k, v] of new URLSearchParams(q)) { const m = /^(.+)\[(.*)\]$/.exec(k); if (!m) query[k] = v; else { query[m[1]] ??= m[2] === '' ? [] : {}; m[2] === '' ? query[m[1]].push(v) : (query[m[1]][m[2]] = v); } }
  env.user = user; newRequest(query, { REQUEST_METHOD: method }); buffer.s = '';
  let r;
  try { r = dispatch(method, '/shpil/v1' + p, { query, json: body(json), files: files || {} }); }
  catch (e) { if (!isExit(e)) throw e; r = { status: env.headers.location ? 302 : 200, location: env.headers.location, text: buffer.s }; }
  if (r.body == null && buffer.s) r.text = buffer.s;                       // echo + exit: файл для календаря
  if (env.headers.location && !r.location) r = { status: 302, location: env.headers.location };
  try { F.do_action('shutdown'); } catch (e) { if (!isExit(e)) throw e; }
  return r;
}
/** Страница сайта: шапка, содержимое, подвал. key — home, services, … или номер записи (мастер, товар). */
export function page(key, lang = 'ru', { user = 0, get = {} } = {}) {
  env.user = user; env.inAdmin = false; newRequest(get, { REQUEST_METHOD: 'GET' }); env.headers = {};
  const id = typeof key === 'number' ? key : (() => { const slug = toJS(F.shpil_pages())[key]?.slug[lang]; return db.posts.find((p) => p.post_type === 'page' && p.post_name === slug)?.ID || 0; })();
  env.page = { key: typeof key === 'number' ? 'post' : key, lang, post: id, done: false };
  try { const main = F.shpil_main(), title = typeof key === 'number' ? toJS(F.shpil_single_seo())?.[0] || '' : ''; return { main, header: F.shpil_header(), footer: F.shpil_footer(), title }; } finally { env.page = null; }
}
export { db, env, F, C, M, B, S, toJS, clock, phpDate, buffer, newRequest, EXIT };
