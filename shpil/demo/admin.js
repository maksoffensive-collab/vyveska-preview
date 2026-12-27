// Демо-админка: тот же код, что на сайте (assets/js/admin/app.js), данные даёт витрина. Рамку WordPress сняли со стенда (static-export.mjs).
import { config, people, reset } from './state.js';

const D = window.SHPIL_DEMO, $ = (s) => document.querySelector(s), root = $('#shpil-app');
$('[data-dm-reset]').addEventListener('click', () => {
  const d = document.createElement('dialog'); d.className = 'dm-dlg';
  d.innerHTML = '<h2>Сбросить всё?</h2><p>Ваши записи, цены, тексты и фото в демо сотрутся, и всё станет как в начале.</p><button type="button" value="yes">Сбросить</button><button type="button" class="dm-dlg__no">Оставить</button>';
  d.addEventListener('click', async (e) => { if (e.target.value === 'yes') { e.target.disabled = true; await reset(); location.hash = ''; location.reload(); } else if (e.target === d || e.target.className === 'dm-dlg__no') d.close(); }); d.addEventListener('close', () => d.remove());
  document.body.append(d); d.showModal();
});
try {
  const { owner, masters } = await people(), me = D.admin === 'master' ? masters[0] : owner;
  if (masters[0]) $('[data-dm-master]').textContent = 'мастер ' + masters[0].name;
  if (!me) { root.innerHTML = '<p class="a-boot">Сейчас ни у кого из мастеров нет входа. Дайте его в разделе «Мастера и график» или нажмите «Сбросить всё».</p>'; }
  else {
    D.user = me.id; const name = $('#wp-admin-bar-sh-user > .ab-item'); if (name) name.textContent = me.name;
    const c = await config(me.id); c.urls.logout = c.urls.login = D.root + '/'; window.SHPIL_ADMIN = c;
    await import(D.app);
  }
} catch (e) { console.error('Витрина:', e); root.innerHTML = '<p class="a-boot">Демо не загрузилось. Обновите страницу. Если не поможет, откройте её в другом браузере.</p>'; }
