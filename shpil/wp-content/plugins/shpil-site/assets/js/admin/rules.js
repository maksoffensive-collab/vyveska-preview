// Контакты и часы, правила записи. Правила написаны предложениями с готовыми вариантами: читаешь вслух и понимаешь, что поменял.
import { html, useState, useEffect, E, cx, count, api, say, tryDo, useStore, store, put, refresh, useForm, go, Btn, Icon, Page, Card, Tabs, Modal, Note, Field, Choice, Check, Wrap, Fold, Save } from './lib.js';
import { Schedule } from './schedule.js';

const rub = E.fmtRub;
/** Сохранить часть настроек. Вернёт true, если получилось; покажет места, где старое правило написано словами. */
function useSettings(pick) {
  const st = useStore(), f = useForm(pick(st.settings)), [seen, setSeen] = useState(null);
  const save = async (body, text, link) => {
    const r = await f.send(() => api('PUT', '/admin/settings', body(f.v)));
    if (!r) return false;
    put({ settings: r.settings, levels: r.settings.levels }); f.reset(pick(r.settings));
    say(text, link ? { link } : {});
    if (r.mentions.length) setSeen(r.mentions);
    return true;
  };
  const box = seen && html`<${Modal} title="Поправьте и в текстах" onClose=${() => setSeen(null)} foot=${html`<${Btn} kind="main" onClick=${() => setSeen(null)}>Понятно<//>`}><p>Правило уже новое. Но в этих местах старое написано словами, сам сайт их не меняет:</p><ul class="a-ment">${seen.map((m) => html`<li><a href=${m.link} onClick=${() => setSeen(null)}>${m.place}</a><span>${m.lang === 'en' ? 'по-английски: ' : ''}«${m.was}» → «${m.now}»</span></li>`)}</ul><//>`;
  return { f, save, box, st };
}

/* ---------- контакты ---------- */
function Main() {
  const { f, save, st } = useSettings((s) => { const c = s.contacts; return { contacts: { phone: c.phone_text, email: c.email, address: { ...c.address }, address_short: { ...c.address_short }, metro: { ...c.metro }, vk: c.vk, telegram: c.telegram, geo: c.geo.join(', ') } }; });
  const F = ({ k, ...a }) => Field({ f, k: 'contacts.' + k, ...a });
  const done = () => save((v) => ({ contacts: { ...v.contacts, geo: v.contacts.geo.split(/[,;\s]+/).filter(Boolean).map(Number) } }), 'Контакты сохранили. На сайте уже новые.', [st.pages.contacts.ru, 'Посмотреть']);
  return html`<div class="a-narrow"><${Card} title="Связаться"><div class="a-g2">${F({ k: 'phone', phone: true, label: 'Телефон', req: true, hint: 'Стоит в шапке, подвале и письмах.' })}${F({ k: 'email', type: 'email', label: 'Почта на сайте', req: true })}</div>
      <div class="a-g2">${F({ k: 'vk', label: 'ВКонтакте', placeholder: 'vk.com/shpil', hint: 'Можно вставить ссылку целиком.' })}${F({ k: 'telegram', label: 'Telegram', placeholder: '@shpil' })}</div><//>
    <${Card} title="Адрес">${F({ k: 'address.ru', label: 'Полностью', req: true, maxlength: 160 })}<div class="a-g2">${F({ k: 'address_short.ru', label: 'Коротко', req: true, hint: 'Для телефона и писем.', maxlength: 80 })}${F({ k: 'metro.ru', label: 'Метро', maxlength: 80 })}</div>
      <${Fold} title="Точка для кнопки «Построить маршрут»">${F({ k: 'geo', label: 'Два числа через запятую', hint: 'Откройте Яндекс Карты, нажмите на свой вход правой кнопкой и выберите «Что здесь?»: числа появятся в карточке.' })}<p class="a-sub a-gap">Сама карта на странице «Контакты» нарисована для Шведского переулка. Если переезжаете, напишите в студию: нарисуем новую.</p><//>
      <${Fold} title="На английском">${F({ k: 'address.en', label: 'Адрес', maxlength: 160 })}<div class="a-g2">${F({ k: 'address_short.en', label: 'Коротко', maxlength: 80 })}${F({ k: 'metro.en', label: 'Метро', maxlength: 80 })}</div><//><//>
    <${Save} f=${f} onSave=${done} /></div>`;
}
function Legal() {
  const { f, save, st } = useSettings((s) => ({ contacts: { legal: s.contacts.legal } }));
  const docs = ['legal', 'policy', 'consent', 'offer'].filter((k) => st.pages[k]);
  return html`<div class="a-narrow"><${Card} title="Кто вы по документам"><${Field} f=${f} k="contacts.legal" area rows="2" label="ИП или ООО, ИНН и ОГРН" req maxlength="300" hint="Эта строка стоит внизу каждой страницы и в документах. Без неё нельзя принимать заявки и продавать." placeholder="ИП Фамилия Имя Отчество, ИНН …, ОГРНИП …" /><${Save} f=${f} onSave=${() => save((v) => v, 'Реквизиты сохранили. Они уже внизу каждой страницы.', [st.pages.legal.ru, 'Посмотреть'])} /><//>
    <${Card} title="Документы на сайте" sub="Мы составили их под ваши правила. Менять стоит только вместе с юристом или студией."><ul class="a-lines a-docs">${docs.map((k) => html`<li><span>${st.pages[k].title}</span><span><a href=${st.pages[k].ru} target="_blank" rel="noopener">Открыть</a><a href=${'#/docs/' + k}>Изменить</a></span></li>`)}</ul><//></div>`;
}
export function Contacts({ seg }) {
  const tab = ['hours', 'legal'].includes(seg[0]) ? seg[0] : '';
  return html`<${Page} title="Контакты и часы"><div class="a-gap"><${Tabs} label="Контакты и часы" value=${tab} items=${[{ id: '', title: 'Контакты' }, { id: 'hours', title: 'Часы и праздники' }, { id: 'legal', title: 'Реквизиты' }]} onPick=${(x) => go('#/contacts' + (x ? '/' + x : ''))} /></div>
    ${tab === 'hours' ? html`<${Schedule} id=${0} />` : tab === 'legal' ? html`<${Legal} />` : html`<${Main} />`}<//>`;
}

/* ---------- правила ---------- */
/** Предложение с выбором внутри: «Ждём опоздавшего [15 минут]». Значение, которого нет в списке, показываем как есть. */
function Say({ f, k, a, b, opts, unit }) {
  const v = f.get(k), list = opts.some(([x]) => x === v) ? opts : [...opts, [v, unit ? unit(v) : String(v)]].sort((x, y) => x[0] - y[0]), bad = f.bad[k];
  return html`<div class=${cx('a-say', bad && 'is-bad')}><label><span>${a}</span><select value=${String(v)} onChange=${(e) => f.set(k, list.find((x) => String(x[0]) === e.target.value)[0])}>${list.map(([x, t]) => html`<option value=${String(x)} selected=${x === v}>${t}</option>`)}</select>${b && html`<span>${b}</span>`}</label>${bad && html`<em class="a-f__e">${bad}</em>`}</div>`;
}
const mins = (n) => count(n, 'минута', 'минуты', 'минут'), hours = (n) => count(n, 'час', 'часа', 'часов'), days = (n) => count(n, 'день', 'дня', 'дней');
const ago = (n) => (n >= 60 && n % 60 === 0 ? hours(n / 60) : mins(n));
const nums = (list, t) => list.map((n) => [n, t(n)]);

function Drinks({ f }) {
  const v = f.v.drinks;
  return html`<${Card} title="Напитки к приходу" sub="Клиент выбирает при записи, мастер видит в карточке визита.">${v.length > 0 && html`<ul class="a-rows">${v.map((d, i) => html`<li key=${i}><${Field} f=${f} k=${`drinks.${i}.ru`} aria-label="Напиток" placeholder="Напиток" maxlength="40" /><${Field} f=${f} k=${`drinks.${i}.en`} aria-label="По-английски" placeholder="По-английски" maxlength="40" /><${Btn} kind="bare" icon="trash" aria-label=${`Убрать «${d.ru || 'напиток'}»`} onClick=${() => f.set('drinks', v.filter((_, j) => j !== i))} /></li>`)}</ul>`}
    ${v.length < 20 && html`<button type="button" class="a-link" onClick=${() => f.set('drinks', [...v, { id: '', ru: '', en: '' }])}>Добавить напиток</button>`}<//>`;
}
function Nominals({ f }) {
  const v = f.v.certs.nominals;
  return html`<${Wrap} f=${f} k="certs.nominals" group label="Готовые суммы на сайте" hint="От одной до шести. Любую другую клиент впишет сам."><div class="a-noms">${v.map((n, i) => html`<span><input inputmode="numeric" aria-label="Сумма" value=${n || ''} onInput=${(e) => { const x = e.target.value.replace(/\D/g, '').slice(0, 7); e.target.value = x; f.set('certs.nominals', (l) => l.map((y, j) => (j === i ? Number(x) : y))); }} /><i>₽</i>${v.length > 1 && html`<button type="button" aria-label=${`Убрать ${rub(n)}`} onClick=${() => f.set('certs.nominals', v.filter((_, j) => j !== i))}><${Icon} name="x" size=${16} /></button>`}</span>`)}${v.length < 6 && html`<button type="button" class="a-link" onClick=${() => f.set('certs.nominals', [...v, 0])}>Ещё сумма</button>`}</div><//>`;
}

export function Rules() {
  const { f, save, box, st } = useSettings((s) => ({ booking: { ...s.booking }, shop: { ...s.shop }, certs: { ...s.certs, nominals: [...s.certs.nominals] }, privacy: { ...s.privacy }, levels: JSON.parse(JSON.stringify(s.levels)), drinks: s.drinks.map((d) => ({ ...d })), payments: { online: s.payments.online, robokassa: { ...s.payments.robokassa } } }));
  const v = f.v, b = v.booking, pay = v.payments.online;
  const done = async () => { if (await save((x) => x, 'Правила сохранили. Сайт уже записывает по ним.')) await refresh('settings', 'masters'); };
  return html`<${Page} title="Правила записи" lead="Выберите вариант в каждом предложении. Сайт, письма и напоминания подстроятся сами."><div class="a-narrow a-narrow--l">
    <${Card} title="Запись">
      <${Say} f=${f} k="booking.step" a="Время для записи показываем каждые" opts=${nums([10, 15, 20, 30], mins)} unit=${mins} />
      <${Say} f=${f} k="booking.buffer" a="После каждого визита оставляем мастеру" opts=${[[0, 'ничего: сразу следующий'], ...nums([5, 10, 15, 20, 30], mins)]} unit=${mins} />
      <${Say} f=${f} k="booking.lead_min" a="Записаться через сайт можно" opts=${[[0, 'в любой момент до начала'], ...[30, 60, 120, 180, 360, 720, 1440].map((n) => [n, `не позже чем за ${n === 60 ? 'час' : n === 1440 ? 'сутки' : ago(n)}`])]} unit=${(n) => 'не позже чем за ' + ago(n)} />
      <${Say} f=${f} k="booking.horizon_days" a="Запись открыта на" b="вперёд" opts=${nums([7, 14, 21, 30, 45, 60, 90], days)} unit=${days} />
      <${Say} f=${f} k="booking.max_services" a="За один визит можно выбрать до" opts=${[[1, '1 услуги'], ...[2, 3, 4, 5].map((n) => [n, n + ' услуг'])]} /><//>
    <${Card} title="Отмена, опоздания, неявки">
      <${Say} f=${f} k="booking.cancel_window_min" a="Отменить или перенести сам клиент может" opts=${[[0, 'до самого начала'], ...[60, 120, 180, 360, 720, 1440].map((n) => [n, `не позже чем за ${n === 60 ? 'час' : n === 1440 ? 'сутки' : ago(n)}`])]} unit=${(n) => 'не позже чем за ' + ago(n)} />
      <${Say} f=${f} k="booking.late_min" a="Опоздавшего ждём" opts=${nums([5, 10, 15, 20, 30], mins)} unit=${mins} />
      <${Say} f=${f} k="booking.no_show_limit" a="Ненадёжным считаем того, кто не пришёл" opts=${nums([1, 2, 3, 4], (n) => count(n, 'раз', 'раза', 'раз'))} unit=${(n) => count(n, 'раз', 'раза', 'раз')} /><//>
    <${Card} title=${pay ? 'Предоплата' : 'Подтверждение по телефону'} sub=${pay ? 'Клиент платит часть цены на сайте, и только тогда запись встаёт в журнал.' : 'Оплата на сайте не подключена, поэтому вместо предоплаты запись ждёт вашего звонка: она появится на главной.'}>
      <${Choice} f=${f} k="booking.prepay_mode" label=${pay ? 'Кто платит заранее' : 'Кому звоним перед визитом'} options=${[{ id: 'off', title: 'Никто' }, { id: 'unreliable', title: 'Только ненадёжные' }, { id: 'all', title: 'Все' }].map((o) => (pay || o.id !== 'off' ? (pay ? o : { ...o, title: { unreliable: 'Только ненадёжным', all: 'Всем' }[o.id] }) : { ...o, title: 'Никому' }))} />
      ${pay && b.prepay_mode !== 'off' && html`<div class="a-worth a-f"><span class="a-f__l">Сколько</span><div><${Field} f=${f} k="booking.prepay_value" num aria-label="Размер предоплаты" /><${Choice} f=${f} k="booking.prepay_kind" options=${[{ id: 'fixed', title: '₽' }, { id: 'percent', title: '% от цены' }]} /></div></div>
        <${Say} f=${f} k="booking.hold_min" a="Пока клиент платит, держим время" opts=${nums([10, 15, 20, 30, 60], mins)} unit=${mins} />`}<//>
    <${Card} title="Магазин"><${Say} f=${f} k="shop.ready_hours" a="Заказ собираем за" opts=${nums([1, 2, 3, 6, 12, 24, 48], (n) => (n === 24 ? 'сутки' : n === 48 ? 'двое суток' : hours(n)))} unit=${hours} /><${Say} f=${f} k="shop.keep_days" a="Собранный заказ храним" opts=${nums([3, 5, 7, 10, 14, 30], days)} unit=${days} /><//>
    <${Card} title="Сертификаты"><${Nominals} f=${f} /><div class="a-g3"><${Field} f=${f} k="certs.min" num suffix="₽" label="Не меньше" /><${Field} f=${f} k="certs.max" num suffix="₽" label="Не больше" /><${Field} f=${f} k="certs.valid_months" num suffix="мес." label="Действует" /></div><//>
    <${Drinks} f=${f} />
    <${Card} title="Как называются уровни мастеров" sub="От уровня зависит цена услуги."><ul class="a-rows a-rows--two">${Object.keys(v.levels).map((k) => html`<li key=${k}><${Field} f=${f} k=${`levels.${k}.ru`} aria-label="Название уровня" maxlength="40" /><${Field} f=${f} k=${`levels.${k}.en`} aria-label="По-английски" placeholder="По-английски" maxlength="40" /></li>`)}</ul><//>
    <${Card} title="Данные клиентов"><${Say} f=${f} k="privacy.anonymize_years" a="Имя и телефон стираем, если клиент не приходил" opts=${nums([1, 2, 3, 5, 10], (n) => count(n, 'год', 'года', 'лет'))} /><p class="a-sub">Этого требует закон: данные нельзя хранить дольше, чем они нужны. Цифры визитов останутся.</p><//>
    <${Fold} title="Оплата на сайте через Робокассу" hint=${pay ? 'включена' : 'не подключена'} open=${!!f.bad['payments.online']}><p class="a-gap">Нужен договор: зарегистрируйте ИП или ООО на robokassa.com, создайте магазин и скопируйте оттуда логин и два пароля. Поможем подключить.</p>
      <div class="a-g3"><${Field} f=${f} k="payments.robokassa.login" label="Логин магазина" /><${Field} f=${f} k="payments.robokassa.pass1" type="password" autocomplete="new-password" label="Пароль № 1" placeholder=${v.payments.robokassa.pass1_set ? 'сохранён' : ''} /><${Field} f=${f} k="payments.robokassa.pass2" type="password" autocomplete="new-password" label="Пароль № 2" placeholder=${v.payments.robokassa.pass2_set ? 'сохранён' : ''} /></div>
      <${Check} f=${f} k="payments.robokassa.test" hint="Деньги не списываются. Снимите галочку, когда всё проверите.">Пробный режим<//><${Check} f=${f} k="payments.online">Принимать оплату на сайте<//><//>
    <${Save} f=${f} onSave=${done} text="Сохранить правила" /></div>${box}<//>`;
}
