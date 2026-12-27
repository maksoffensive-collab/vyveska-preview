// Снимок крупно поверх страницы: ссылка [data-zoom] ведёт на большой файл. Стрелки, Esc, смахивание; ходит по тем снимкам, что сейчас видны (фильтр).
import { lang } from './api.js';
const T = (ru, en) => (lang() === 'en' ? en : ru);
const ARROW = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4m6-6-6 6 6 6"/></svg>';
const CROSS = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
let box = null, img, text, list = [], at = 0;

function show(i) {
  at = (i + list.length) % list.length;
  const a = list[at], small = a.querySelector('img'), big = new Image();
  img.src = (small && small.currentSrc) || a.href;                       // сразу маленький снимок, большой подменит его, когда приедет
  img.alt = small ? small.alt : '';
  text.textContent = `${small ? small.alt : ''}${list.length > 1 ? ` · ${at + 1}/${list.length}` : ''}`;
  big.onload = () => { if (list[at] === a) img.src = big.src; };
  big.src = a.href;
  if (list.length > 1) new Image().src = list[(at + 1) % list.length].href;
}
function build() {
  box = document.createElement('dialog');
  box.className = 'sh-zoom';
  box.setAttribute('aria-label', T('Фото', 'Photo'));
  box.innerHTML = `<img alt=""><p aria-live="polite"></p><button class="sh-zoom__x" type="button" aria-label="${T('Закрыть', 'Close')}">${CROSS}</button><button class="sh-zoom__a" type="button" aria-label="${T('Предыдущее фото', 'Previous photo')}">${ARROW}</button><button class="sh-zoom__b" type="button" aria-label="${T('Следующее фото', 'Next photo')}">${ARROW}</button>`;
  img = box.querySelector('img'); text = box.querySelector('p');
  box.querySelector('.sh-zoom__a').onclick = () => show(at - 1);
  box.querySelector('.sh-zoom__b').onclick = () => show(at + 1);
  box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('.sh-zoom__x')) box.close(); });
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  box.addEventListener('close', () => { document.documentElement.classList.remove('sh-lock'); if (list[at]) list[at].focus({ preventScroll: true }); });
  let x = null;
  box.addEventListener('pointerdown', (e) => { x = e.isPrimary && !e.target.closest('button') ? e.clientX : null; });
  box.addEventListener('pointerup', (e) => { if (x !== null && Math.abs(e.clientX - x) > 48) show(at + (e.clientX < x ? 1 : -1)); x = null; });
  document.body.append(box);
}
export function open(a) {
  if (!box) build();
  list = [...document.querySelectorAll('[data-zoom]')].filter((e) => !e.hidden);
  box.classList.toggle('is-one', list.length < 2);
  show(Math.max(0, list.indexOf(a)));
  document.documentElement.classList.add('sh-lock');
  box.showModal();
}
