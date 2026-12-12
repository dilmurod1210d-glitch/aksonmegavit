// «Менга яқин дорихона»: маҳсулот саҳифасидаги рўйхатдан энг яқин учтасини кўрсатади.
// Жойлашув фақат браузерда ҳисобланади, ҳеч қаерга юборилмайди.
(() => {
  const box = document.querySelector('.where-near');
  if (!box) return;
  const btn = box.querySelector('button');
  const status = box.querySelector('.where-near-status');
  const out = box.querySelector('.where-near-list');
  const points = [...document.querySelectorAll('.where-region li[data-geo]')];
  if (!navigator.geolocation || !points.length) return;
  box.hidden = false;

  const rad = deg => deg * Math.PI / 180;
  const km = (a, b) => {
    const h = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  };
  const label = d => d < 1 ? `${Math.max(1, Math.round(d * 100)) * 10} ${box.dataset.m}` : `${d < 10 ? d.toFixed(1) : Math.round(d)} ${box.dataset.km}`;

  const show = pos => {
    const me = [pos.coords.latitude, pos.coords.longitude];
    const nearest = points
      .map(li => ({ li, d: km(me, li.dataset.geo.split(',').map(Number)) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    out.replaceChildren(...nearest.map(({ li, d }) => {
      const copy = li.cloneNode(true);
      copy.removeAttribute('data-geo');
      const badge = document.createElement('span');
      badge.className = 'where-dist';
      badge.textContent = label(d);
      copy.prepend(badge);
      return copy;
    }));
    status.textContent = box.dataset.done;
    btn.disabled = false;
  };

  btn.addEventListener('click', () => {
    btn.disabled = true;
    status.textContent = box.dataset.wait;
    navigator.geolocation.getCurrentPosition(show, err => {
      status.textContent = err.code === err.PERMISSION_DENIED ? box.dataset.denied : box.dataset.fail;
      btn.disabled = false;
    }, { timeout: 15000, maximumAge: 300000 });
  });
})();
