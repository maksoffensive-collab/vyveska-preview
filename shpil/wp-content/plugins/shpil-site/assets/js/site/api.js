// REST «Шпиля» для сайта (в демо-витрине на те же запросы отвечает сам браузер, BRIEF 14).
const base = () => (window.SHPIL && window.SHPIL.api) || '/wp-json/shpil/v1';
export const lang = () => (window.SHPIL && window.SHPIL.lang) || document.documentElement.lang.slice(0, 2) || 'ru';

export class ApiError extends Error {
  constructor(status, body) {
    super((body && body.message) || (lang() === 'en' ? 'The server did not answer. Try again or call us.' : 'Сервер не ответил. Попробуйте ещё раз или позвоните нам.'));
    this.status = status;
    this.code = body && body.code;
    this.fields = (body && body.data && body.data.fields) || {};
    this.data = (body && body.data) || {};
  }
}

export async function api(method, path, body) {
  const url = base() + path + (method === 'GET' ? (path.includes('?') ? '&' : '?') + 'lang=' + lang() : '');
  let r;
  try {
    r = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify({ lang: lang(), ...body }) : undefined,
      credentials: 'same-origin',
    });
  } catch (e) {
    throw new ApiError(0, { message: lang() === 'en' ? 'No connection. Check the internet and try again.' : 'Нет связи. Проверьте интернет и попробуйте ещё раз.' });
  }
  let j = null;
  try { j = await r.json(); } catch {}
  if (!r.ok) throw new ApiError(r.status, j);
  return j;
}
export const get = (p) => api('GET', p);
export const post = (p, b) => api('POST', p, b || {});
