// Каркас админки: какой раздел открыт, меню слева, счётчики, нижняя полоса на телефоне, «есть новое» раз в 45 секунд.
import { html, render, useState, useEffect, useRef, CFG, store, put, useStore, parse, go, get, setClock, unsaved, ask, say, Layer, Load, Empty, Icon, Btn } from './lib.js';

// раздел → [ файл, экран ]; файлы грузятся, когда раздел открыли
const OWNER = {
  '': ['home', 'Home'], bookings: ['journal', 'Journal'], new: ['new', 'NewBooking'], me: ['me', 'Me'],
  orders: ['sales', 'Orders'], requests: ['sales', 'Requests'], clients: ['sales', 'Clients'], certs: ['certs', 'Certs'], promos: ['promos', 'Promos'],
  services: ['services', 'Services'], masters: ['masters', 'Masters'], products: ['products', 'Products'],
  texts: ['texts', 'Texts'], gallery: ['gallery', 'Gallery'], letters: ['letters', 'Letters'], docs: ['docs', 'Docs'],
  contacts: ['rules', 'Contacts'], settings: ['rules', 'Rules'], notify: ['notify', 'Notify'], account: ['account', 'Account'],
};
const MASTER = { '': ['me', 'Me'], me: ['me', 'Me'], schedule: ['me', 'MySchedule'], account: ['account', 'Account'] };
const MAP = CFG.role === 'owner' ? OWNER : MASTER;
const sum = (keys) => keys.split(' ').reduce((a, k) => a + ((store.counts || {})[k] || 0), 0);

/** Меню слева рисует WordPress; здесь только «где мы» и счётчики. */
function paintMenu(key) {
  const id = 'sh-m-' + ({ '': 'home', new: 'bookings', docs: 'contacts' }[key] ?? key);
  document.querySelectorAll('#adminmenu li.menu-top').forEach((li) => {
    const on = li.id === id, a = li.querySelector('a');
    [li, a].forEach((e) => { if (e) { e.classList.toggle('current', on); e.classList.toggle('wp-not-current-submenu', !on); } });
    if (a) on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
}
function paintCounts() {
  document.querySelectorAll('#adminmenu .sh-n').forEach((b) => { const n = sum(b.dataset.n); b.hidden = !n; b.textContent = n || ''; });
}
const closeMenu = () => { const w = document.getElementById('wpwrap'); if (w) w.classList.remove('wp-responsive-open'); const a = document.querySelector('#wp-admin-bar-menu-toggle a'); if (a) a.setAttribute('aria-expanded', 'false'); };
// меню у имени вверху: выбрали пункт — закрылось. Пальцем WordPress сам его не закрывает, и оно лежит поверх открытого экрана
document.addEventListener('click', (e) => { if (e.target.closest('#wpadminbar .ab-submenu a')) document.querySelectorAll('#wpadminbar .menupop.hover').forEach((x) => x.classList.remove('hover')); });
const openMenu = () => { const a = document.querySelector('#wp-admin-bar-menu-toggle a'); if (a) a.click(); scrollTo(0, 0); };

function useRoute() {
  const [r, setR] = useState(parse());
  const cur = useRef(location.hash);
  useEffect(() => {
    const take = (to) => { cur.current = to; window.SHPIL_MOVES = (window.SHPIL_MOVES || 0) + 1; setR(parse(to)); };
    const on = async () => {
      const to = location.hash;
      if (to === cur.current) return;
      if (!unsaved()) { take(to); return; }
      history.replaceState(null, '', cur.current || '#/');               // остаёмся, пока не ответят
      if (await ask({ title: 'Уйти без сохранения?', text: 'Вы что-то поменяли и ещё не сохранили. Если уйти, изменения пропадут.', yes: 'Уйти', no: 'Остаться', danger: true })) { history.pushState(null, '', to); take(to); }
    };
    const leave = (e) => { if (unsaved()) { e.preventDefault(); e.returnValue = ''; } };
    addEventListener('hashchange', on); addEventListener('beforeunload', leave);
    return () => { removeEventListener('hashchange', on); removeEventListener('beforeunload', leave); };
  }, []);
  return r;
}

/** Нижняя полоса на телефоне: то, что нужно за стойкой каждую минуту. */
function Dock({ at }) {
  const st = useStore();
  const it = CFG.role === 'owner'
    ? [['', 'home', 'Главная'], ['bookings', 'cal', 'Записи', 'confirm open'], ['new', 'plus', 'Записать'], ['orders', 'bag', 'Заказы', 'orders'], [null, 'menu', 'Меню', 'requests certs failed']]
    : [['', 'cal', 'Мои записи'], ['schedule', 'clock', 'Мой график']];
  return html`<nav class="a-dock" aria-label="Быстрый переход">${it.map(([k, icon, title, n]) => {
    const inn = html`<span class="a-dock__i"><${Icon} name=${icon} size=${24} />${n && st.counts && sum(n) ? html`<b>${sum(n)}</b>` : null}</span><span>${title}</span>`;
    return k === null ? html`<button type="button" onClick=${openMenu}>${inn}</button>` : html`<a href=${'#/' + k} class=${(at === k ? 'is-on' : '') + (k === 'new' ? ' is-main' : '')} aria-current=${at === k ? 'page' : undefined}>${inn}</a>`;
  })}</nav>`;
}

function App() {
  const r = useRoute(), key = MAP[r.seg[0] || ''] && (CFG.role === 'owner' || r.seg[0] !== 'me') ? r.seg[0] || '' : '';   // у мастера «Мои записи» и есть главная
  const [scr, setScr] = useState({ key: null, C: null, err: '' });
  const load = () => import(`./${MAP[key][0]}.js`).then((m) => setScr({ key, C: m[MAP[key][1]], err: '' }), () => setScr({ key, C: null, err: 'Раздел не загрузился. Проверьте интернет.' }));
  useEffect(() => { load(); paintMenu(key); closeMenu(); }, [key]);
  useEffect(() => { scrollTo(0, 0); }, [key, scr.key]);
  // есть новое: счётчики и отметка для открытого экрана
  useEffect(() => {
    paintCounts();
    if (CFG.role !== 'owner') return undefined;
    const ask1 = () => document.visibilityState === 'visible' && get('/admin/pulse').then((p) => {
      const was = store.counts, seen = store.stamp;
      setClock(p.now); put(p); paintCounts();
      if (!seen || !was) return;
      [['confirm', 'Новая запись ждёт звонка', '#/'], ['orders', 'Новый заказ из магазина', '#/orders'], ['requests', 'Новый вопрос с сайта', '#/requests'], ['certs', 'Новая заявка на сертификат', '#/certs']].forEach(([k, text, to]) => { if (p.counts[k] > was[k]) say(text, { link: [to, 'Открыть'] }); });
    }, () => {});
    ask1();
    const t = setInterval(ask1, 45000), v = () => ask1();
    document.addEventListener('visibilitychange', v);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', v); };
  }, []);
  const st = useStore();
  useEffect(paintCounts, [JSON.stringify(st.counts)]);
  if (CFG.role !== 'owner' && !store.user.master_id) return html`<${Empty} icon="user" title=${`Здравствуйте, ${store.user.name}!`}><p>Ваш вход пока не привязан к карточке мастера. Попросите владельца пригласить вас ещё раз.</p><${Btn} href=${CFG.urls.logout} icon="exit">Выйти<//><//>`;
  return html`${scr.key === key && scr.C ? html`<${scr.C} key=${key} seg=${r.seg.slice(1)} q=${r.q} />` : html`<div class="a-page"><${Load} err=${scr.err} load=${load} /></div>`}<${Dock} at=${key} /><${Layer} />`;
}

// после смены пароля страница перечитывается: сообщение показываем уже на новой
try { const later = sessionStorage.getItem('shpil-say'); if (later) { sessionStorage.removeItem('shpil-say'); setTimeout(() => say(later), 400); } } catch { /* браузер не даёт ничего запоминать: обойдёмся */ }
const root = document.getElementById('shpil-app');
root.textContent = '';
render(html`<${App} />`, root);
