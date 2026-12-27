// Страница «оплаты»: настоящих денег в витрине нет, показываем, что будет на сайте, и даём «оплатить понарошку».
import { pay } from './state.js';
import { tell } from './vitrina.js';

const D = window.SHPIL_DEMO, q = new URLSearchParams(location.search), b = document.querySelector('[data-dm-pay]'), back = document.querySelector('[data-dm-back]');
if (document.referrer.startsWith(D.root)) back.href = document.referrer;
b.addEventListener('click', async () => {
  b.disabled = true; b.textContent = 'Оплачиваем…';
  const r = await pay(q.get('target') === 'booking' ? 'booking' : 'cert', Number(q.get('id')) || 0).catch((e) => { console.error('Витрина:', e); return {}; });
  if (r.url) { tell(r.news); location.href = r.url + '&new=1'; } else { b.textContent = 'Платёж не найден'; }
});
