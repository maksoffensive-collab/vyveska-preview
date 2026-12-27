// Первым в <head>, раньше всех скриптов сайта: запросы к серверу забирает витрина, звонки и чужие ссылки объясняют, что это демо,
// а страница, на которой посетитель что-то поменял, ждёт перерисовки. Обычный скрипт, не модуль.
// Настройки кладёт static-export.mjs: SHPIL_DEMO = { base: '/…/shpil', v, mods, key: 'home' | номер мастера или товара, lang, hero, shell, admin }.
(function () {
  var D = window.SHPIL_DEMO, html = document.documentElement, real = window.fetch, core = null, going = null, en = D.lang === 'en', KEY = 'shpil-demo-v1';
  var has = function (box, k) { try { return window[box].getItem(k); } catch (e) { return null; } };
  D.root = location.origin + D.base; D.api = D.root + '/wp-json/shpil/v1'; D.edit = /[?&]shpil_edit=/.test(location.search);
  /** Главное фото страницы. Пока оно едет, свои 200 КБ витрина не просит: на медленном телефоне фото появлялось бы на полторы секунды позже. Человек что-то нажал — не ждём. */
  var press = new Promise(function (ok) { addEventListener('pointerdown', ok, true); addEventListener('keydown', ok, true); });
  var photo = function () {
    var late = [].filter.call(document.images, function (i) { return i.getAttribute('fetchpriority') === 'high' && !i.complete; }).map(function (i) { return new Promise(function (ok) { i.addEventListener('load', ok); i.addEventListener('error', ok); }); });
    return Promise.race([Promise.all(late), press, new Promise(function (ok) { setTimeout(ok, 4000); })]);
  };
  /** Сервер витрины. Просим сразу все его файлы, а не по очереди: так первый ответ приходит заметно раньше. */
  var bring = function () {
    D.mods.forEach(function (f) { var l = document.createElement('link'); l.rel = 'modulepreload'; l.href = D.base + '/demo/' + f + '?v=' + D.v; document.head.appendChild(l); });
    D.data = ['seed.json', 'files.json'].map(function (f) { return real.call(window, D.base + '/demo/' + f + '?v=' + D.v).then(function (r) { if (!r.ok) throw new Error(f + ' ' + r.status); return r.text(); }); });
    return import(D.base + '/demo/vitrina.js');
  };
  D.core = function () { return core || (core = D.fresh || D.admin ? bring() : photo().then(bring)); };
  var path = function (u) { try { u = new URL(u, location.href).href; } catch (e) { return null; } return u.indexOf(D.api) === 0 ? u.slice(D.api.length) : null; };

  window.fetch = function (u, o) {
    var p = path(typeof u === 'string' ? u : u && u.url ? u.url : String(u));
    if (p === null) return real.apply(this, arguments);
    return D.core().then(function (m) { return m.answer(p, o || {}); });
  };

  /* ---------- на сайте что-то поменяли в демо-админке, или это страница новой карточки: показываем её уже новой ---------- */
  D.fresh = !!(!D.admin && (D.shell || (D.key && (D.edit || has('localStorage', KEY + '-page')))));
  if (D.fresh) { html.classList.add('dm-wait'); setTimeout(function () { html.classList.remove('dm-wait'); }, 8000); }
  D.go = function () {
    return going || (going = !D.fresh ? Promise.resolve() : D.core().then(function (m) { return m.render(); }).catch(function (e) { console.warn('Витрина:', e); }).then(function () {
      html.classList.remove('dm-wait'); if (D.edit) return new Promise(function () {});      // в рамке раздела «Тексты» скрипты сайта не нужны
    }));
  };
  /** Обычные скрипты по порядку: первый экран запускаем, когда страница уже на месте. */
  D.scripts = function (list) { list.reduce(function (p, src) { return p.then(function () { return new Promise(function (ok) { var s = document.createElement('script'); s.src = src; s.onload = s.onerror = ok; document.body.appendChild(s); }); }); }, D.go()); };
  // заказ или сертификат оформили и попали на его страницу: окно «Что получит барбершоп» показываем здесь
  if (!D.admin && !D.edit) addEventListener('DOMContentLoaded', function () { if (has('sessionStorage', KEY + '-new')) D.go().then(D.core).then(function (m) { m.later(); }); });

  // страницы сохранены в один день, а год в подвале должен быть нынешний
  addEventListener('DOMContentLoaded', function () { document.querySelectorAll('.sh-foot__law p').forEach(function (p) { p.innerHTML = p.innerHTML.replace(/© \d{4}/, '© ' + new Date().getFullYear()); }); });

  /* ---------- полоса «Демо-версия» над первым экраном уезжает вместе со страницей, шапка встаёт на её место ---------- */
  if (D.hero && !D.edit) {
    var was = matchMedia('(max-width:760px)').matches ? 44 : 40;                       // столько же в demo.css. Мерить до первой отрисовки нельзя: браузер посчитает всю страницу лишний раз
    var bar = function () { var b = document.querySelector('.dm-bar'), v = Math.max(0, (b ? b.offsetHeight : 0) - Math.max(0, scrollY)); if (v !== was) { was = v; html.style.setProperty('--dm', v + 'px'); } };
    addEventListener('scroll', bar, { passive: true }); addEventListener('resize', bar); addEventListener('load', function () { requestAnimationFrame(bar); });
  }

  /* ---------- звонки, почта и чужие сайты ---------- */
  var SAY = {
    tel: [['Номер выдуманный', 'В демо-версии эта ссылка не работает. На настоящем сайте нажатие сразу набирает номер.'], ['This number is made up', 'The link does not work in the demo. On the real website a tap dials the number.']],
    mail: [['Почта выдуманная', 'В демо-версии эта ссылка не работает. На настоящем сайте откроется письмо на этот адрес.'], ['This address is made up', 'The link does not work in the demo. On the real website it opens a new email.']],
    map: [['Карта в демо выключена', 'На настоящем сайте здесь откроется подробная карта с меткой барбершопа.'], ['The map is off in the demo', 'On the real website a detailed map with the barbershop opens here.']],
    out: [['Ссылка ведёт на другой сайт', 'В демо-версии эта ссылка не работает. На настоящем сайте откроется '], ['This link leaves the website', 'It does not work in the demo. On the real website it opens ']],
  };
  D.say = function (title, text) {
    var d = document.createElement('dialog'); d.className = 'dm-dlg'; d.innerHTML = '<h2></h2><p></p><button type="button"></button>';
    d.children[0].textContent = title; d.children[1].textContent = text; d.children[2].textContent = en ? 'Got it' : 'Понятно';
    d.addEventListener('click', function (e) { if (e.target === d || e.target === d.children[2]) d.close(); }); d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d); d.showModal();
  };
  addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href],[data-map]'), kind = '', p; if (!a || e.button || a.closest('[data-demo]')) return;
    if (a.hasAttribute('data-map')) kind = 'map'; else if (/^tel:/i.test(a.protocol)) kind = 'tel'; else if (/^mailto:/i.test(a.protocol)) kind = 'mail'; else if (/^https?:$/.test(a.protocol) && a.host !== location.host) kind = /(^|\.)yandex\.|(^|\.)ya\.ru$/.test(a.host) && /maps/.test(a.href) ? 'map' : 'out';
    p = !kind && path(a.href); if (!kind && p === null) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!kind) { D.core().then(function (m) { m.file(p); }); return; }                          // файл, который отдаёт сервер: встреча для календаря
    var t = SAY[kind][en ? 1 : 0]; D.say(t[0], t[1] + (kind === 'out' ? a.host.replace(/^www\./, '') + '.' : ''));
  }, true);
})();
