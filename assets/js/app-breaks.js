// The break the visitor points at opens and starts to move. Clips are fetched one at a time, only while in view.
(() => {
  const fans = [...document.querySelectorAll('[data-breaks]')];
  const chooser = document.querySelector('.app-breaks .switch');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let seen = false, shown = 0;

  function play() {
    fans.forEach((fan, i) => fan.querySelectorAll('.panel').forEach(panel => {
      const video = panel.querySelector('video');
      if (!seen || i !== shown || !panel.classList.contains('is-open') || still.matches) { video.pause(); return; }
      if (!video.src) video.src = video.dataset.srcVideo;
      video.play().catch(() => {});
    }));
  }
  function open(panel) {
    if (panel.classList.contains('is-open')) return;
    panel.parentElement.querySelector('.is-open').classList.remove('is-open');
    panel.classList.add('is-open');
    play();
  }
  fans.forEach(fan => fan.querySelectorAll('.panel').forEach(panel => {
    panel.querySelector('video').addEventListener('playing', e => e.target.classList.add('is-playing'));
    panel.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(panel); });
    panel.addEventListener('focus', () => open(panel));
    panel.addEventListener('click', () => open(panel));
  }));
  function show(i) {
    shown = i;
    fans.forEach((fan, n) => { fan.hidden = n !== i; });
    chooser.querySelectorAll('button').forEach((button, n) => button.setAttribute('aria-pressed', n === i));
    play();
  }
  chooser.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.set); });
  chooser.hidden = false;
  show(0);
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; play(); }, { threshold: .3 }).observe(document.querySelector('.app-breaks'));
  // On phones the clips are swiped: the one in the middle plays.
  fans.forEach(fan => {
    const watch = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting && fan.scrollWidth > fan.clientWidth) open(e.target); }), { root: fan, threshold: .7 });
    fan.querySelectorAll('.panel').forEach(panel => watch.observe(panel));
  });
})();
