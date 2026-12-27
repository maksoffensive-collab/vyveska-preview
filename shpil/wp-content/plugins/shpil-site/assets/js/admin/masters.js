// Мастера: карточка, услуги, график, вход в «Мои записи».
import { html, useState, useEffect, useRef, E, cx, api, say, ask, tryDo, useStore, store, put, refresh, useForm, go, Btn, Icon, Page, Card, Empty, Switch, Tag, Note, Field, Choice, Check, Wrap, Fold, Save, Photo, Preview, Tabs, useSort } from './lib.js';
import { quick, swap, drop, saveOrder } from './catalog.js';
import { ServicePick } from './visit.js';
import { Schedule } from './schedule.js';

/** Кому: Тимур → Тимуру, Савва → Савве, Андрей → Андрею, Илья → Илье. */
export const dative = (n) => { const w = n.trim(), a = w.slice(0, -1), z = w.slice(-1); return !w ? '' : /[аяы]/.test(z) ? a + (/и$/.test(a) ? 'и' : 'е') : /[йь]/.test(z) ? a + 'ю' : /[бвгджзклмнпрстфхцчшщ]/i.test(z) ? w + 'у' : w; };

/* ---------- список ---------- */
function Row({ m, i, sort }) {
  const on = m.status === 'publish', a = m.access;
  return html`<li class=${cx('a-mast', !on && 'is-hidden')} data-row ...${sort.row(i)}>
    <a class="a-mast__p" href=${'#/masters/' + m.id} tabindex="-1" aria-hidden="true">${m.thumb ? html`<img src=${m.thumb} alt="" />` : html`<${Icon} name="user" size=${34} />`}</a>
    <div class="a-mast__t"><h2><a href=${'#/masters/' + m.id}>${m.title}</a></h2><p>${m.level_title}${m.since ? `, в профессии с ${m.since} года` : ''}</p>
      <ul><li><${Icon} name="clock" size=${18} />${m.schedule_text || html`<b class="a-warn">Графика нет: записаться нельзя</b>`}</li><li><${Icon} name="key" size=${18} />${!a ? 'Входа в «Мои записи» пока нет' : a.me ? 'Это вы' : a.seen ? `Последний вход: ${a.seen}` : 'Приглашение отправлено, входа ещё не было'}</li></ul>
      <div class="a-mast__a"><${Btn} small icon="pen" href=${'#/masters/' + m.id}>О мастере<//><${Btn} small icon="clock" href=${`#/masters/${m.id}/schedule`}>График<//><${Btn} small icon="key" href=${`#/masters/${m.id}/access`}>${a ? 'Вход' : 'Дать вход'}<//></div></div>
    <div class="a-mast__s"><${Switch} on=${on} text=${on ? 'На сайте' : 'Скрыт'} label=${`${m.title} на сайте`} onChange=${(x) => quick('masters', m.id, { status: x ? 'publish' : 'draft' }, x ? `${m.title} снова на сайте.` : `${m.title}: убрали с сайта, записаться нельзя. Уже сделанные записи остались.`, { status: m.status })} />${sort.handle(i, m.title)}</div></li>`;
}
function List() {
  const st = useStore(), sort = useSort(st.masters, (x) => saveOrder('masters', x));
  return html`<${Page} title="Мастера" lead="Карточка на сайте, график и вход в «Мои записи» у каждого мастера." actions=${html`<${Btn} kind="main" icon="plus" href="#/masters/new">Добавить мастера<//>`}>
    ${st.masters.length ? html`<ul class="a-masts">${st.masters.map((m, i) => html`<${Row} key=${m.id} m=${m} i=${i} sort=${sort} />`)}</ul>` : html`<${Empty} icon="chair" title="Мастеров пока нет"><p>Добавьте первого: имя, фото, какие услуги делает. Потом график, и можно записываться.</p><${Btn} kind="main" icon="plus" href="#/masters/new">Добавить мастера<//><//>`}<//>`;
}

/* ---------- о мастере ---------- */
function About({ m }) {
  const st = useStore(), lv = st.levels;
  const f = useForm(m ? { title: m.title, title_en: m.title_en, name_dat: m.name_dat || dative(m.title), level: m.level, services: m.services, bio_ru: m.bio_ru, bio_en: m.bio_en, since: m.since || '', online: m.online, status: m.status, photo: m.thumbnail ? { id: m.thumbnail, thumb: m.thumb } : null }
    : { title: '', title_en: '', name_dat: '', level: Object.keys(lv)[0], services: [], bio_ru: '', bio_en: '', since: '', online: true, status: 'publish', photo: null });
  const v = f.v, own = useRef(!!m && !!m.name_dat && m.name_dat !== dative(m.title));
  const fits = (id) => { const s = st.services.find((x) => x.id === id); return s && typeof s.prices[v.level] === 'number'; };
  const level = (_, k) => { f.set('level', k); f.set('services', (x) => x.filter((id) => { const s = st.services.find((y) => y.id === id); return s && typeof s.prices[k] === 'number'; })); };
  const all = st.services.filter((s) => s.status === 'publish' && fits(s.id)).map((s) => s.id);
  const save = async () => {
    const r = await f.send(({ photo, ...x }) => api(m ? 'PUT' : 'POST', '/admin/masters' + (m ? '/' + m.id : ''), { ...x, since: x.since || 0, thumbnail: photo ? photo.id : 0 }));
    if (!r) return;
    m ? swap('masters', r.item) : put({ masters: [...store.masters, r.item] });
    if (m) { say(v.status === 'publish' ? 'Сохранили. На сайте уже так.' : 'Сохранили. На сайте мастер скрыт.', v.status === 'publish' ? { link: [r.item.url, 'Посмотреть'] } : {}); go('#/masters'); } else { say(`${r.item.title}: карточка готова. Теперь график.`); go(`#/masters/${r.item.id}/schedule`); }
  };
  const ctx = { id: 0, name: v.title || 'Имя', level: lv[v.level].ru, since: v.since || '', online: v.online, book_to: 'Записаться к ' + (v.name_dat || dative(v.title) || 'мастеру'), url: '#', img: v.photo ? { src: v.photo.url || v.photo.thumb, w: 768, h: 960, alt: '' } : null };
  return html`<div class="a-split"><div>
    <${Card}><div class="a-pair"><${Photo} value=${v.photo} onChange=${(x) => f.set('photo', x)} label="Портрет" tall hint="По пояс, на тёмном фоне, как у остальных." /><div>
        <div class="a-g2"><${Field} f=${f} k="title" label="Имя" req maxlength="60" onInput=${(x) => { if (!own.current) f.set('name_dat', dative(x)); }} /><${Field} f=${f} k="name_dat" label="Записаться к кому" maxlength="60" hint="Слово на кнопке." onInput=${(x) => { own.current = !!x; }} /></div>
        <${Choice} f=${{ ...f, set: level }} k="level" label="Уровень" hint="От уровня зависят цены." options=${Object.keys(lv).map((k) => ({ id: k, title: lv[k].ru }))} />
        <${Field} f=${f} k="since" num label="С какого года в профессии" placeholder="2015" hint="Не обязательно." /></div></div>
      <${Field} f=${f} k="bio_ru" area label="О мастере" maxlength="1500" hint="Чему учился, что любит стричь. Только то, что правда." /><//>
    <${Card} title="Какие услуги делает" act=${v.services.length < all.length ? html`<button type="button" class="a-link" onClick=${() => f.set('services', all)}>Отметить все</button>` : html`<button type="button" class="a-link" onClick=${() => f.set('services', [])}>Снять все</button>`}>${f.bad.services ? html`<p class="a-f__e is-bad">${f.bad.services}</p>` : null}${st.services.length ? html`<${ServicePick} value=${v.services} level=${v.level} onChange=${(x) => f.set('services', x)} />` : html`<p class="a-sub">Сначала добавьте <a href="#/services/new">услуги</a>.</p>`}<//>
    <${Card} title="На сайте"><${Check} f=${{ ...f, get: () => v.status === 'publish', set: (_, x) => f.set('status', x ? 'publish' : 'draft') }} k="status">Показывать на сайте<//><${Check} f=${f} k="online" hint="Без галочки карточка останется, но без кнопки записи. Вы сами сможете записывать к нему в журнале.">Принимает записи через сайт<//>
      <${Fold} title="На английском" hint=${v.title_en ? '' : 'пусто: на английской странице имя будет по-русски'}><${Field} f=${f} k="title_en" label="Имя латиницей" maxlength="60" /><${Field} f=${f} k="bio_en" area rows="2" label="О мастере, по-английски" maxlength="1500" /><//><//>
    <${Save} f=${f} onSave=${save} text=${!m ? 'Сохранить и перейти к графику' : v.status === 'publish' ? 'Сохранить и показать на сайте' : 'Сохранить скрытым'} extra=${m && html`<button type="button" class="a-link a-link--bad" onClick=${() => drop('masters', m, { f, title: `Удалить мастера ${m.title}?`, text: 'Карточка исчезнет с сайта. Прошлые записи останутся в журнале. Если мастер просто в отпуске, отметьте отпуск в графике.', done: `Карточку «${m.title}» удалили.`, to: '#/masters' })}>Удалить мастера</button>`} /></div>
    <aside><${Preview} tpl=${'<div class="sh-wrap">{{> master}}</div>'} ctx=${ctx} width=${340} note="Карточка на странице «Мастера». Меняется, пока вы пишете." /></aside></div>`;
}

/* ---------- вход ---------- */
export function CopyLink({ link }) {
  const el = useRef(null), [ok, setOk] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(link); } catch { el.current.select(); document.execCommand('copy'); } setOk(true); setTimeout(() => setOk(false), 2500); };
  return html`<div class="a-copy"><input ref=${el} readonly value=${link} aria-label="Ссылка" onFocus=${(e) => e.target.select()} /><${Btn} icon=${ok ? 'check' : 'copy'} onClick=${copy}>${ok ? 'Скопировали' : 'Скопировать'}<//></div>`;
}
function Access({ m }) {
  const st = useStore(), a = m.access;
  const [link, setLink] = useState(''), [other, setOther] = useState(false);
  const f = useForm({ email: '' });
  const open = async (body) => { const r = await f.send(() => api('POST', `/admin/masters/${m.id}/access`, body)); if (!r) return; swap('masters', r.item); if (body.me) { location.hash = '#/me'; location.reload(); return; } setLink(r.link); setOther(false); f.reset({ email: '' }); say('Приглашение отправили на почту.'); };
  const close = async () => {
    if (!(await ask({ title: a.me ? 'Это больше не вы?' : `Закрыть вход: ${m.title}?`, text: a.me ? 'Раздел «Мои записи» исчезнет из вашего меню. Записи останутся в журнале.' : 'Мастер сразу выйдет на всех своих устройствах и больше не увидит записи.', yes: a.me ? 'Убрать' : 'Закрыть вход', danger: true }))) return;
    const r = await tryDo(() => api('DELETE', `/admin/masters/${m.id}/access`)); if (!r) return;
    swap('masters', r.item); if (a.me) { location.reload(); return; } setLink(''); say('Вход закрыли.');
  };
  const form = html`<form onSubmit=${(e) => { e.preventDefault(); open({ email: f.v.email }); }}><${Field} f=${f} k="email" type="email" label="Почта мастера" hint="Придёт письмо с кнопкой «Придумать пароль»." /><div class="a-row a-row--in"><${Btn} kind="main" type="submit" icon="send" busy=${f.busy}>Пригласить<//>${!a && !st.user.master_id && html`<${Btn} icon="user" onClick=${() => open({ me: true })}>Это я<//>`}${other && html`<${Btn} onClick=${() => setOther(false)}>Не надо<//>`}</div></form>`;
  return html`<div class="a-narrow"><${Card} title=${a ? (a.me ? 'Это вы' : 'Вход открыт') : 'Дать мастеру вход'}>
      ${link && html`<${Note} kind="ok" icon="check"><p>Письмо отправили на ${a ? a.email : 'почту'}. Можно и самому переслать ссылку, например в MAX или Telegram. Она работает сутки.</p><${CopyLink} link=${link} /><//>`}
      ${a ? html`${a.me ? html`<p>В меню слева есть раздел «Мои записи»: там только ваши клиенты.</p>` : html`<dl class="a-dl"><div><dt>Почта</dt><dd>${a.email}</dd></div><div><dt>Последний вход</dt><dd>${a.seen || 'ещё не было'}</dd></div></dl>`}
          ${other ? form : html`<div class="a-row">${!a.me && html`<${Btn} icon="send" busy=${f.busy} onClick=${() => open({ email: a.email })}>Прислать ссылку ещё раз<//><${Btn} onClick=${() => setOther(true)}>Сменить почту<//>`}<${Btn} kind="bad" onClick=${close}>${a.me ? 'Это не я' : 'Закрыть вход'}<//></div>`}`
        : html`<p>${m.title} увидит на телефоне свои записи, сможет отметить, кто пришёл, перенести или отменить визит и попросить выходной.</p><p class="a-sub a-gap">Цены, выручку, чужих клиентов и настройки сайта мастер не видит.</p>${form}`}<//></div>`;
}

export function Masters({ seg }) {
  const st = useStore();
  useEffect(() => { refresh('masters', 'services'); }, []);
  if (!seg[0]) return html`<${List} />`;
  const up = ['#/masters', 'Мастера'];
  if (seg[0] === 'new') return html`<${Page} up=${up} title="Новый мастер"><${About} key="new" /><//>`;
  const m = st.masters.find((x) => x.id === Number(seg[0])), tab = ['schedule', 'access'].includes(seg[1]) ? seg[1] : '';
  if (!m) return html`<${Page} up=${up} title="Мастер не найден"><${Empty} icon="chair" title="Такого мастера нет"><p>Возможно, карточку уже удалили.</p><//><//>`;
  return html`<${Page} up=${up} title=${m.title}><div class="a-gap"><${Tabs} label="Мастер" value=${tab} items=${[{ id: '', title: 'О мастере' }, { id: 'schedule', title: 'График' }, { id: 'access', title: 'Вход' }]} onPick=${(x) => go(`#/masters/${m.id}${x ? '/' + x : ''}`)} /></div>
    ${tab === 'schedule' ? html`<${Schedule} key=${m.id} id=${m.id} onSaved=${() => refresh('masters')} />` : tab === 'access' ? html`<${Access} key=${m.id} m=${m} />` : html`<${About} key=${m.id} m=${m} />`}<//>`;
}
