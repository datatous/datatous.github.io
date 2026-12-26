// Pull the sun behind the hills and the 20-second break begins. A click or Enter lowers it by itself.
(() => {
  const hero = document.querySelector('.sunset');
  const land = hero.querySelector('.sunset-land');
  const sun = hero.querySelector('.sunset-sun');
  const clock = hero.querySelector('.sunset-clock');
  const hint = hero.querySelector('.sunset-hint');
  const stop = hero.querySelector('.sunset-stop');
  const video = hero.querySelector('video');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const REST = 20000, FOCUS = 25 * 60;
  let p = 0, frame = 0, timer = 0, drag = null, dragged = false;

  function set(value) {
    p = Math.min(1, Math.max(0, value));
    hero.style.setProperty('--p', p);
    const left = Math.round(FOCUS * (1 - p));
    clock.textContent = String(left / 60 | 0).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
  }
  function glide(to, ms, done) {
    cancelAnimationFrame(frame);
    if (still.matches) { set(to); done?.(); return; }
    const from = p, start = performance.now();
    frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      set(from + (to - from) * (t < .5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2));
      if (t < 1) frame = requestAnimationFrame(step); else done?.();
    });
  }
  // The sea is only fetched once someone reaches for the sun.
  function fetchSea() { if (!video.src && !still.matches) { video.src = video.dataset.srcVideo; video.load(); } }

  function rest() {
    if (timer) return;
    timer = setTimeout(rise, REST);
    const keyboard = document.activeElement === sun;
    hero.classList.add('is-resting');
    land.inert = true;
    stop.hidden = false;
    if (keyboard) stop.focus({ preventScroll: true });
    if (still.matches) return;
    fetchSea();
    video.currentTime = 0;
    // If the video cannot play, the still sea stays and the break goes on.
    video.play().catch(() => {});
  }
  function rise() {
    if (!timer) return;
    clearTimeout(timer);
    timer = 0;
    const keyboard = document.activeElement === stop;
    hero.classList.remove('is-resting', 'is-playing');
    land.inert = false;
    stop.hidden = true;
    if (keyboard) sun.focus({ preventScroll: true });
    hint.hidden = true;
    glide(0, 1400);
    setTimeout(() => { if (!timer) video.pause(); }, 1000);
  }

  sun.addEventListener('pointerenter', fetchSea);
  sun.addEventListener('focus', fetchSea);
  sun.addEventListener('pointerdown', e => {
    if (e.button) return;
    cancelAnimationFrame(frame);
    fetchSea();
    dragged = false;
    const travel = parseFloat(getComputedStyle(sun).getPropertyValue('top')) ; // sun centre, px from the top
    drag = { y: e.clientY, last: e.clientY, p, travel: Math.max(120, hero.clientHeight * .72 + sun.offsetHeight / 2 - travel) };
    sun.setPointerCapture(e.pointerId);
  });
  sun.addEventListener('pointermove', e => {
    if (!drag) return;
    const dy = e.clientY - drag.y;
    if (Math.abs(dy) > 5) dragged = true;
    // A thumb pushing up on a sun that is already up means the page, not the sun.
    if (e.pointerType === 'touch' && !drag.p && dy < 0) { scrollBy(0, drag.last - e.clientY); drag.last = e.clientY; return; }
    drag.last = e.clientY;
    if (dragged) set(drag.p + dy / drag.travel);
  });
  function drop() {
    if (!drag) return;
    drag = null;
    if (!dragged) return;
    if (p > .45) glide(1, 700 * (1 - p) + 120, rest); else glide(0, 500);
  }
  sun.addEventListener('pointerup', drop);
  sun.addEventListener('pointercancel', drop);
  sun.addEventListener('click', () => { if (!dragged) glide(1, 1600, rest); dragged = false; });
  stop.addEventListener('click', rise);
  video.addEventListener('playing', () => { if (timer) hero.classList.add('is-playing'); });
  addEventListener('keydown', e => { if (e.key === 'Escape') rise(); });
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) rise(); }).observe(hero);
  hint.hidden = false;
})();
