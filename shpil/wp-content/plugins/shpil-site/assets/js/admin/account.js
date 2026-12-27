// «Мой вход»: имя, почта и пароль того, кто сейчас в админке. Одинаково для владельца и мастера, вместо профиля WordPress.
import { html, useState, api, ask, say, tryDo, count, put, store, useLoad, useForm, CFG, Btn, Icon, Page, Card, Load, Wrap, Field, Save } from './lib.js';

/** Двенадцать знаков без похожих букв: легко переписать с экрана. */
const make = () => { const abc = 'abcdefghjkmnpqrstuvwxyz23456789'; return [...crypto.getRandomValues(new Uint32Array(12))].map((n, i) => (i && i % 4 === 0 ? '-' : '') + abc[n % abc.length]).join(''); };

function Form({ a, onSaved }) {
  const f = useForm({ name: a.name, email: a.email, pass: '' }), [see, setSee] = useState(false);
  const save = async () => {
    const mail = f.v.email.trim(), pass = f.v.pass;
    if (mail && mail !== a.email && !(await ask({ title: 'Входить с новой почтой?', text: `Теперь ваш вход: ${mail}. Туда же придёт ссылка, если забудете пароль, поэтому проверьте, нет ли опечатки.`, yes: 'Всё верно', no: 'Исправить' }))) return;
    const r = await f.send(() => api('PUT', '/me/account', { name: f.v.name, email: mail, ...(pass ? { pass } : {}) }));
    if (!r) return;
    f.reset({ name: r.account.name, email: r.account.email, pass: '' });
    if (r.relogin) { try { sessionStorage.setItem('shpil-say', 'Новый пароль уже работает. На других устройствах войдите с ним заново.'); } catch { /* память закрыта */ } location.reload(); return; }
    const top = document.querySelector('#wp-admin-bar-sh-user > .ab-item'); if (top) top.textContent = r.account.name;
    put({ user: { ...store.user, name: r.account.name } }); onSaved(r); say('Сохранили.');
  };
  return html`<${Card} title="Кто вы"><div class="a-g2"><${Field} f=${f} k="name" label="Имя" req maxlength="60" hint="Видно вверху справа и в истории записей." /><${Field} f=${f} k="email" type="email" autocomplete="username" label="Почта для входа" req maxlength="100" hint="Сюда придёт ссылка, если забудете пароль." /></div><//>
    <${Card} title="Новый пароль" sub="Оставьте поле пустым, если менять не нужно."><${Wrap} f=${f} k="pass" hint="От 10 знаков. Лучше несколько слов подряд, чем имя с годом рождения."><span class="a-pass"><input id="a-pass" name="pass" aria-label="Новый пароль" type=${see ? 'text' : 'password'} autocomplete="new-password" maxlength="200" value=${f.v.pass} aria-invalid=${!!f.bad.pass} onInput=${(e) => f.set('pass', e.target.value)} /><button type="button" aria-label=${see ? 'Спрятать пароль' : 'Показать пароль'} aria-pressed=${see} onClick=${() => setSee(!see)}><${Icon} name="eye" /></button></span><//>
      <button type="button" class="a-link" onClick=${() => { f.set('pass', make()); setSee(true); }}>Придумать надёжный</button>${f.v.pass && see && html`<p class="a-sub a-gap">Запишите пароль или сохраните в браузере, а потом нажмите «Сохранить».</p>`}<//>
    <${Save} f=${f} onSave=${save} text="Сохранить" />`;
}

export function Account() {
  const d = useLoad('/me/account'), [busy, setBusy] = useState(false), a = d.data && d.data.account;
  const others = async () => { setBusy(true); const r = await tryDo(() => api('DELETE', '/me/account/others')); setBusy(false); if (r) { d.set(r); say('Вышли везде, кроме этого устройства.'); } };
  return html`<${Page} title="Мой вход" lead="Имя, почта и пароль, с которыми вы заходите сюда." actions=${html`<${Btn} href=${CFG.urls.logout} icon="exit">Выйти<//>`}>${!a ? html`<${Load} err=${d.err} load=${d.load} />` : html`<div class="a-narrow"><${Form} a=${a} onSaved=${d.set} />
      <${Card} title="Где ещё открыта админка">${a.others ? html`<p>Вы вошли ещё на ${count(a.others, 'устройстве', 'устройствах', 'устройствах')}. Потеряли телефон или заходили с чужого компьютера: закройте вход там.</p><div class="a-row a-row--p"><${Btn} busy=${busy} onClick=${others}>Выйти на других устройствах<//></div>` : html`<p>Только здесь, на этом устройстве.</p>`}<//></div>`}<//>`;
}
