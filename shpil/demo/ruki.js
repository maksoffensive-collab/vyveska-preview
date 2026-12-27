// То немногое, что в витрине написано руками: место на диске, картинки, оплата и разбор HTML устроены в браузере иначе, чем на сервере.
import { PArr, S, W, L, M, G, Z, I, B, F, C, X, AR, VALS, toJS, fromJS } from './php-rt.js';
import { db, env, $wpdb, nextId } from './wp-rt.js';
import { render } from './mustache.js';

X.Mustache = { render: (tpl, ctx, parts = null) => render(tpl, toJS(ctx), parts ? toJS(parts) : {}) };

/** shpil_path_set( &$a, 'a.b.c', $v ): записать на место в готовом массиве. */
F.shpil_path_set = (a, path, v) => { const keys = Z(path).split('.'); let p = a; keys.forEach((k, i) => { if (i === keys.length - 1) { p.set(k, S(v)); return; } let x = p.get(k); x = x instanceof PArr ? W(x) : new PArr(); p.set(k, x); p = x; }); return null; };

/** Цвета темы: на сайте их отдаёт Kadence, в витрину они приходят вместе с данными. */
F.shpil_palette_css = () => env.palette || '';

/** Текст документа из редактора → блоки WordPress. То же, что shpil_doc_blocks() в inc/docs.php, только разбирает сам браузер. */
F.shpil_doc_blocks = (html) => {
  const body = new DOMParser().parseFromString('<body>' + Z(html) + '</body>', 'text/html').body, out = [], vars = F.shpil_info_vars('ru'); let buf = '';
  const text = (s) => F.trim(F.wp_strip_all_tags(s.replaceAll('\u00a0', ' '))) !== '' || s.includes('[shpil_info');
  const tidy = (s) => s.replace(/[ \t\r\n]+/g, ' ').replace(/^(?:\s|<br>)+|(?:\s|<br>)+$/g, '').trim();
  const line = (n) => {
    if (n.nodeType === 3) return F.esc_html(n.data).replaceAll('[', '&#91;').replaceAll(']', '&#93;');
    const t = n.nodeName.toLowerCase(); if (n.nodeType !== 1 || ['script', 'style', 'head', 'title'].includes(t)) return '';
    const k = n.getAttribute('data-k'); if (k && vars.has(k)) return `[shpil_info key="${k}"]`;
    const inner = [...n.childNodes].map(line).join(''), tag = { b: 'strong', strong: 'strong', i: 'em', em: 'em' }[t];
    if (t === 'br') return '<br>';
    if (t === 'a') { const u = F.esc_url((n.getAttribute('href') || '').trim(), L('http', 'https', 'mailto', 'tel')); return u && inner.trim() ? `<a href="${u}">${inner}</a>` : inner; }
    return tag && inner.trim() ? `<${tag}>${inner}</${tag}>` : inner;
  };
  const para = (s) => { s = tidy(s); if (text(s)) out.push(`<!-- wp:paragraph -->\n<p>${s}</p>\n<!-- /wp:paragraph -->`); };
  const walk = (box) => {
    for (const n of [...box.childNodes]) {
      const t = n.nodeName.toLowerCase();
      if (!['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'section', 'article', 'blockquote', 'ul', 'ol', 'table', 'tbody', 'thead', 'tr', 'td', 'th', 'pre'].includes(t)) { buf += line(n); continue; }
      para(buf); buf = ''; const h = /^h([1-6])$/.exec(t);
      if (h) { const s = tidy(line(n).replace(/<\/?(strong|em)>/g, '')), l = Number(h[1]) > 2 ? 3 : 2; if (text(s)) out.push(`<!-- wp:heading${l === 3 ? ' {"level":3}' : ''} -->\n<h${l} class="wp-block-heading">${s}</h${l}>\n<!-- /wp:heading -->`); }
      else if (t === 'ul' || t === 'ol') { const li = [...n.querySelectorAll('li')].map((x) => tidy([...x.childNodes].map((c) => (/^(ul|ol)$/i.test(c.nodeName) ? '' : line(c))).join(''))).filter(text).map((s) => `<!-- wp:list-item -->\n<li>${s}</li>\n<!-- /wp:list-item -->`); if (li.length) out.push(`<!-- wp:list${t === 'ol' ? ' {"ordered":true}' : ''} -->\n<${t} class="wp-block-list">${li.join('')}</${t}>\n<!-- /wp:list -->`); }
      else { walk(n); para(buf); buf = ''; }
    }
  };
  walk(body); para(buf); return out.length ? out.join('\n') + '\n' : '';
};

/** Адрес мастера или товара. Карточки, которую завели уже в демо, среди готовых страниц нет: её показывает общая страница-заготовка с номером. */
F.shpil_post_url = (p, lang = 'ru') => { const key = { shpil_master: 'masters', shpil_product: 'shop' }[p.post_type] || 'home', home = F.shpil_page_url(key, lang); return env.known && !env.known.has(I(p.ID)) ? `${home}${NEW[key][lang]}/?id=${p.ID}` : home + p.post_name + '/'; };
export const NEW = { masters: { ru: 'novyj-master', en: 'new-barber' }, shop: { ru: 'novyj-tovar', en: 'new-product' } };

/** Оплата: настоящей в витрине нет, ссылка ведёт на страницу-объяснение. */
F.shpil_pay_url = (target, id) => `${env.base}/oplata-demo/?target=${Z(target)}&id=${I(id)}`;
F.shpil_payment_create = (target, id, amount) => { $wpdb.insert('wp_shpil_payments', M('target', target, 'target_id', id, 'amount', amount, 'status', 'new', 'created', F.shpil_mysql_now(), 'updated', F.shpil_mysql_now())); return M('id', $wpdb.insert_id, 'url', F.shpil_pay_url(target, id)); };

/** Фото: сюда приходит уже уменьшенная картинка (её готовит api.js), остаётся записать её в список. */
F.shpil_a_media = ($req) => {
  const f = $req.files.file; if (!f) return new X.WP_Error('no_file', 'Фото не дошло. Попробуйте ещё раз.', M('status', 400));
  if (f.bad) return new X.WP_Error('bad_file', f.bad, M('status', 400));
  const id = nextId('_posts');
  db.media[id] = { w: f.w, h: f.h, mine: true, sizes: { full: [f.url, f.w, f.h], medium_large: [f.thumb || f.url, f.w, f.h] } };
  return new X.WP_REST_Response(M('media', F.shpil_a_media_out(id)), 201);
};
void fromJS; void AR; void G; void B; void VALS; void C;
