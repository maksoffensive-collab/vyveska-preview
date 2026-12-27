// Первый экран: облёт бюста по прокрутке (кадры Blender на прозрачном холсте) и живые слои — свет, слово, кольцо, тексты.
// Акты и точки головы — window.SHPIL_SEQ (assets/seq/seq-data.js, собирает tools/seq-post.py). Плеер кадров — seq-player.js.
(() => {
  const html = document.documentElement;
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const top = document.querySelector('.sh-top');
  const SEQ = window.SHPIL_SEQ;
  // шапка: ниже первого экрана — тёмная полоса с линией снизу
  const past = () => top.classList.toggle('is-past', scrollY > hero.offsetHeight - 120);
  addEventListener('scroll', past, { passive: true });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.SeqPlayer || !SEQ) {
    hero.classList.add('is-static');
    const dark = () => top.classList.toggle('is-dark', scrollY > innerHeight * 0.55);
    addEventListener('scroll', dark, { passive: true }); dark(); past();
    return;
  }

  const $ = (s) => hero.querySelector(s);
  const canvas = $('[data-seq]'), light = $('[data-light]'), vignette = $('[data-vignette]'), title = $('[data-title]');
  const ring = $('[data-ring]'), shade = $('.hero__shade'), shade2 = $('.hero__shade2'), load = $('[data-load]'), actsNav = $('[data-acts]');
  const acts = [...hero.querySelectorAll('[data-act]')];
  const base = hero.dataset.seqBase, N = SEQ.frames, A = SEQ.acts;

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const smooth = (t) => t * t * (3 - 2 * t);
  const seg = (f, a, b) => clamp((f - a) / (b - a));
  // плавное появление на a→b и уход на c→d
  const win = (f, a, b, c, d) => (f <= a || f >= d ? 0 : f < b ? smooth((f - a) / (b - a)) : f <= c ? 1 : 1 - smooth((f - c) / (d - c)));

  let mode = '', player = null, visible = true, queued = false, last = -1, hair = [0, 0];

  // Компьютер и планшет: волосы начинаются под шапкой, иначе меню ложится на тёмную голову. Пока шапка светлая, это --hair, а когда свет погас
  // и она стала тонкой тёмной полосой — --hair2 (оба числа в hero.css). 0.09 — на какой высоте кадра самый верх волос; то же число в hero.css у .hero__poster
  const under = (p, h, dh) => {
    if (mode === 'mob') return 0;
    const line = hair[0] + (hair[1] - hair[0]) * smooth(seg(1 + p * (N - 1), A.dark1[0], A.dark1[1]));
    return Math.max(0, line - 0.09 * dh - (h - dh) / 2);
  };

  const anchor = (key, f) => {
    const arr = SEQ.anchors[mode] && SEQ.anchors[mode][key];
    if (!arr) return null;
    const i = clamp(f - 1, 0, N - 1), i0 = Math.floor(i), i1 = Math.min(N - 1, i0 + 1), t = i - i0;
    return [arr[i0][0] + (arr[i1][0] - arr[i0][0]) * t, arr[i0][1] + (arr[i1][1] - arr[i0][1]) * t];
  };

  const setup = () => {
    const m = matchMedia('(max-aspect-ratio:9/10)').matches ? 'mob' : 'desk', css = getComputedStyle(hero);     // то же условие у картинки в hero.mustache
    hair = ['--hair', '--hair2'].map((k) => parseFloat(css.getPropertyValue(k)) || 0);
    if (m === mode && player) return;
    mode = m;
    if (player) player.destroy();
    html.classList.remove('seq-ready');
    const dim = SEQ.size[m];
    player = new window.SeqPlayer(canvas, {
      frames: N,
      src: (i) => `${base}${m}/${String(i).padStart(4, '0')}.webp`,
      frameWidth: dim[0], frameHeight: dim[1],
      background: null, fit: 'cover', crossfade: true, preDecode: 4, smoothing: 'high',
      // телефон до первой прокрутки берёт каждый 4-й кадр: 0,8 МБ вместо 3,2. Компьютер — все сразу
      hold: m === 'mob' ? 4 : 1, lite: !!(navigator.connection && navigator.connection.saveData),
      focus: m === 'mob' ? { x: 0.5, y: 0.42 } : { x: 0.5, y: 0.5 }, offset: under,
      onFirstFrame: () => html.classList.add('seq-ready'),
      onProgress: (loaded, total, failed) => {   // полоска показывает первую порцию: с ней уже можно листать
        const part = Math.min(1, (loaded + failed) / player.first);
        load.style.transform = `scaleX(${part})`;
        load.classList.toggle('is-done', part >= 1);
      },
    });
    if (!visible) player.rest(true);
    last = -1;
    ask();
  };

  function frame() {
    queued = false;
    const r = hero.getBoundingClientRect();
    const span = r.height - innerHeight;
    const p = clamp(span > 0 ? -r.top / span : 0);
    if (Math.abs(p - last) < 0.0002) return;
    last = p;
    player.setProgress(p);
    const f = 1 + p * (N - 1);
    const mob = mode === 'mob';

    // акт 1: сначала края темнеют к голове (прожектор сужается), потом гаснет всё поле; слово уходит вверх
    vignette.style.opacity = smooth(seg(f, A.dark1[0] - 4, A.dark1[0] + 12)).toFixed(3);
    light.style.opacity = (1 - smooth(seg(f, A.dark1[0] - 2, A.dark1[0] + 24))).toFixed(3);
    title.style.opacity = (1 - smooth(seg(f, 16, 36))).toFixed(3);
    title.style.transform = `translate3d(0,${(-6 * smooth(seg(f, 6, 40))).toFixed(2)}vh,0)`;

    // тексты актов
    const vis = [1 - smooth(seg(f, 10, 26)), win(f, A.reveal[0] + 14, A.reveal[0] + 26, A.reveal[1] - 8, A.reveal[1] + 4), win(f, A.ring[0] + 8, A.ring[0] + 20, 1e9, 1e9 + 1)];
    acts.forEach((el, i) => {
      const v = vis[i];
      el.style.opacity = v.toFixed(3);
      el.classList.toggle('is-on', v > 0.002);
      el.style.visibility = v > 0.002 ? 'visible' : 'hidden';     // погасший текст не ловит ни мышь, ни клавишу Tab
      const dy = (1 - v) * (i === 0 ? -3 : 3);
      el.style.transform = mob || i === 0 ? `translate3d(0,${dy.toFixed(2)}vh,0)` : i === 1 ? `translate3d(0,calc(-50% + ${dy.toFixed(2)}vh),0)` : `translate3d(-50%,${dy.toFixed(2)}vh,0)`;
    });
    // подложка под текст: на компьютере — слева во втором акте, на телефоне — снизу всегда
    shade.style.opacity = (mob ? 0.92 + 0.08 * smooth(seg(f, 20, 40)) : vis[1]).toFixed(3);
    shade2.style.opacity = mob ? '0' : vis[2].toFixed(3);

    // кольцо за головой: центр чуть выше центра головы, радиус — от расстояния «центр — макушка», но всегда целиком в экране
    const rv = win(f, A.ring[0] - 2, A.ring[0] + 14, 1e9, 1e9 + 1);
    ring.style.opacity = rv.toFixed(3);
    if (rv > 0) {
      const h = anchor('head', f), c = anchor('crown', f);
      if (h && c) {
        const ph = player.toScreen(h[0], h[1]), pc = player.toScreen(c[0], c[1]);
        const R = Math.min(Math.hypot(pc.x - ph.x, pc.y - ph.y) * 1.9, 0.47 * Math.min(canvas.clientWidth, canvas.clientHeight * 0.9)) * (0.94 + 0.06 * rv);
        // элемент 1000×1000 только масштабируется: свечение не перерисовывается на каждом кадре
        ring.style.transform = `translate3d(${(ph.x - R).toFixed(1)}px,${(ph.y - R * 1.12).toFixed(1)}px,0) scale(${(R / 500).toFixed(4)})`;
      }
    }

    // шапка и метки актов
    top.classList.toggle('is-dark', f > A.dark1[0]);   // раньше, чем свет заметно упадёт: иначе меню на миг станет серым по серому
    actsNav.classList.toggle('is-on', f > A.dark1[0] + 10);
    const cur = f < A.reveal[0] ? 0 : f < A.ring[0] ? 1 : 2;
    [...actsNav.children].forEach((li, i) => li.classList.toggle('is-cur', i === cur));
  }

  const ask = () => { if (visible && !queued && player) { queued = true; requestAnimationFrame(frame); } };
  new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; last = -1; player.rest(!visible); if (visible) ask(); }).observe(hero);
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { setup(); last = -1; ask(); });
  setup(); past();
})();
