// Витрина-карусель на главной: упаковки стоят дугой, выбранная — крупно по центру.
// Стрелки, клик по боковой упаковке, свайп и клавиши ← → листают; клик по центральной
// открывает страницу товара. Фон сцены, название, тоифа и номер меняются под товар.
// Без JavaScript витрина показывает первый товар со ссылкой (разметка собрана при сборке).
(() => {
  const root = document.querySelector('[data-carousel]');
  if (!root) return;
  const stage = root.querySelector('.show-stage');
  const packs = [...root.querySelectorAll('.pack')];
  const now = root.querySelector('.show-now'), name = now.querySelector('.show-name'), cat = now.querySelector('.show-cat');
  const num = root.querySelector('.show-num'), numBig = num.querySelector('span');
  const cats = [...root.querySelectorAll('[data-jump]')];
  const playBtn = root.querySelector('[data-play]'), more = root.querySelector('[data-more]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const n = packs.length;
  if (n < 2) return;
  let i = 0, timer = null, playing = !reduced;

  const replay = el => { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); };
  function show(k) {
    i = (k + n) % n;
    packs.forEach((p, j) => {
      let d = j - i;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      d = Math.max(-4, Math.min(4, d));
      p.style.setProperty('--d', d);
      p.style.setProperty('--a', Math.abs(d));
      // Атрибут style меняется — правила вида [style*="--a:4"] прячут дальние упаковки.
      p.setAttribute('style', `--d:${d};--a:${Math.abs(d)}`);
      p.classList.toggle('is-center', d === 0);
    });
    const cur = packs[i];
    // Фон витрины постоянный (голубой) — цвет при смене упаковки не меняем.
    name.textContent = cur.dataset.name;
    name.href = cur.dataset.href;
    more.href = cur.dataset.href;
    more.setAttribute('aria-label', more.dataset.label + ': ' + cur.dataset.name);
    cat.textContent = cur.dataset.catLabel;
    numBig.textContent = String(i + 1).padStart(2, '0');
    cats.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === cur.dataset.cat)));
    replay(now); replay(num);
    fitName();
  }

  // Длинное название не рвём посреди слова: уменьшаем кегль, пока самое длинное слово не влезет.
  const MIN_NAME_PX = 22;
  function fitName() {
    name.style.fontSize = '';
    let size = parseFloat(getComputedStyle(name).fontSize);
    while (name.scrollWidth > name.clientWidth + 1 && size > MIN_NAME_PX) {
      size -= 2;
      name.style.fontSize = size + 'px';
    }
  }
  fitName();
  let resizeTimer;
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(fitName, 150); });

  const stop = () => { clearInterval(timer); timer = null; };
  const start = () => { stop(); if (playing) timer = setInterval(() => { if (!document.hidden) show(i + 1); }, 3800); };
  const setPlaying = v => { playing = v; playBtn.setAttribute('aria-pressed', String(v)); v ? start() : stop(); };
  const go = k => { show(k); start(); };

  root.querySelector('[data-prev]').addEventListener('click', () => go(i - 1));
  root.querySelector('[data-next]').addEventListener('click', () => go(i + 1));
  playBtn.addEventListener('click', () => setPlaying(!playing));
  cats.forEach(b => b.addEventListener('click', () => go(+b.dataset.jump)));
  packs.forEach((p, j) => p.addEventListener('click', () => { if (moved) return; j === i ? location.href = p.dataset.href : go(j); }));

  // Пауза, пока посетитель смотрит или пользуется кнопками
  stage.addEventListener('mouseenter', stop);
  stage.addEventListener('mouseleave', start);
  stage.addEventListener('focusin', stop);
  stage.addEventListener('focusout', start);
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
  });

  // Свайп на телефоне (и перетаскивание мышью)
  let x0 = null, moved = false;
  const track = root.querySelector('.show-track');
  track.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
  track.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { moved = true; go(dx < 0 ? i + 1 : i - 1); setTimeout(() => { moved = false; }, 0); }
  });

  // Лёгкий параллакс украшений за курсором
  const deco = [...root.querySelectorAll('.show-deco span')];
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width - .5, my = (e.clientY - r.top) / r.height - .5;
      deco.forEach((s, k) => { const f = 10 + (k % 4) * 8; s.style.translate = `${-mx * f}px ${-my * f}px`; });
    });
  }

  if (reduced) setPlaying(false); else start();
})();
