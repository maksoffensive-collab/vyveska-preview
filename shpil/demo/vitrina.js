// Витрина на страницах сайта и в админке: ответы «сервера», перерисовка страниц после правок в демо-админке, окно «Что получит барбершоп».
// Грузится, когда понадобилось: по первому запросу страницы (ближайшее время, запись, корзина) или если на сайте что-то поменяли.
import { request, page, people } from './state.js';

const D = window.SHPIL_DEMO, NEW = 'shpil-demo-v1-new', en = D.lang === 'en', T = (ru, e) => (en ? e : ru);
const box = { get: () => { try { return sessionStorage.getItem(NEW); } catch { return null; } }, set: (v) => { try { v ? sessionStorage.setItem(NEW, v) : sessionStorage.removeItem(NEW); } catch { /* окно просто не переживёт переход */ } } };

/** Ответ на fetch('/wp-json/shpil/v1' + path): такой же, какой прислал бы настоящий сайт. */
export async function answer(path, o) {
  const head = new Headers(o.headers || {}), method = (head.get('X-HTTP-Method-Override') || o.method || 'GET').toUpperCase(), form = o.body instanceof FormData ? o.body : null;
  const json = (body, status) => new Response(JSON.stringify(body ?? null), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
  let r;
  try { r = await request(method, path, !form && o.body ? JSON.parse(o.body) : null, { user: D.user || 0, form }); }
  catch (e) { console.error('Витрина:', method, path, e); return json({ code: 'demo', message: T('В демо что-то сломалось. Обновите страницу.', 'Something broke in the demo. Please reload the page.') }, 500); }
  if (!D.user && method !== 'GET' && r.status < 400) tell(r.news);
  return json(r.body, r.status);
}
/** Файл, который сайт отдаёт по ссылке (встреча для календаря). */
export async function file(path) {
  const r = await request('GET', path, null, {}); if (r.location) { location.href = r.location; return; }
  if (r.text === undefined) { D.say(T('Не получилось', 'It did not work'), r.body?.message || ''); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([r.text], { type: r.headers['content-type'] || 'text/plain' })); a.download = /filename="?([^";]+)/.exec(r.headers['content-disposition'] || '')?.[1] || 'shpil.ics';
  a.setAttribute('data-demo', ''); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* ---------- страница с нынешними данными ---------- */
export async function render() {
  const q = Object.fromEntries(new URLSearchParams(location.search)), main = document.getElementById('main'), user = D.edit ? (await people()).owner?.id || 0 : 0;
  const r = await page(D.shell ? Number(q.id) || 0 : D.key, D.lang, { user, get: q });
  const clear = (e, next) => { while (e && e.tagName !== 'SCRIPT') { const n = e[next]; if (!e.hasAttribute('data-demo')) e.remove(); e = n; } };
  clear(main.previousElementSibling, 'previousElementSibling'); main.insertAdjacentHTML('beforebegin', r.header);
  const skip = document.querySelector('body > .sh-skip'), bar = document.querySelector('body > .dm-bar'); if (skip && bar) skip.after(bar);     // «Перейти к содержанию» и с клавиатуры, и для чтения вслух идёт первой
  clear(main.nextElementSibling, 'nextElementSibling'); main.insertAdjacentHTML('afterend', r.footer);
  main.innerHTML = r.main;
  if (window.SHPIL) Object.assign(window.SHPIL, r.cfg);
  if (r.title) document.title = r.title;
  if (r.key === '404') document.body.classList.add('sh-p-404');
  if (!D.edit) return;
  // рамка раздела «Тексты»: как на сайте с ?shpil_edit=1 — без скриптов страницы, с подсветкой того, что можно поменять
  document.documentElement.classList.remove('js'); document.body.classList.remove('dm-hero'); document.querySelectorAll('[data-demo]').forEach((e) => e.remove());
  const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: D.frame.css }); await new Promise((ok) => { css.onload = css.onerror = ok; document.head.append(css); });
  await import(D.frame.js);
}

/* ---------- «Что получит барбершоп» ---------- */
/** Из писем и сообщений, которые ушли бы, берём то, что увидит владелец. */
export function tell(news) {
  const tg = news.find((x) => x.channel === 'telegram' && x.body), mail = news.find((x) => x.channel === 'email' && x.event.endsWith('_owner')), client = news.find((x) => x.channel === 'email' && x.event.endsWith('_client'));
  if (!tg && !mail) return;
  const url = (tg?.body.match(/https?:\/\/\S+/) || [])[0] || (mail.body.match(/href="([^"]*\/admin-demo\/[^"]*)"/) || [])[1]?.replaceAll('&amp;', '&') || D.root + '/admin-demo/';
  box.set(JSON.stringify({ text: tg ? tg.body.replace(/\n?[^\n]*https?:\/\/\S+/, '') : '', subject: mail?.subject || '', client: client?.subject || '', url, at: Date.now() }));
  setTimeout(() => later(1500), 900);                        // если страница сейчас сменится (заказ, сертификат), окно покажет уже следующая
}
/** Показать окно. keep — сколько ещё помнить о нём на случай перехода; на новой странице забываем сразу. */
export function later(keep = 0) {
  let n = null; try { n = JSON.parse(box.get() || 'null'); } catch { /* пусто */ } if (!n || D.quiet) return;           // на странице «оплаты» молчим: сначала пусть заплатит
  if (Date.now() - n.at > 60000) { box.set(null); return; }
  document.querySelector('.dm-news')?.remove();
  const el = document.createElement('aside'); el.className = 'dm-news'; el.setAttribute('data-demo', ''); el.setAttribute('aria-label', T('Что получит барбершоп', 'What the barbershop gets'));
  el.innerHTML = `<button type="button" class="dm-news__x" aria-label="${T('Закрыть', 'Close')}">×</button><p class="dm-news__h">${T('Что получит барбершоп', 'What the barbershop gets')}</p><div class="dm-news__tg"><b>${T('Telegram, группа «Шпиль: записи»', 'Telegram, the staff group')}</b><p></p></div><p class="dm-news__m"></p><a class="dm-news__go">${T('Открыть в демо-админке', 'Open the demo admin')}</a>`;
  const [x, , tg, m, go] = el.children; if (n.text) tg.lastChild.textContent = n.text; else tg.remove();
  m.textContent = [n.subject && T('Имя и телефон придут владельцу отдельным письмом.', 'The owner also gets an email with the name and phone.'), n.client && T(`Клиенту уйдёт письмо «${n.client}».`, `The customer gets “${n.client}” by email.`)].filter(Boolean).join(' ') || ''; if (!m.textContent) m.remove();
  go.href = n.url; go.target = '_blank'; x.onclick = () => { el.remove(); box.set(null); };
  // открытое окно записи лежит поверх всего: карточка встаёт внутрь него, а закроют окно — останется на странице
  const over = [...document.querySelectorAll('dialog[open]')].pop(); (over || document.body).append(el); if (over) over.addEventListener('close', () => { if (el.isConnected) document.body.append(el); }, { once: true });
  requestAnimationFrame(() => el.classList.add('is-on')); keep ? setTimeout(() => box.set(null), keep) : box.set(null);
}
