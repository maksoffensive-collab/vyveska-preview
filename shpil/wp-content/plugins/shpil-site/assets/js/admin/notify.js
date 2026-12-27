// Уведомления: куда приходят новые записи. Каждый канал — шаги по порядку и кнопка «Проверить»; ниже журнал, где видно, что не дошло.
import { html, useState, cx, api, say, tryDo, useLoad, useStore, put, refresh, useForm, go, Btn, Icon, Page, Card, Load, Empty, Tag, Note, Tabs, Modal, Field, Check, Switch } from './lib.js';

const ST = { sent: 'ok', queued: 'wait', failed: 'bad', skipped: '' };
const put1 = (s) => put({ settings: s });
const Step = ({ n, ok, children }) => html`<li><span class=${cx('a-step-n', ok && 'is-ok')}>${ok ? html`<${Icon} name="check" size=${16} />` : n}</span><div>${children}</div></li>`;
/** Проверка канала: ждём ответ службы и говорим словами, что вышло. */
function Try({ channel, disabled, children }) {
  const [busy, setBusy] = useState(false), [res, setRes] = useState(null);
  const run = async () => { setBusy(true); setRes(null); try { const r = await api('POST', '/admin/notify/test', { channel }); setRes([true, r.message]); } catch (e) { setRes([false, e.message]); } setBusy(false); refresh('counts'); };
  return html`<${Btn} icon="send" busy=${busy} disabled=${disabled} onClick=${run}>${busy ? 'Отправляем…' : children}<//>${res && html`<${Note} kind=${res[0] ? 'ok' : 'bad'} icon=${res[0] ? 'check' : 'warn'}>${res[1]}<//>`}`;
}

function Mail() {
  const st = useStore(), n = st.settings.notify, f = useForm({ notify: { owner_email: n.owner_email, masters: n.masters } });
  const save = async () => { const r = await f.send((v) => api('PUT', '/admin/settings', v)); if (r) { put1(r.settings); say('Сохранили.'); } };
  return html`<${Card} title="Почта" act=${html`<${Tag} kind="ok">Работает<//>`} sub="Новые записи, отмены, заказы, сертификаты и вопросы с сайта."><${Field} f=${f} k="notify.owner_email" type="email" label="Куда присылать вам" req />
    <${Check} f=${f} k="notify.masters" hint="Новая запись, перенос, отмена и утренний список на день. Только тем, кому вы дали вход.">Писать и мастерам<//>
    <div class="a-row a-row--in">${f.dirty && html`<${Btn} kind="main" busy=${f.busy} onClick=${save}>Сохранить<//>`}<${Try} channel="email" disabled=${f.dirty}>Отправить проверку<//></div><//>`;
}
/** Telegram и MAX устроены одинаково: токен бота, чат, выключатель. Чат в Telegram сайт находит сам. */
function Bot({ ch, name, who, how }) {
  const st = useStore(), n = st.settings.notify[ch], f = useForm({ token: '', chat_id: n.chat_id });
  const [chats, setChats] = useState(null), [busy, setBusy] = useState(false);
  const err = (k) => f.bad[`notify.${ch}.${k}`], g = { ...f, bad: { token: err('token'), chat_id: err('chat_id') || err('enabled') } };
  const send = async (x, text) => { const r = await f.send(() => api('PUT', '/admin/settings', { notify: { [ch]: x } })); if (r) { put1(r.settings); f.reset({ token: '', chat_id: r.settings.notify[ch].chat_id }); if (text) say(text); } return !!r; };
  const find = async () => { setBusy(true); const r = await f.send((v) => api('POST', '/admin/notify/chats', { token: v.token })); setBusy(false); if (!r) return; setChats(r); if (r.chats.length === 1) pick(r.chats[0].id); };
  const pick = (id) => send({ ...(f.v.token ? { token: f.v.token } : {}), chat_id: id, enabled: true }, `${name} подключён. Нажмите «Проверить».`);
  return html`<${Card} title=${name} sub=${who} act=${n.token_set && n.chat_id ? html`<${Switch} on=${n.enabled} text=${n.enabled ? 'Включён' : 'Выключен'} label=${name} onChange=${(x) => send({ enabled: x }, x ? `${name} включили.` : `${name} выключили.`)} />` : html`<${Tag}>Не подключён<//>`}>
    <ol class="a-steps"><${Step} n="1" ok=${n.token_set}>${how}<${Field} f=${g} k="token" type="password" autocomplete="off" label="Токен бота" placeholder=${n.token_set ? 'сохранён, менять не нужно' : ''} />${ch === 'max' && f.v.token && html`<${Btn} small onClick=${() => send({ token: f.v.token }, 'Токен сохранили.')}>Сохранить токен<//>`}<//>
      ${ch === 'telegram' ? html`<${Step} n="2" ok=${!!n.chat_id}><p>Откройте своего бота, нажмите «Старт» и напишите ему любое слово. Можно добавить его в общий чат с администратором.</p><div class="a-row a-row--in"><${Btn} icon="search" busy=${busy} disabled=${!f.v.token && !n.token_set} onClick=${find}>Найти чат<//></div>
          ${chats && (chats.chats.length ? html`<div class="a-chips a-gap">${chats.chats.map((c) => html`<label class=${cx('a-chip', c.id === n.chat_id && 'is-on')}><input type="radio" name="chat" checked=${c.id === n.chat_id} onChange=${() => pick(c.id)} />${c.title || 'Без названия'}<small>${c.type}</small></label>`)}</div>` : html`<${Note} kind="wait" icon="info">${chats.hint}<//>`)}<//>`
        : html`<${Step} n="2" ok=${!!n.chat_id}><${Field} f=${g} k="chat_id" label="Номер чата" hint="Его показывает бот, когда вы ему напишете." />${f.v.chat_id !== n.chat_id && html`<${Btn} small onClick=${() => pick(f.v.chat_id)}>Сохранить и включить<//>`}<//>`}
      <${Step} n="3"><${Try} channel=${ch} disabled=${!n.token_set || !n.chat_id}>Проверить<//><//></ol><//>`;
}

/* ---------- журнал ---------- */
function Letter({ id, onClose, onRetry }) {
  const d = useLoad('/admin/notify/' + id), x = d.data && d.data.item, [busy, setBusy] = useState(false);
  const again = async () => { setBusy(true); const r = await tryDo(() => api('POST', `/admin/notify/${id}/retry`, {})); setBusy(false); if (r) { d.set((y) => ({ item: { ...y.item, ...r.item } })); say(r.item.status === 'sent' ? 'Отправили.' : r.item.error || 'Пока не вышло, попробуем ещё раз сами.', { bad: r.item.status !== 'sent' }); onRetry(); } };
  return html`<${Modal} title=${x ? x.event_text : 'Письмо'} wide onClose=${onClose} foot=${html`${x && x.status !== 'sent' && html`<${Btn} kind="main" icon="refresh" busy=${busy} onClick=${again}>Отправить ещё раз<//>`}<${Btn} onClick=${onClose}>Закрыть<//>`}>${!x ? html`<${Load} err=${d.err} load=${d.load} />` : html`<p class="a-sub">${x.at}${x.to ? `, на ${x.to}` : ''} · ${x.status_text}</p>${x.error && html`<${Note} kind="bad" icon="warn">${x.error}<//>`}
    ${x.html ? html`<p><b>${x.subject}</b></p><iframe class="a-mailbox" title="Письмо" sandbox="" srcdoc=${x.html}></iframe>` : html`<pre class="a-tgm">${x.text.replace(/<[^>]+>/g, '')}</pre>`}`}<//>`;
}
function Log({ q }) {
  const bad = q.f === 'failed', d = useLoad('/admin/notify' + (bad ? '?status=failed' : '')), [open, setOpen] = useState(0), [all, setAll] = useState(false);
  const full = d.data ? d.data.log : [], list = all ? full : full.slice(0, 12);
  return html`<section class="a-list__s"><h2>Что отправляли</h2><div class="a-gap"><${Tabs} label="Журнал" value=${bad ? 'failed' : ''} items=${[{ id: '', title: 'Всё' }, { id: 'failed', title: 'Не дошло', n: d.data ? d.data.failed : 0 }]} onPick=${(k) => go('#/notify' + (k ? '?f=' + k : ''))} /></div>
    ${d.data && d.data.local && html`<${Note} icon="info">Сайт стоит на компьютере студии: письма не уходят людям, а складываются в папку.<//>`}
    ${!d.data || d.busy ? html`<${Load} err=${d.err} load=${d.load} />` : list.length ? html`<ul class="a-items">${list.map((x) => html`<li key=${x.id}><button type="button" class="a-item" onClick=${() => setOpen(x.id)}><${Icon} name=${x.channel === 'email' ? 'mail' : 'send'} size=${20} /><span class="a-item__t"><b>${x.event_text}</b><small>${x.at}${x.to ? `, ${x.to}` : `, ${x.channel_text}`}</small></span><span class="a-item__s"><${Tag} kind=${ST[x.status]}>${x.status_text}<//></span></button></li>`)}</ul>${full.length > list.length ? html`<div class="a-row"><${Btn} onClick=${() => setAll(true)}>Показать ещё ${full.length - list.length}<//></div>` : html`<p class="a-sub">Храним 90 дней.</p>`}` : html`<${Empty} icon="bell" title=${bad ? 'Всё дошло' : 'Пока ничего не отправляли'}><p>${bad ? 'Если письмо не дойдёт, оно появится здесь и на главной.' : 'Здесь будет видно каждое письмо клиентам и вам.'}</p><//>`}
    ${open ? html`<${Letter} id=${open} onClose=${() => setOpen(0)} onRetry=${() => { d.load(true); refresh('counts'); }} />` : null}</section>`;
}

export function Notify({ q }) {
  return html`<${Page} title="Уведомления" lead="Куда приходят новые записи и заказы. Почты достаточно, мессенджер удобнее, когда вы у кресла."><div class="a-narrow a-narrow--l"><${Mail} />
    <${Bot} ch="telegram" name="Telegram" who="Придёт время, мастер и услуга. Имени и телефона клиента в сообщении нет: их видно по ссылке в журнале." how=${html`<p>Откройте в Telegram <a href="https://t.me/BotFather" target="_blank" rel="noopener">@BotFather</a>, отправьте ему /newbot и придумайте боту имя. В ответ придёт длинный код, это токен. Скопируйте его сюда.</p>`} />
    <${Bot} ch="max" name="MAX" who="Для проверенных ИП и ООО: бота в MAX разрешают только им." how=${html`<p>Создайте бота в кабинете MAX для бизнеса и скопируйте сюда его токен.</p>`} />
    <${Log} key=${q.f || ''} q=${q} /></div><//>`;
}
