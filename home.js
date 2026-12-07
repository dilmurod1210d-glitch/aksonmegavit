// Ҳаракатланувчи эълонлар белбоғи (бош саҳифа): ҳар 4 сонияда биттага сурилади,
// сичқонча устида ёки клавиатура фокусида тўхтайди; «камроқ ҳаракат» созламасида тўхтаган ҳолда қолади.
(() => {
  const root = document.querySelector('[data-promo]');
  if (!root) return;
  const track = root.querySelector('.promo-track');
  const DELAY = 4000, MOVE_MS = 600;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || track.children.length < 2) return;
  let paused = false, busy = false;
  const step = () => {
    if (paused || busy || document.hidden) return;
    const first = track.firstElementChild;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    busy = true;
    track.style.transition = `transform ${MOVE_MS}ms cubic-bezier(.2,.7,.2,1)`;
    track.style.transform = `translateX(${-(first.offsetWidth + gap)}px)`;
    setTimeout(() => {
      track.style.transition = 'none';
      track.appendChild(first);
      track.style.transform = 'translateX(0)';
      busy = false;
    }, MOVE_MS);
  };
  setInterval(step, DELAY);
  const pause = v => () => { paused = v; };
  root.addEventListener('mouseenter', pause(true));
  root.addEventListener('mouseleave', pause(false));
  root.addEventListener('focusin', pause(true));
  root.addEventListener('focusout', pause(false));
})();
