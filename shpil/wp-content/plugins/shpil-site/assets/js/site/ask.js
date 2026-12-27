// «Задать вопрос / перезвоните мне» (BRIEF 11). Без вопроса это просьба перезвонить.
import { html, h, render, useState, T, cfg, check, errors, useForm, Field, PhoneField, Consent, Chips, Said, goal } from './ui.js';

function Ask() {
  const f = useForm({ name: '', phone: '', message: '', how: 'phone', consent: false });
  const [ok, setOk] = useState(false);
  const v = f.form;
  const submit = async (e) => {
    e.preventDefault();
    const text = v.message.trim(), max = v.how === 'max' ? T('Ответить в MAX.', 'Reply in MAX.') : '';
    const r = await f.send('/requests', { kind: text || max ? 'question' : 'callback', name: v.name, phone: v.phone, message: [text, max].filter(Boolean).join(' '), consent: v.consent },
      errors({ name: check.name(v.name), phone: check.phone(v.phone), consent: check.consent(v.consent) }));
    if (r) { setOk(true); goal('question'); }
  };
  if (ok) return html`<${Said}>${T('Спасибо! Получили. Ответим в часы работы:', 'Thank you! We will reply during opening hours:')} ${cfg('hours').toLowerCase()}.<//>`;
  return html`<form class="sh-form" onSubmit=${submit} novalidate>
    <div class="sh-two"><${Field} f=${f} k="name" label=${T('Имя*', 'Name*')} autocomplete="given-name" maxlength="60" /><${PhoneField} f=${f} /></div>
    <${Field} f=${f} k="message" area rows="4" maxlength="1000" label=${T('Вопрос', 'Question')} hint=${T('Можно оставить пустым, тогда просто перезвоним.', 'Leave it empty and we will simply call you back.')} />
    <${Chips} name="how" legend=${T('Как ответить', 'How to reply')} value=${v.how} onPick=${(id) => f.put('how', id)} options=${[{ id: 'phone', title: T('Позвоните', 'Call me') }, { id: 'max', title: T('Напишите в MAX', 'Write in MAX') }]} />
    <${Consent} f=${f} offer=${false} />
    ${f.err && html`<p class="sh-errbox" role="alert">${f.err}</p>`}
    <p><button class="sh-btn" type="submit" disabled=${f.sending}>${f.sending ? T('Отправляем…', 'Sending…') : T('Отправить', 'Send')}</button></p></form>`;
}
export const mount = (el) => { el.textContent = ''; render(h(Ask), el); };
