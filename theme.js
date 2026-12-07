// Переключатель темы и мобильное меню — общие для всех страниц.
(() => {
  const root = document.documentElement;
  document.querySelectorAll('[data-theme-toggle]').forEach(b => {
    const sync = () => b.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    sync();
    b.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { sessionStorage.setItem('akson-theme', root.dataset.theme); } catch (e) {}
      sync();
    });
  });

  // Плавное появление карточек при прокрутке (без JS всё видно сразу).
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const items = document.querySelectorAll('.category-tile, .card, .feature, .planned-card, .panel, .cta-band');
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -40px 0px' });
    items.forEach((el, i) => {
      if (el.getBoundingClientRect().top < innerHeight) return;   // то, что уже на экране, не прячем
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 4) * 60 + 'ms';
      io.observe(el);
    });
  }

  // Цели аналитики: звонок и Telegram (если счётчики подключены в настройках сайта).
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="tel:"], a[href^="https://t.me/"]');
    if (!a) return;
    const goal = a.href.startsWith('tel:') ? 'phone_click' : 'telegram_click';
    try { if (window.gtag) gtag('event', goal, { link_url: a.href }); if (window.ym && window.YM_ID) ym(window.YM_ID, 'reachGoal', goal); } catch (err) {}
  });

  const toggle = document.querySelector('[data-menu-toggle]'), nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;
  const set = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? toggle.dataset.labelClose : toggle.dataset.labelOpen);
  };
  toggle.addEventListener('click', () => set(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); toggle.focus(); } });
  matchMedia('(min-width: 1081px)').addEventListener('change', e => { if (e.matches) set(false); });
})();
