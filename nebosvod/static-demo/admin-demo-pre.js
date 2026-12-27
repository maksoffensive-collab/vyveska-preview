/* Демо-админка «Небосвода»: заглушка сервера. Подключается первой в <head>.
   Запросы WordPress к серверу (admin-ajax, REST, загрузка файлов) получают ответ «успешно, пусто» — ничего никуда не уходит. */
(() => {
  const fake = /admin-ajax\.php|\/wp-json\/|[?&]rest_route=|async-upload\.php|admin-post\.php|\/wp-admin\/post\.php/;
  const body = '{"success":true,"data":{}}';
  const X = XMLHttpRequest.prototype, open = X.open, send = X.send;
  X.open = function (method, url, ...rest) {
    this.__nbFake = fake.test(String(url));
    return open.call(this, method, this.__nbFake ? location.href : url, ...rest);
  };
  X.send = function (data) {
    if (!this.__nbFake) return send.call(this, data);
    const x = this;
    const def = (k, v) => Object.defineProperty(x, k, { value: v, configurable: true });
    def('readyState', 4); def('status', 200); def('statusText', 'OK'); def('responseText', body); def('response', body);
    x.getAllResponseHeaders = () => 'content-type: application/json\r\n';
    x.getResponseHeader = (h) => (/content-type/i.test(h) ? 'application/json' : null);
    setTimeout(() => {
      if (typeof x.onreadystatechange === 'function') x.onreadystatechange();
      x.dispatchEvent(new Event('readystatechange'));
      if (typeof x.onload === 'function') x.onload();
      x.dispatchEvent(new Event('load'));
      x.dispatchEvent(new Event('loadend'));
    }, 30);
  };
  const f0 = window.fetch.bind(window);
  window.fetch = (input, init) => (fake.test(String((input && input.url) || input))
    ? Promise.resolve(new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } }))
    : f0(input, init));
  if (navigator.sendBeacon) navigator.sendBeacon = () => true;
  // «сегодня» для формы акции (admin.js берёт его из nbAdmin): настоящий день, а не день, когда снята копия
  const D = window.NB_DEMO || {};
  D.today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' }).format(new Date());
  D.late = D.made ? Math.max(0, Math.floor((Date.parse(D.today) - Date.parse(D.made)) / 6048e5)) * 7 : 0;                     // сколько дней копии, целыми неделями
  D.add = (ymd, n) => { const t = new Date(ymd + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  let nb;
  Object.defineProperty(window, 'nbAdmin', { configurable: true, get: () => nb, set: (v) => { nb = v && v.today ? Object.assign(v, { today: D.today, min: v.min && D.add(v.min, D.late), max: v.max && D.add(v.max, D.late) }) : v; } });
  window.onbeforeunload = null; // WordPress спрашивает «уйти со страницы?» при несохранённых правках — в демо не нужно
  window.addEventListener('beforeunload', (e) => e.stopImmediatePropagation(), true);
})();
